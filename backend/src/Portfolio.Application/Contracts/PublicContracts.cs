namespace Portfolio.Application.Contracts;

/// <summary>Everything the public site needs, in one payload.</summary>
public sealed record PortfolioDto(
    ProfileDto Profile,
    IReadOnlyList<PublicProjectDto> Projects,
    IReadOnlyList<SkillCategoryDto> SkillCategories,
    IReadOnlyList<FilterGroupDto> FilterGroups,
    IReadOnlyList<CertificateDto> Certificates);

public sealed record PublicProjectDto(
    int Id,
    string Title,
    string Description,
    IReadOnlyList<string> Category,
    IReadOnlyList<string> Technologies,
    string? Image,
    string? GithubUrl,
    string? LiveUrl,
    bool Featured,
    bool Placeholder,
    string? Overview,
    IReadOnlyList<string> Features,
    IReadOnlyList<string> Architecture,
    IReadOnlyList<string> Screenshots);

public sealed record FilterGroupDto(string Id, string Label, IReadOnlyList<FilterOptionDto> Options);

public sealed record FilterOptionDto(string Label, IReadOnlyList<string> Aliases);

public sealed record ContactRequest(string Name, string Email, string Message);
