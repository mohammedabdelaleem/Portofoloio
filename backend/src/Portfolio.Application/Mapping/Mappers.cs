using Portfolio.Application.Contracts;
using Portfolio.Domain.Entities;
using Portfolio.Domain.Enums;

namespace Portfolio.Application.Mapping;

internal static class Mappers
{
    public static ProfileDto ToDto(this Profile p) => new(
        p.Name,
        p.FullName,
        p.Title,
        p.Email,
        p.Github,
        p.Linkedin,
        p.Location,
        p.Intro,
        p.HeroRoles.ToList(),
        p.AboutParagraphs.ToList(),
        p.Facts.OrderBy(f => f.SortOrder).Select(f => new FactDto(f.Kind.ToString(), f.Title, f.Text)).ToList(),
        p.PhotoUrl);

    public static CertificateDto ToDto(this Certificate c) => new(
        c.Id,
        c.Title,
        c.Issuer,
        c.IssuedOn,
        c.CredentialUrl,
        c.FileUrl,
        FileTypeOf(c.FileUrl),
        c.IsPublished,
        c.SortOrder);

    private static string? FileTypeOf(string? url) =>
        string.IsNullOrWhiteSpace(url) ? null
        : url.Split('?', '#')[0].EndsWith(".pdf", StringComparison.OrdinalIgnoreCase) ? "pdf"
        : "image";

    private static List<string> CategoryNames(Project p) =>
        p.Categories.OrderBy(c => c.SortOrder).ThenBy(c => c.Name).Select(c => c.Name).ToList();

    private static List<string> TechnologyNames(Project p) =>
        p.ProjectTechnologies.OrderBy(t => t.SortOrder).Where(t => t.Technology is not null).Select(t => t.Technology!.Name).ToList();

    public static PublicProjectDto ToPublicDto(this Project p) => new(
        p.Id,
        p.Title,
        p.Description,
        CategoryNames(p),
        TechnologyNames(p),
        p.ImageUrl,
        p.GithubUrl,
        p.LiveUrl,
        p.Featured,
        p.IsPlaceholder,
        p.Overview,
        p.ContentOf(ContentKind.Feature).ToList(),
        p.ContentOf(ContentKind.Architecture).ToList(),
        p.ContentOf(ContentKind.Screenshot).ToList());

    public static ProjectAdminDto ToAdminDto(this Project p) => new(
        p.Id,
        p.Title,
        p.Description,
        p.Overview,
        p.Categories.OrderBy(c => c.SortOrder).ThenBy(c => c.Name).Select(c => c.Id).ToList(),
        p.ProjectTechnologies.OrderBy(t => t.SortOrder).Select(t => t.TechnologyId).ToList(),
        p.ImageUrl,
        p.GithubUrl,
        p.LiveUrl,
        p.Featured,
        p.IsPublished,
        p.IsPlaceholder,
        p.DisplayOrder,
        p.ContentOf(ContentKind.Feature).ToList(),
        p.ContentOf(ContentKind.Architecture).ToList(),
        p.ContentOf(ContentKind.Screenshot).ToList(),
        p.UpdatedAtUtc);

    public static TechnologyDto ToDto(this Technology t, int projectCount) => new(
        t.Id, t.Name, t.Group.ToString(), t.ShowInFilter, t.Aliases.ToList(), t.SortOrder, projectCount);

    public static CategoryDto ToDto(this Category c, int projectCount) => new(
        c.Id, c.Name, c.ShowInFilter, c.SortOrder, projectCount);

    public static SkillCategoryDto ToDto(this SkillCategory c) => new(
        c.Id,
        c.Title,
        c.Description,
        c.Icon.ToString(),
        c.SortOrder,
        c.Skills.OrderBy(s => s.SortOrder).Select(s => s.Name).ToList());

    public static ContactMessageDto ToDto(this ContactMessage m) => new(
        m.Id, m.Name, m.Email, m.Message, m.IsRead, m.CreatedAtUtc);
}
