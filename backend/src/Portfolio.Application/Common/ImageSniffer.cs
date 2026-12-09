namespace Portfolio.Application.Common;

/// <summary>Detects an image's real type from its first bytes, so a renamed file cannot sneak in.</summary>
internal static class ImageSniffer
{
    /// <summary>Returns ".png", ".jpg", ".gif" or ".webp", or null when the bytes are not a supported image.</summary>
    public static string? DetectExtension(ReadOnlySpan<byte> header)
    {
        if (header.Length >= 8 &&
            header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47 &&
            header[4] == 0x0D && header[5] == 0x0A && header[6] == 0x1A && header[7] == 0x0A)
            return ".png";

        if (header.Length >= 3 && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF)
            return ".jpg";

        if (header.Length >= 6 &&
            header[0] == 'G' && header[1] == 'I' && header[2] == 'F' && header[3] == '8' &&
            (header[4] == '7' || header[4] == '9') && header[5] == 'a')
            return ".gif";

        if (header.Length >= 12 &&
            header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F' &&
            header[8] == 'W' && header[9] == 'E' && header[10] == 'B' && header[11] == 'P')
            return ".webp";

        return null;
    }

    /// <summary>Like <see cref="DetectExtension"/>, but also accepts a PDF ("%PDF-") and returns ".pdf" for it.</summary>
    public static string? DetectDocumentExtension(ReadOnlySpan<byte> header)
    {
        if (header.Length >= 5 &&
            header[0] == '%' && header[1] == 'P' && header[2] == 'D' && header[3] == 'F' && header[4] == '-')
            return ".pdf";

        return DetectExtension(header);
    }
}
