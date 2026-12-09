using Portfolio.Domain.Common;
using Portfolio.Domain.Enums;

namespace Portfolio.Domain.Entities;

public class Technology : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public TechnologyGroup Group { get; set; } = TechnologyGroup.Other;

    /// <summary>Show this technology as a filter chip on the projects section.</summary>
    public bool ShowInFilter { get; set; }

    /// <summary>Other spellings that count as this technology when filtering (e.g. "HTML", "CSS" for "HTML &amp; CSS").</summary>
    public List<string> Aliases { get; set; } = new();
    public int SortOrder { get; set; }

    public ICollection<ProjectTechnology> ProjectTechnologies { get; set; } = new List<ProjectTechnology>();
}

/// <summary>A project type such as Full-Stack, API or MVC.</summary>
public class Category : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public bool ShowInFilter { get; set; } = true;
    public int SortOrder { get; set; }

    public ICollection<Project> Projects { get; set; } = new List<Project>();
}
