using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;
using Portfolio.Application.Mapping;
using Portfolio.Domain.Entities;

namespace Portfolio.Application.Services;

public interface ICertificateService
{
    Task<Result<IReadOnlyList<CertificateDto>>> ListAsync(CancellationToken ct = default);
    Task<Result<CertificateDto>> CreateAsync(CertificateUpsertRequest request, CancellationToken ct = default);
    Task<Result<CertificateDto>> UpdateAsync(int id, CertificateUpsertRequest request, CancellationToken ct = default);
    Task<Result> DeleteAsync(int id, CancellationToken ct = default);
}

public sealed class CertificateService(ICertificateRepository certificates, IUnitOfWork unitOfWork, TimeProvider time) : ICertificateService
{
    private static readonly Error NotFound = Error.NotFound("Certificate.NotFound", "The certificate was not found.");

    public async Task<Result<IReadOnlyList<CertificateDto>>> ListAsync(CancellationToken ct = default)
    {
        var all = await certificates.ListAsync(ct);
        return Result.Success<IReadOnlyList<CertificateDto>>(all.Select(c => c.ToDto()).ToList());
    }

    public async Task<Result<CertificateDto>> CreateAsync(CertificateUpsertRequest request, CancellationToken ct = default)
    {
        var error = Validate(request);
        if (error is not null) return error;

        var certificate = new Certificate();
        Apply(certificate, request);
        certificates.Add(certificate);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(certificate.ToDto());
    }

    public async Task<Result<CertificateDto>> UpdateAsync(int id, CertificateUpsertRequest request, CancellationToken ct = default)
    {
        var certificate = await certificates.GetByIdAsync(id, ct);
        if (certificate is null) return NotFound;

        var error = Validate(request);
        if (error is not null) return error;

        Apply(certificate, request);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(certificate.ToDto());
    }

    public async Task<Result> DeleteAsync(int id, CancellationToken ct = default)
    {
        var certificate = await certificates.GetByIdAsync(id, ct);
        if (certificate is null) return Result.Failure(NotFound);

        certificates.Remove(certificate);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    private Error? Validate(CertificateUpsertRequest r)
    {
        var errors = new FieldErrors();
        errors.Required("title", r.Title, 150);
        errors.Required("issuer", r.Issuer, 120);
        errors.OptionalUrl("credentialUrl", r.CredentialUrl);
        errors.OptionalFile("fileUrl", r.FileUrl);

        if (r.IssuedOn is { } date && date > DateOnly.FromDateTime(time.GetUtcNow().UtcDateTime).AddDays(1))
            errors.Add("issuedOn", "The issue date cannot be in the future.");

        return errors.ToError();
    }

    private static void Apply(Certificate c, CertificateUpsertRequest r)
    {
        c.Title = Text.Clean(r.Title);
        c.Issuer = Text.Clean(r.Issuer);
        c.IssuedOn = r.IssuedOn;
        c.CredentialUrl = Text.CleanOrNull(r.CredentialUrl);
        c.FileUrl = Text.CleanOrNull(r.FileUrl);
        c.IsPublished = r.IsPublished;
        c.SortOrder = r.SortOrder;
    }
}
