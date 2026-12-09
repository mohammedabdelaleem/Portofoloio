using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;
using Portfolio.Application.Mapping;
using Portfolio.Domain.Entities;
using Portfolio.Domain.Enums;

namespace Portfolio.Application.Services;

public interface ITechnologyService
{
    Task<Result<IReadOnlyList<TechnologyDto>>> ListAsync(CancellationToken ct = default);
    Task<Result<TechnologyDto>> CreateAsync(TechnologyUpsertRequest request, CancellationToken ct = default);
    Task<Result<TechnologyDto>> UpdateAsync(int id, TechnologyUpsertRequest request, CancellationToken ct = default);
    Task<Result> DeleteAsync(int id, CancellationToken ct = default);
}

public sealed class TechnologyService(ITechnologyRepository technologies, IUnitOfWork unitOfWork) : ITechnologyService
{
    private static readonly Error NotFound = Error.NotFound("Technology.NotFound", "The technology was not found.");

    public async Task<Result<IReadOnlyList<TechnologyDto>>> ListAsync(CancellationToken ct = default)
    {
        var all = await technologies.ListWithCountsAsync(ct);
        return Result.Success<IReadOnlyList<TechnologyDto>>(
            all.OrderBy(x => x.Technology.Group).ThenBy(x => x.Technology.SortOrder).ThenBy(x => x.Technology.Name)
               .Select(x => x.Technology.ToDto(x.ProjectCount)).ToList());
    }

    public async Task<Result<TechnologyDto>> CreateAsync(TechnologyUpsertRequest request, CancellationToken ct = default)
    {
        var error = await ValidateAsync(request, null, ct);
        if (error is not null) return error;

        var technology = new Technology();
        Apply(technology, request);
        technologies.Add(technology);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(technology.ToDto(0));
    }

    public async Task<Result<TechnologyDto>> UpdateAsync(int id, TechnologyUpsertRequest request, CancellationToken ct = default)
    {
        var technology = await technologies.GetByIdAsync(id, ct);
        if (technology is null) return NotFound;

        var error = await ValidateAsync(request, id, ct);
        if (error is not null) return error;

        Apply(technology, request);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(technology.ToDto(await technologies.CountProjectsUsingAsync(id, ct)));
    }

    public async Task<Result> DeleteAsync(int id, CancellationToken ct = default)
    {
        var technology = await technologies.GetByIdAsync(id, ct);
        if (technology is null) return Result.Failure(NotFound);

        var inUse = await technologies.CountProjectsUsingAsync(id, ct);
        if (inUse > 0)
            return Result.Failure(Error.Conflict("Technology.InUse",
                $"\"{technology.Name}\" is used by {inUse} project(s). Remove it from those projects first."));

        technologies.Remove(technology);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    private async Task<Error?> ValidateAsync(TechnologyUpsertRequest r, int? excludeId, CancellationToken ct)
    {
        var errors = new FieldErrors();
        errors.Required("name", r.Name, 80);
        if (!Text.TryParseEnum<TechnologyGroup>(r.Group, out _))
            errors.Add("group", $"Must be one of: {string.Join(", ", Enum.GetNames<TechnologyGroup>())}.");
        errors.ListItems("aliases", r.Aliases, 15, 80);

        if (!string.IsNullOrWhiteSpace(r.Name) && await technologies.NameExistsAsync(Text.Clean(r.Name), excludeId, ct))
            errors.Add("name", "A technology with this name already exists.");

        return errors.ToError();
    }

    private static void Apply(Technology t, TechnologyUpsertRequest r)
    {
        t.Name = Text.Clean(r.Name);
        Text.TryParseEnum<TechnologyGroup>(r.Group, out var group);
        t.Group = group;
        t.ShowInFilter = r.ShowInFilter;
        t.Aliases = Text.CleanList(r.Aliases);
        t.SortOrder = r.SortOrder;
    }
}

public interface ICategoryService
{
    Task<Result<IReadOnlyList<CategoryDto>>> ListAsync(CancellationToken ct = default);
    Task<Result<CategoryDto>> CreateAsync(CategoryUpsertRequest request, CancellationToken ct = default);
    Task<Result<CategoryDto>> UpdateAsync(int id, CategoryUpsertRequest request, CancellationToken ct = default);
    Task<Result> DeleteAsync(int id, CancellationToken ct = default);
}

public sealed class CategoryService(ICategoryRepository categories, IUnitOfWork unitOfWork) : ICategoryService
{
    private static readonly Error NotFound = Error.NotFound("Category.NotFound", "The category was not found.");

    public async Task<Result<IReadOnlyList<CategoryDto>>> ListAsync(CancellationToken ct = default)
    {
        var all = await categories.ListWithCountsAsync(ct);
        return Result.Success<IReadOnlyList<CategoryDto>>(
            all.OrderBy(x => x.Category.SortOrder).ThenBy(x => x.Category.Name)
               .Select(x => x.Category.ToDto(x.ProjectCount)).ToList());
    }

    public async Task<Result<CategoryDto>> CreateAsync(CategoryUpsertRequest request, CancellationToken ct = default)
    {
        var error = await ValidateAsync(request, null, ct);
        if (error is not null) return error;

        var category = new Category();
        Apply(category, request);
        categories.Add(category);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(category.ToDto(0));
    }

    public async Task<Result<CategoryDto>> UpdateAsync(int id, CategoryUpsertRequest request, CancellationToken ct = default)
    {
        var category = await categories.GetByIdAsync(id, ct);
        if (category is null) return NotFound;

        var error = await ValidateAsync(request, id, ct);
        if (error is not null) return error;

        Apply(category, request);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(category.ToDto(await categories.CountProjectsUsingAsync(id, ct)));
    }

    public async Task<Result> DeleteAsync(int id, CancellationToken ct = default)
    {
        var category = await categories.GetByIdAsync(id, ct);
        if (category is null) return Result.Failure(NotFound);

        var inUse = await categories.CountProjectsUsingAsync(id, ct);
        if (inUse > 0)
            return Result.Failure(Error.Conflict("Category.InUse",
                $"\"{category.Name}\" is used by {inUse} project(s). Remove it from those projects first."));

        categories.Remove(category);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    private async Task<Error?> ValidateAsync(CategoryUpsertRequest r, int? excludeId, CancellationToken ct)
    {
        var errors = new FieldErrors();
        errors.Required("name", r.Name, 60);
        if (!string.IsNullOrWhiteSpace(r.Name) && await categories.NameExistsAsync(Text.Clean(r.Name), excludeId, ct))
            errors.Add("name", "A category with this name already exists.");
        return errors.ToError();
    }

    private static void Apply(Category c, CategoryUpsertRequest r)
    {
        c.Name = Text.Clean(r.Name);
        c.ShowInFilter = r.ShowInFilter;
        c.SortOrder = r.SortOrder;
    }
}
