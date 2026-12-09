using System.ComponentModel.DataAnnotations;

namespace Portfolio.Infrastructure.Options;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    [Required] public string Issuer { get; set; } = string.Empty;
    [Required] public string Audience { get; set; } = string.Empty;

    /// <summary>Signing key. Must be at least 32 characters; set it through user-secrets or an environment variable.</summary>
    [Required, MinLength(32)] public string Key { get; set; } = string.Empty;

    [Range(5, 1440)] public int ExpiryMinutes { get; set; } = 120;
}

public sealed class AdminSeedOptions
{
    public const string SectionName = "Admin";

    /// <summary>Email and password of the first admin account, created only when no admin exists yet.</summary>
    public string? Email { get; set; }
    public string? Password { get; set; }
}

public sealed class SeedOptions
{
    public const string SectionName = "Seed";

    /// <summary>Fill an empty database with the starter portfolio content (profile, projects, skills).</summary>
    public bool SampleContent { get; set; } = true;
}

public sealed class StorageOptions
{
    public const string SectionName = "Storage";

    /// <summary>Physical folder where uploads are written. Set by the API host.</summary>
    public string RootPath { get; set; } = string.Empty;

    /// <summary>URL prefix the files are served under.</summary>
    public string RequestPath { get; set; } = "/uploads";
}
