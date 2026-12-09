using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;
using Portfolio.Application.Mapping;
using Portfolio.Domain.Entities;
using Portfolio.Domain.Enums;

namespace Portfolio.Application.Services;

public interface ISkillService
{
    Task<Result<IReadOnlyList<SkillCategoryDto>>> ListAsync(CancellationToken ct = default);
    Task<Result<SkillCategoryDto>> CreateAsync(SkillCategoryUpsertRequest request, CancellationToken ct = default);
    Task<Result<SkillCategoryDto>> UpdateAsync(int id, SkillCategoryUpsertRequest request, CancellationToken ct = default);
    Task<Result> DeleteAsync(int id, CancellationToken ct = default);
}

public sealed class SkillService(ISkillCategoryRepository categories, IUnitOfWork unitOfWork) : ISkillService
{
    private static readonly Error NotFound = Error.NotFound("SkillCategory.NotFound", "The skill category was not found.");

    public async Task<Result<IReadOnlyList<SkillCategoryDto>>> ListAsync(CancellationToken ct = default)
    {
        var all = await categories.ListAsync(ct);
        return Result.Success<IReadOnlyList<SkillCategoryDto>>(all.Select(c => c.ToDto()).ToList());
    }

    public async Task<Result<SkillCategoryDto>> CreateAsync(SkillCategoryUpsertRequest request, CancellationToken ct = default)
    {
        var error = Validate(request);
        if (error is not null) return error;

        var category = new SkillCategory();
        Apply(category, request);
        categories.Add(category);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(category.ToDto());
    }

    public async Task<Result<SkillCategoryDto>> UpdateAsync(int id, SkillCategoryUpsertRequest request, CancellationToken ct = default)
    {
        var category = await categories.GetByIdAsync(id, ct);
        if (category is null) return NotFound;

        var error = Validate(request);
        if (error is not null) return error;

        Apply(category, request);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(category.ToDto());
    }

    public async Task<Result> DeleteAsync(int id, CancellationToken ct = default)
    {
        var category = await categories.GetByIdAsync(id, ct);
        if (category is null) return Result.Failure(NotFound);

        categories.Remove(category);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    private static Error? Validate(SkillCategoryUpsertRequest r)
    {
        var errors = new FieldErrors();
        errors.Required("title", r.Title, 80);
        errors.Optional("description", r.Description, 300);
        if (!Text.TryParseEnum<SkillIcon>(r.Icon, out _))
            errors.Add("icon", $"Must be one of: {string.Join(", ", Enum.GetNames<SkillIcon>())}.");
        errors.ListItems("skills", r.Skills, 60, 60);
        return errors.ToError();
    }

    private static void Apply(SkillCategory c, SkillCategoryUpsertRequest r)
    {
        c.Title = Text.Clean(r.Title);
        c.Description = Text.Clean(r.Description);
        Text.TryParseEnum<SkillIcon>(r.Icon, out var icon);
        c.Icon = icon;
        c.SortOrder = r.SortOrder;

        c.Skills.Clear();
        var index = 0;
        foreach (var name in Text.CleanList(r.Skills).Distinct(StringComparer.OrdinalIgnoreCase))
            c.Skills.Add(new Skill { Name = name, SortOrder = index++ });
    }
}
