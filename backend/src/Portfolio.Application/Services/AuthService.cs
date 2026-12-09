using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;

namespace Portfolio.Application.Services;

public interface IAuthService
{
    Task<Result<AuthResponse>> LoginAsync(LoginRequest request, CancellationToken ct = default);
    Task<Result<MeDto>> GetMeAsync(int userId, CancellationToken ct = default);
    Task<Result> ChangePasswordAsync(int userId, ChangePasswordRequest request, CancellationToken ct = default);
}

public sealed class AuthService(
    IAdminUserRepository users,
    IPasswordHasher hasher,
    ITokenService tokens,
    IUnitOfWork unitOfWork,
    TimeProvider time) : IAuthService
{
    public const int MaxFailedAttempts = 5;
    public static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(15);

    // One message for every login failure (unknown email, wrong password, locked out)
    // so the response never reveals whether an account exists.
    private static readonly Error InvalidCredentials =
        Error.Unauthorized("Auth.InvalidCredentials", "Invalid email or password.");

    public async Task<Result<AuthResponse>> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrEmpty(request.Password))
            return InvalidCredentials;

        var user = await users.GetByEmailAsync(Text.Clean(request.Email).ToLowerInvariant(), ct);
        if (user is null) return InvalidCredentials;

        var now = time.GetUtcNow().UtcDateTime;
        if (user.IsLockedOut(now)) return InvalidCredentials;

        if (!hasher.Verify(user.PasswordHash, request.Password))
        {
            user.FailedLoginCount++;
            if (user.FailedLoginCount >= MaxFailedAttempts)
            {
                user.LockoutEndUtc = now.Add(LockoutDuration);
                user.FailedLoginCount = 0;
            }
            await unitOfWork.SaveChangesAsync(ct);
            return InvalidCredentials;
        }

        user.FailedLoginCount = 0;
        user.LockoutEndUtc = null;
        await unitOfWork.SaveChangesAsync(ct);

        var token = tokens.Create(user);
        return Result.Success(new AuthResponse(token.Token, token.ExpiresAtUtc, user.Email));
    }

    public async Task<Result<MeDto>> GetMeAsync(int userId, CancellationToken ct = default)
    {
        var user = await users.GetByIdAsync(userId, ct);
        return user is null
            ? Error.Unauthorized("Auth.UserNotFound", "The account no longer exists.")
            : Result.Success(new MeDto(user.Id, user.Email));
    }

    public async Task<Result> ChangePasswordAsync(int userId, ChangePasswordRequest request, CancellationToken ct = default)
    {
        var user = await users.GetByIdAsync(userId, ct);
        if (user is null) return Result.Failure(Error.Unauthorized("Auth.UserNotFound", "The account no longer exists."));

        if (string.IsNullOrEmpty(request.CurrentPassword) || !hasher.Verify(user.PasswordHash, request.CurrentPassword))
            return Result.Failure(Error.Validation("currentPassword", "The current password is incorrect."));

        var problem = PasswordPolicy.Validate(request.NewPassword);
        if (problem is not null)
            return Result.Failure(Error.Validation("newPassword", problem));

        if (request.NewPassword == request.CurrentPassword)
            return Result.Failure(Error.Validation("newPassword", "The new password must be different from the current one."));

        user.PasswordHash = hasher.Hash(request.NewPassword);
        user.FailedLoginCount = 0;
        user.LockoutEndUtc = null;
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }
}
