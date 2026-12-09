using System.Text.Json;

namespace Portfolio.Infrastructure.Seed;

internal sealed record SeedFile(
    SeedProfile Profile,
    List<SeedTechnology> Technologies,
    List<SeedCategory> Categories,
    List<SeedSkillCategory> SkillCategories,
    List<SeedProject> Projects)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>Loads Seed/portfolio.seed.json, which is compiled into the assembly.</summary>
    public static SeedFile Load()
    {
        var assembly = typeof(SeedFile).Assembly;
        var resource = assembly.GetManifestResourceNames()
            .Single(n => n.EndsWith("portfolio.seed.json", StringComparison.OrdinalIgnoreCase));

        using var stream = assembly.GetManifestResourceStream(resource)
            ?? throw new InvalidOperationException("The seed file could not be opened.");

        return JsonSerializer.Deserialize<SeedFile>(stream, JsonOptions)
            ?? throw new InvalidOperationException("The seed file is empty.");
    }
}

internal sealed record SeedProfile(
    string Name, string? FullName, string Title, string Email, string Github, string Linkedin, string? Location,
    string Intro, List<string> HeroRoles, List<string> AboutParagraphs, List<SeedFact> Facts);

internal sealed record SeedFact(string Kind, string Title, string Text);

internal sealed record SeedTechnology(string Name, string Group, bool ShowInFilter, List<string> Aliases, int SortOrder);

internal sealed record SeedCategory(string Name, bool ShowInFilter, int SortOrder);

internal sealed record SeedSkillCategory(string Title, string Description, string Icon, int SortOrder, List<string> Skills);

internal sealed record SeedProject(
    string Title, string Description, string? Overview,
    List<string> Categories, List<string> Technologies,
    string? Image, string? GithubUrl, string? LiveUrl,
    bool Featured, bool Published, bool Placeholder,
    List<string> Features, List<string> Architecture, List<string> Screenshots);
