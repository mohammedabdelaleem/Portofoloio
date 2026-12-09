namespace Portfolio.Application.Contracts;

public sealed record LoginRequest(string Email, string Password);

public sealed record AuthResponse(string Token, DateTime ExpiresAtUtc, string Email);

public sealed record ChangePasswordRequest(string CurrentPassword, string NewPassword);

public sealed record MeDto(int Id, string Email);
