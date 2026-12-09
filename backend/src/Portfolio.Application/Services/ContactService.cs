using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;
using Portfolio.Application.Mapping;
using Portfolio.Domain.Entities;

namespace Portfolio.Application.Services;

public interface IContactService
{
    Task<Result> SubmitAsync(ContactRequest request, CancellationToken ct = default);
    Task<Result<IReadOnlyList<ContactMessageDto>>> ListAsync(CancellationToken ct = default);
    Task<Result> SetReadAsync(int id, bool isRead, CancellationToken ct = default);
    Task<Result> DeleteAsync(int id, CancellationToken ct = default);
}

public sealed class ContactService(IContactMessageRepository messages, IUnitOfWork unitOfWork) : IContactService
{
    private static readonly Error NotFound = Error.NotFound("Message.NotFound", "The message was not found.");

    public async Task<Result> SubmitAsync(ContactRequest request, CancellationToken ct = default)
    {
        var errors = new FieldErrors();
        errors.Required("name", request.Name, 100);
        errors.Email("email", request.Email);
        errors.Required("message", request.Message, 3000);
        if (!string.IsNullOrWhiteSpace(request.Message) && request.Message.Trim().Length < 10)
            errors.Add("message", "Please write at least 10 characters.");

        if (errors.ToError() is { } error) return Result.Failure(error);

        messages.Add(new ContactMessage
        {
            Name = Text.Clean(request.Name),
            Email = Text.Clean(request.Email),
            Message = Text.Clean(request.Message),
        });
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    public async Task<Result<IReadOnlyList<ContactMessageDto>>> ListAsync(CancellationToken ct = default)
    {
        var all = await messages.ListAsync(ct);
        return Result.Success<IReadOnlyList<ContactMessageDto>>(
            all.OrderByDescending(m => m.CreatedAtUtc).ThenByDescending(m => m.Id).Select(m => m.ToDto()).ToList());
    }

    public async Task<Result> SetReadAsync(int id, bool isRead, CancellationToken ct = default)
    {
        var message = await messages.GetByIdAsync(id, ct);
        if (message is null) return Result.Failure(NotFound);

        message.IsRead = isRead;
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    public async Task<Result> DeleteAsync(int id, CancellationToken ct = default)
    {
        var message = await messages.GetByIdAsync(id, ct);
        if (message is null) return Result.Failure(NotFound);

        messages.Remove(message);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }
}
