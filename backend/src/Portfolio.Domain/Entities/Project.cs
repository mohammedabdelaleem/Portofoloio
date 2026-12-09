using Portfolio.Domain.Common;
using Portfolio.Domain.Enums;

namespace Portfolio.Domain.Entities;

public class Project : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? Overview { get; set; }

    /// <summary>Cover image: an uploaded file path (/uploads/x.png) or an absolute URL.</summary>
    public string? ImageUrl { get; set; }
    public string? GithubUrl { get; set; }
    public string? LiveUrl { get; set; }

    public bool Featured { get; set; }
    public bool IsPublished { get; set; } = true;

    /// <summary>True while the real details of the project are still missing ("Coming soon").</summary>
    public bool IsPlaceholder { get; set; }
    public int DisplayOrder { get; set; }

    public ICollection<ProjectTechnology> ProjectTechnologies { get; set; } = new List<ProjectTechnology>();
    public ICollection<Category> Categories { get; set; } = new List<Category>();
    public ICollection<ProjectContentItem> ContentItems { get; set; } = new List<ProjectContentItem>();

    public IEnumerable<string> ContentOf(ContentKind kind) =>
        ContentItems.Where(c => c.Kind == kind).OrderBy(c => c.SortOrder).Select(c => c.Value);
}

/// <summary>A feature, architecture note or screenshot belonging to a project.</summary>
public class ProjectContentItem : BaseEntity
{
    public int ProjectId { get; set; }
    public Project? Project { get; set; }
    public ContentKind Kind { get; set; }
    public string Value { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

/// <summary>Join entity so a project keeps the order of its technologies.</summary>
public class ProjectTechnology
{
    public int ProjectId { get; set; }
    public Project? Project { get; set; }
    public int TechnologyId { get; set; }
    public Technology? Technology { get; set; }
    public int SortOrder { get; set; }
}
