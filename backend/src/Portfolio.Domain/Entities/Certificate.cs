using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities;

/// <summary>A certificate or credential, with an optional attached file (PDF or image) and an optional verification link.</summary>
public class Certificate : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public DateOnly? IssuedOn { get; set; }

    /// <summary>Link to verify the credential online, if there is one.</summary>
    public string? CredentialUrl { get; set; }

    /// <summary>Uploaded file path ("/uploads/...") or absolute http(s) URL of the certificate file.</summary>
    public string? FileUrl { get; set; }

    public bool IsPublished { get; set; } = true;
    public int SortOrder { get; set; }
}
