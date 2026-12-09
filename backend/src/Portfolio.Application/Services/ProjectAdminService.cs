using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;
using Portfolio.Application.Mapping;
using Portfolio.Domain.Entities;
using Portfolio.Domain.Enums;

namespace Portfolio.Application.Services;

public interface IProjectAdminService
{
    Task<Result<IReadOnlyList<ProjectAdminDto>>> ListAsync(CancellationToken ct = default);
    Task<Result<ProjectAdminDto>> GetAsync(int id, CancellationToken ct = default);
    Task<Result<ProjectAdminDto>> CreateAsync(ProjectUpsertRequest request, CancellationToken ct = default);
    Task<Result<ProjectAdminDto>> UpdateAsync(int id, ProjectUpsertRequest request, CancellationToken ct = default);
    Task<Result> DeleteAsync(int id, CancellationToken ct = default);
    Task<Result> SetPublishedAsync(int id, bool isPublished, CancellationToken ct = default);
    Task<Result> ReorderAsync(IReadOnlyList<int> orderedIds, CancellationToken ct = default);
}

public sealed class ProjectAdminService(
    IProjectRepository projects,
    ITechnologyRepository technologies,
    ICategoryRepository categories,
    IUnitOfWork unitOfWork) : IProjectAdminService
{
    private static readonly Error NotFound = Error.NotFound("Project.NotFound", "The project was not found.");

    public async Task<Result<IReadOnlyList<ProjectAdminDto>>> ListAsync(CancellationToken ct = default)
    {
        var all = await projects.ListAllAsync(ct);
        return Result.Success<IReadOnlyList<ProjectAdminDto>>(all.Select(p => p.ToAdminDto()).ToList());
    }

    public async Task<Result<ProjectAdminDto>> GetAsync(int id, CancellationToken ct = default)
    {
        var project = await projects.GetByIdAsync(id, ct);
        return project is null ? NotFound : Result.Success(project.ToAdminDto());
    }

    public async Task<Result<ProjectAdminDto>> CreateAsync(ProjectUpsertRequest request, CancellationToken ct = default)
    {
        var resolved = await ValidateAndResolveAsync(request, ct);
        if (resolved.IsFailure) return resolved.Error;

        var project = new Project
        {
            DisplayOrder = await projects.GetMaxDisplayOrderAsync(ct) + 1,
        };
        Apply(project, request, resolved.Value.Technologies, resolved.Value.Categories);

        projects.Add(project);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(project.ToAdminDto());
    }

    public async Task<Result<ProjectAdminDto>> UpdateAsync(int id, ProjectUpsertRequest request, CancellationToken ct = default)
    {
        var project = await projects.GetByIdAsync(id, ct);
        if (project is null) return NotFound;

        var resolved = await ValidateAndResolveAsync(request, ct);
        if (resolved.IsFailure) return resolved.Error;

        Apply(project, request, resolved.Value.Technologies, resolved.Value.Categories);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(project.ToAdminDto());
    }

    public async Task<Result> DeleteAsync(int id, CancellationToken ct = default)
    {
        var project = await projects.GetByIdAsync(id, ct);
        if (project is null) return Result.Failure(NotFound);

        projects.Remove(project);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    public async Task<Result> SetPublishedAsync(int id, bool isPublished, CancellationToken ct = default)
    {
        var project = await projects.GetByIdAsync(id, ct);
        if (project is null) return Result.Failure(NotFound);

        project.IsPublished = isPublished;
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    /// <summary>
    /// Puts the given ids first, in the given order. Projects not mentioned keep their relative order after them,
    /// so a partial list can never create duplicate positions.
    /// </summary>
    public async Task<Result> ReorderAsync(IReadOnlyList<int> orderedIds, CancellationToken ct = default)
    {
        if (orderedIds is null || orderedIds.Count == 0)
            return Result.Failure(Error.Validation("orderedIds", "Provide at least one project id."));
        if (orderedIds.Distinct().Count() != orderedIds.Count)
            return Result.Failure(Error.Validation("orderedIds", "Project ids must be unique."));

        var all = (await projects.ListAllAsync(ct)).ToDictionary(p => p.Id);
        var unknown = orderedIds.Where(id => !all.ContainsKey(id)).ToList();
        if (unknown.Count > 0)
            return Result.Failure(Error.Validation("orderedIds", $"Unknown project ids: {string.Join(", ", unknown)}."));

        var rest = all.Values.Where(p => !orderedIds.Contains(p.Id)).OrderBy(p => p.DisplayOrder).ThenBy(p => p.Id);
        var finalOrder = orderedIds.Select(id => all[id]).Concat(rest).ToList();

        for (var i = 0; i < finalOrder.Count; i++)
            finalOrder[i].DisplayOrder = i + 1;

        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    private sealed record Resolved(IReadOnlyList<Technology> Technologies, IReadOnlyList<Category> Categories);

    private async Task<Result<Resolved>> ValidateAndResolveAsync(ProjectUpsertRequest r, CancellationToken ct)
    {
        var errors = new FieldErrors();
        errors.Required("title", r.Title, 150);
        errors.Required("description", r.Description, 500);
        errors.Optional("overview", r.Overview, 4000);
        errors.OptionalImage("image", r.Image);
        errors.OptionalUrl("githubUrl", r.GithubUrl);
        errors.OptionalUrl("liveUrl", r.LiveUrl);
        errors.ListItems("features", r.Features, 30, 600);
        errors.ListItems("architecture", r.Architecture, 30, 600);
        errors.ListItems("screenshots", r.Screenshots, 20, 500);
        if (r.Screenshots is not null)
            foreach (var shot in r.Screenshots)
                errors.OptionalImage("screenshots", shot);

        var technologyIds = (r.TechnologyIds ?? []).Distinct().ToList();
        var categoryIds = (r.CategoryIds ?? []).Distinct().ToList();

        IReadOnlyList<Technology> foundTechnologies = [];
        IReadOnlyList<Category> foundCategories = [];

        if (technologyIds.Count > 0)
        {
            foundTechnologies = await technologies.GetByIdsAsync(technologyIds, ct);
            var missing = technologyIds.Except(foundTechnologies.Select(t => t.Id)).ToList();
            if (missing.Count > 0) errors.Add("technologyIds", $"Unknown technology ids: {string.Join(", ", missing)}.");
        }

        if (categoryIds.Count > 0)
        {
            foundCategories = await categories.GetByIdsAsync(categoryIds, ct);
            var missing = categoryIds.Except(foundCategories.Select(c => c.Id)).ToList();
            if (missing.Count > 0) errors.Add("categoryIds", $"Unknown category ids: {string.Join(", ", missing)}.");
        }

        return errors.ToError() is { } error
            ? error
            : Result.Success(new Resolved(foundTechnologies, foundCategories));
    }

    private static void Apply(
        Project project,
        ProjectUpsertRequest r,
        IReadOnlyList<Technology> technologies,
        IReadOnlyList<Category> categories)
    {
        project.Title = Text.Clean(r.Title);
        project.Description = Text.Clean(r.Description);
        project.Overview = Text.CleanOrNull(r.Overview);
        project.ImageUrl = Text.CleanOrNull(r.Image);
        project.GithubUrl = Text.CleanOrNull(r.GithubUrl);
        project.LiveUrl = Text.CleanOrNull(r.LiveUrl);
        project.Featured = r.Featured;
        project.IsPublished = r.IsPublished;
        project.IsPlaceholder = r.IsPlaceholder;

        // Technologies keep the order the admin chose. Diff instead of clear-and-readd so keys never collide.
        var orderedTechIds = (r.TechnologyIds ?? []).Distinct().ToList();
        var techById = technologies.ToDictionary(t => t.Id);

        foreach (var link in project.ProjectTechnologies.Where(l => !orderedTechIds.Contains(l.TechnologyId)).ToList())
            project.ProjectTechnologies.Remove(link);

        for (var i = 0; i < orderedTechIds.Count; i++)
        {
            var techId = orderedTechIds[i];
            var existing = project.ProjectTechnologies.FirstOrDefault(l => l.TechnologyId == techId);
            if (existing is not null)
                existing.SortOrder = i;
            else
                project.ProjectTechnologies.Add(new ProjectTechnology
                {
                    TechnologyId = techId,
                    Technology = techById[techId],
                    SortOrder = i,
                });
        }

        // Categories (many-to-many).
        var wantedCategoryIds = categories.Select(c => c.Id).ToHashSet();
        foreach (var category in project.Categories.Where(c => !wantedCategoryIds.Contains(c.Id)).ToList())
            project.Categories.Remove(category);
        foreach (var category in categories.Where(c => project.Categories.All(existing => existing.Id != c.Id)))
            project.Categories.Add(category);

        // Features / architecture / screenshots are replaced as a whole.
        project.ContentItems.Clear();
        AddContent(project, ContentKind.Feature, r.Features);
        AddContent(project, ContentKind.Architecture, r.Architecture);
        AddContent(project, ContentKind.Screenshot, r.Screenshots);
    }

    private static void AddContent(Project project, ContentKind kind, IEnumerable<string>? values)
    {
        var index = 0;
        foreach (var value in Text.CleanList(values))
            project.ContentItems.Add(new ProjectContentItem { Kind = kind, Value = value, SortOrder = index++ });
    }
}
