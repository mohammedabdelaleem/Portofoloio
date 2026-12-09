using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Portfolio.Domain.Entities;
using Portfolio.Domain.Enums;
using Portfolio.Infrastructure.Seed;

namespace Portfolio.Infrastructure.Persistence;

/// <summary>Fills an empty database with the portfolio's starter content so the site is never blank on first run.</summary>
internal static class SampleContentSeeder
{
    public static async Task SeedAsync(AppDbContext db, ILogger logger, CancellationToken ct)
    {
        // Never touch a database that already has content.
        if (await db.Profiles.AnyAsync(ct) || await db.Projects.AnyAsync(ct)) return;

        var seed = SeedFile.Load();

        var profile = new Profile
        {
            Name = seed.Profile.Name,
            FullName = seed.Profile.FullName,
            Title = seed.Profile.Title,
            Email = seed.Profile.Email,
            Github = seed.Profile.Github,
            Linkedin = seed.Profile.Linkedin,
            Location = seed.Profile.Location,
            Intro = seed.Profile.Intro,
            PhotoUrl = null, // uploaded later from the admin dashboard
            HeroRoles = seed.Profile.HeroRoles.ToList(),
            AboutParagraphs = seed.Profile.AboutParagraphs.ToList(),
        };
        var factOrder = 0;
        foreach (var fact in seed.Profile.Facts)
            profile.Facts.Add(new ProfileFact
            {
                Kind = Enum.Parse<FactKind>(fact.Kind, ignoreCase: true),
                Title = fact.Title,
                Text = fact.Text,
                SortOrder = factOrder++,
            });
        db.Profiles.Add(profile);

        var technologies = new Dictionary<string, Technology>(StringComparer.OrdinalIgnoreCase);
        foreach (var t in seed.Technologies)
        {
            var technology = new Technology
            {
                Name = t.Name,
                Group = Enum.Parse<TechnologyGroup>(t.Group, ignoreCase: true),
                ShowInFilter = t.ShowInFilter,
                Aliases = t.Aliases.ToList(),
                SortOrder = t.SortOrder,
            };
            technologies[t.Name] = technology;
            db.Technologies.Add(technology);
        }

        var categories = new Dictionary<string, Category>(StringComparer.OrdinalIgnoreCase);
        foreach (var c in seed.Categories)
        {
            var category = new Category { Name = c.Name, ShowInFilter = c.ShowInFilter, SortOrder = c.SortOrder };
            categories[c.Name] = category;
            db.Categories.Add(category);
        }

        foreach (var s in seed.SkillCategories)
        {
            var skillCategory = new SkillCategory
            {
                Title = s.Title,
                Description = s.Description,
                Icon = Enum.Parse<SkillIcon>(s.Icon, ignoreCase: true),
                SortOrder = s.SortOrder,
            };
            var skillOrder = 0;
            foreach (var name in s.Skills)
                skillCategory.Skills.Add(new Skill { Name = name, SortOrder = skillOrder++ });
            db.SkillCategories.Add(skillCategory);
        }

        var projectOrder = 0;
        foreach (var p in seed.Projects)
        {
            var project = new Project
            {
                Title = p.Title,
                Description = p.Description,
                Overview = p.Overview,
                ImageUrl = p.Image,
                GithubUrl = p.GithubUrl,
                LiveUrl = p.LiveUrl,
                Featured = p.Featured,
                IsPublished = p.Published,
                IsPlaceholder = p.Placeholder,
                DisplayOrder = ++projectOrder,
            };

            var techOrder = 0;
            foreach (var name in p.Technologies)
                if (technologies.TryGetValue(name, out var technology))
                    project.ProjectTechnologies.Add(new ProjectTechnology { Technology = technology, SortOrder = techOrder++ });

            foreach (var name in p.Categories)
                if (categories.TryGetValue(name, out var category))
                    project.Categories.Add(category);

            AddItems(project, ContentKind.Feature, p.Features);
            AddItems(project, ContentKind.Architecture, p.Architecture);
            AddItems(project, ContentKind.Screenshot, p.Screenshots);

            db.Projects.Add(project);
        }

        await db.SaveChangesAsync(ct);
        logger.LogInformation("Seeded starter content: {Projects} projects, {Technologies} technologies.",
            seed.Projects.Count, seed.Technologies.Count);
    }

    private static void AddItems(Project project, ContentKind kind, IEnumerable<string> values)
    {
        var order = 0;
        foreach (var value in values)
            project.ContentItems.Add(new ProjectContentItem { Kind = kind, Value = value, SortOrder = order++ });
    }
}
