namespace Portfolio.Domain.Enums;

/// <summary>Where a technology belongs. Groups that contain filterable technologies become filter groups on the site.</summary>
public enum TechnologyGroup
{
    Backend = 0,
    Frontend = 1,
    Database = 2,
    Tools = 3,
    Other = 4,
}

/// <summary>Icon shown on a skill category card.</summary>
public enum SkillIcon
{
    Backend = 0,
    Frontend = 1,
    Database = 2,
    Tools = 3,
}

/// <summary>The kind of an item in a project's detail lists.</summary>
public enum ContentKind
{
    Feature = 0,
    Architecture = 1,
    Screenshot = 2,
}

/// <summary>Kind of fact shown in the About section (decides its icon).</summary>
public enum FactKind
{
    Education = 0,
    Work = 1,
    Language = 2,
    Other = 3,
}
