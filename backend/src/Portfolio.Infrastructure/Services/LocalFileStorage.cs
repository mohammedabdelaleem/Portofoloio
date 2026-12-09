using Microsoft.Extensions.Options;
using Portfolio.Application.Abstractions;
using Portfolio.Infrastructure.Options;

namespace Portfolio.Infrastructure.Services;

/// <summary>Stores uploads on disk under a random name, so a visitor-chosen file name never reaches the file system.</summary>
public sealed class LocalFileStorage(IOptions<StorageOptions> options) : IFileStorage
{
    private readonly StorageOptions _options = options.Value;

    public async Task<string> SaveAsync(Stream content, string extension, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_options.RootPath))
            throw new InvalidOperationException("Storage:RootPath is not configured.");

        Directory.CreateDirectory(_options.RootPath);

        var fileName = $"{Guid.NewGuid():N}{extension}";
        var fullPath = Path.Combine(_options.RootPath, fileName);

        await using (var file = new FileStream(fullPath, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true))
        {
            await content.CopyToAsync(file, ct);
        }

        return $"{_options.RequestPath.TrimEnd('/')}/{fileName}";
    }
}
