using Portfolio.Domain.Common;
using Portfolio.Domain.Enums;

namespace Portfolio.Domain.Entities;

/// <summary>The site owner's details. There is exactly one profile.</summary>
public class Profile : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? FullName { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Github { get; set; } = string.Empty;
    public string Linkedin { get; set; } = string.Empty;
    public string? Location { get; set; }
    public string Intro { get; set; } = string.Empty;

    /// <summary>Profile photo: an uploaded file path ("/uploads/...") or an absolute http(s) URL.</summary>
    public string? PhotoUrl { get; set; }

    /// <summary>Phrases the hero section types out.</summary>
    public List<string> HeroRoles { get; set; } = new();
    public List<string> AboutParagraphs { get; set; } = new();

    public ICollection<ProfileFact> Facts { get; set; } = new List<ProfileFact>();
}

public class ProfileFact : BaseEntity
{
    public int ProfileId { get; set; }
    public Profile? Profile { get; set; }
    public FactKind Kind { get; set; } = FactKind.Other;
    public string Title { get; set; } = string.Empty;
    public string Text { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
