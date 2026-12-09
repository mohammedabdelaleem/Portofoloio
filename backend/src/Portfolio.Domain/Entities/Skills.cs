using Portfolio.Domain.Common;
using Portfolio.Domain.Enums;

namespace Portfolio.Domain.Entities;

public class SkillCategory : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public SkillIcon Icon { get; set; } = SkillIcon.Tools;
    public int SortOrder { get; set; }

    public ICollection<Skill> Skills { get; set; } = new List<Skill>();
}

public class Skill : BaseEntity
{
    public int SkillCategoryId { get; set; }
    public SkillCategory? SkillCategory { get; set; }
    public string Name { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
