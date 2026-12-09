using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;

namespace Portfolio.Application.Services;

public interface IUploadService
{
    /// <summary>Accepts PNG, JPG, GIF or WebP up to 5 MB.</summary>
    Task<Result<UploadResultDto>> UploadImageAsync(Stream content, CancellationToken ct = default);

    /// <summary>Accepts a PDF or a PNG, JPG, GIF or WebP image up to 10 MB (for certificates).</summary>
    Task<Result<UploadResultDto>> UploadDocumentAsync(Stream content, CancellationToken ct = default);
}

public sealed class UploadService(IFileStorage storage) : IUploadService
{
    public const int MaxBytes = 5 * 1024 * 1024;
    public const int MaxDocumentBytes = 10 * 1024 * 1024;

    public Task<Result<UploadResultDto>> UploadImageAsync(Stream content, CancellationToken ct = default) =>
        SaveAsync(content, MaxBytes, "image", "Only PNG, JPG, GIF and WebP images are supported.", detectPdf: false, ct);

    public Task<Result<UploadResultDto>> UploadDocumentAsync(Stream content, CancellationToken ct = default) =>
        SaveAsync(content, MaxDocumentBytes, "file", "Only PDF files and PNG, JPG, GIF or WebP images are supported.", detectPdf: true, ct);

    private async Task<Result<UploadResultDto>> SaveAsync(
        Stream content, int maxBytes, string noun, string unsupportedMessage, bool detectPdf, CancellationToken ct)
    {
        // Read at most maxBytes + 1 so an oversized upload is rejected without buffering all of it.
        using var buffer = new MemoryStream();
        var chunk = new byte[81920];
        int read;
        while ((read = await content.ReadAsync(chunk, ct)) > 0)
        {
            await buffer.WriteAsync(chunk.AsMemory(0, read), ct);
            if (buffer.Length > maxBytes)
                return Error.Validation("file", $"The {noun} must be {maxBytes / (1024 * 1024)} MB or smaller.");
        }

        if (buffer.Length == 0)
            return Error.Validation("file", "The file is empty.");

        // The extension comes from the file's real content, never from the uploaded name.
        var extension = detectPdf
            ? ImageSniffer.DetectDocumentExtension(buffer.GetBuffer().AsSpan(0, (int)buffer.Length))
            : ImageSniffer.DetectExtension(buffer.GetBuffer().AsSpan(0, (int)buffer.Length));
        if (extension is null)
            return Error.Validation("file", unsupportedMessage);

        buffer.Position = 0;
        var url = await storage.SaveAsync(buffer, extension, ct);
        return Result.Success(new UploadResultDto(url));
    }
}
