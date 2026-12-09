using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;

namespace Portfolio.Application.Services;

public interface IDashboardService
{
    Task<Result<DashboardDto>> GetAsync(CancellationToken ct = default);
}

public sealed class DashboardService(
    IProjectRepository projects,
    ITechnologyRepository technologies,
    ICategoryRepository categories,
    IContactMessageRepository messages) : IDashboardService
{
    public async Task<Result<DashboardDto>> GetAsync(CancellationToken ct = default)
    {
        var allProjects = await projects.ListAllAsync(ct);
        var allTechnologies = await technologies.ListAsync(ct);
        var allCategories = await categories.ListAsync(ct);
        var unread = await messages.CountUnreadAsync(ct);

        return Result.Success(new DashboardDto(
            allProjects.Count,
            allProjects.Count(p => p.IsPublished),
            allTechnologies.Count,
            allCategories.Count,
            unread));
    }
}
