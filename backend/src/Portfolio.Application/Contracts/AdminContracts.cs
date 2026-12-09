namespace Portfolio.Application.Contracts;

// ---- Profile (used for both reading and writing) ----
public sealed record ProfileDto(
    string Name,
    string? FullName,
    string Title,
    string Email,
    string Github,
    string Linkedin,
    string? Location,
    string Intro,
    IReadOnlyList<string> HeroRoles,
    IReadOnlyList<string> AboutParagraphs,
    IReadOnlyList<FactDto> Facts,
    string? PhotoUrl = null);

/// <summary><c>Kind</c> is one of: Education, Work, Language, Other.</summary>
public sealed record FactDto(string Kind, string Title, string Text);

// ---- Projects ----
public sealed record ProjectAdminDto(
    int Id,
    string Title,
    string Description,
    string? Overview,
    IReadOnlyList<int> CategoryIds,
    IReadOnlyList<int> TechnologyIds,
    string? Image,
    string? GithubUrl,
    string? LiveUrl,
    bool Featured,
    bool IsPublished,
    bool IsPlaceholder,
    int DisplayOrder,
    IReadOnlyList<string> Features,
    IReadOnlyList<string> Architecture,
    IReadOnlyList<string> Screenshots,
    DateTime? UpdatedAtUtc);

public sealed record ProjectUpsertRequest(
    string Title,
    string Description,
    string? Overview,
    IReadOnlyList<int>? CategoryIds,
    IReadOnlyList<int>? TechnologyIds,
    string? Image,
    string? GithubUrl,
    string? LiveUrl,
    bool Featured,
    bool IsPublished,
    bool IsPlaceholder,
    IReadOnlyList<string>? Features,
    IReadOnlyList<string>? Architecture,
    IReadOnlyList<string>? Screenshots);

public sealed record PublishRequest(bool IsPublished);

public sealed record ReorderRequest(IReadOnlyList<int> OrderedIds);

// ---- Technologies & categories ----
/// <summary><c>Group</c> is one of: Backend, Frontend, Database, Tools, Other.</summary>
public sealed record TechnologyDto(
    int Id,
    string Name,
    string Group,
    bool ShowInFilter,
    IReadOnlyList<string> Aliases,
    int SortOrder,
    int ProjectCount);

public sealed record TechnologyUpsertRequest(
    string Name,
    string Group,
    bool ShowInFilter,
    IReadOnlyList<string>? Aliases,
    int SortOrder);

public sealed record CategoryDto(int Id, string Name, bool ShowInFilter, int SortOrder, int ProjectCount);

public sealed record CategoryUpsertRequest(string Name, bool ShowInFilter, int SortOrder);

// ---- Skills ----
/// <summary><c>Icon</c> is one of: Backend, Frontend, Database, Tools.</summary>
public sealed record SkillCategoryDto(
    int Id,
    string Title,
    string Description,
    string Icon,
    int SortOrder,
    IReadOnlyList<string> Skills);

public sealed record SkillCategoryUpsertRequest(
    string Title,
    string Description,
    string Icon,
    int SortOrder,
    IReadOnlyList<string>? Skills);

// ---- Messages, uploads, dashboard ----
public sealed record ContactMessageDto(int Id, string Name, string Email, string Message, bool IsRead, DateTime CreatedAtUtc);

public sealed record SetReadRequest(bool IsRead);

public sealed record UploadResultDto(string Url);

public sealed record DashboardDto(
    int TotalProjects,
    int PublishedProjects,
    int Technologies,
    int Categories,
    int UnreadMessages);

// ---- Certificates ----
/// <summary><c>FileType</c> is "pdf", "image" or null when no file is attached.</summary>
public sealed record CertificateDto(
    int Id,
    string Title,
    string Issuer,
    DateOnly? IssuedOn,
    string? CredentialUrl,
    string? FileUrl,
    string? FileType,
    bool IsPublished,
    int SortOrder);

public sealed record CertificateUpsertRequest(
    string Title,
    string Issuer,
    DateOnly? IssuedOn,
    string? CredentialUrl,
    string? FileUrl,
    bool IsPublished,
    int SortOrder);
