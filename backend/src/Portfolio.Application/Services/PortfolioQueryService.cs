using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;
using Portfolio.Application.Mapping;
using Portfolio.Domain.Enums;

namespace Portfolio.Application.Services;

public interface IPortfolioQueryService
{
    Task<Result<PortfolioDto>> GetPortfolioAsync(CancellationToken ct = default);
}

/// <summary>Builds the public payload: published projects, skills, profile and the filter groups.</summary>
public sealed class PortfolioQueryService(
    IProfileRepository profiles,
    IProjectRepository projects,
    ISkillCategoryRepository skills,
    ITechnologyRepository technologies,
    ICategoryRepository categories,
    ICertificateRepository certificates) : IPortfolioQueryService
{
    public async Task<Result<PortfolioDto>> GetPortfolioAsync(CancellationToken ct = default)
    {
        var profile = await profiles.GetAsync(ct);
        if (profile is null)
            return Error.NotFound("Profile.NotFound", "The portfolio profile has not been set up yet.");

        var publishedProjects = await projects.ListPublishedAsync(ct);
        var skillCategories = await skills.ListAsync(ct);
        var allTechnologies = await technologies.ListAsync(ct);
        var allCategories = await categories.ListAsync(ct);
        var publishedCertificates = await certificates.ListPublishedAsync(ct);

        var filterGroups = new List<FilterGroupDto>();

        foreach (var group in Enum.GetValues<TechnologyGroup>())
        {
            var options = allTechnologies
                .Where(t => t.ShowInFilter && t.Group == group)
                .OrderBy(t => t.SortOrder).ThenBy(t => t.Name)
                .Select(t => new FilterOptionDto(t.Name, t.Aliases.ToList()))
                .ToList();

            if (options.Count > 0)
                filterGroups.Add(new FilterGroupDto(group.ToString().ToLowerInvariant(), group.ToString(), options));
        }

        var typeOptions = allCategories
            .Where(c => c.ShowInFilter)
            .OrderBy(c => c.SortOrder).ThenBy(c => c.Name)
            .Select(c => new FilterOptionDto(c.Name, Array.Empty<string>()))
            .ToList();

        if (typeOptions.Count > 0)
            filterGroups.Add(new FilterGroupDto("type", "Project Type", typeOptions));

        return Result.Success(new PortfolioDto(
            profile.ToDto(),
            publishedProjects.Select(p => p.ToPublicDto()).ToList(),
            skillCategories.Select(c => c.ToDto()).ToList(),
            filterGroups,
            publishedCertificates.Select(c => c.ToDto()).ToList()));
    }
}
