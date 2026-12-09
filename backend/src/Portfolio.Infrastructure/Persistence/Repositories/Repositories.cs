using Microsoft.EntityFrameworkCore;
using Portfolio.Application.Abstractions;
using Portfolio.Domain.Entities;

namespace Portfolio.Infrastructure.Persistence.Repositories;

internal sealed class ProjectRepository(AppDbContext db) : IProjectRepository
{
    private IQueryable<Project> WithDetails => db.Projects
        .Include(p => p.ProjectTechnologies).ThenInclude(pt => pt.Technology)
        .Include(p => p.Categories)
        .Include(p => p.ContentItems)
        .AsSplitQuery();

    public async Task<IReadOnlyList<Project>> ListPublishedAsync(CancellationToken ct = default) =>
        await WithDetails.AsNoTracking()
            .Where(p => p.IsPublished)
            .OrderBy(p => p.DisplayOrder).ThenBy(p => p.Id)
            .ToListAsync(ct);

    // Tracked on purpose: reordering edits these instances and saves them.
    public async Task<IReadOnlyList<Project>> ListAllAsync(CancellationToken ct = default) =>
        await WithDetails
            .OrderBy(p => p.DisplayOrder).ThenBy(p => p.Id)
            .ToListAsync(ct);

    public Task<Project?> GetByIdAsync(int id, CancellationToken ct = default) =>
        WithDetails.FirstOrDefaultAsync(p => p.Id == id, ct);

    public async Task<int> GetMaxDisplayOrderAsync(CancellationToken ct = default) =>
        await db.Projects.MaxAsync(p => (int?)p.DisplayOrder, ct) ?? 0;

    public void Add(Project project) => db.Projects.Add(project);
    public void Remove(Project project) => db.Projects.Remove(project);
}

internal sealed class TechnologyRepository(AppDbContext db) : ITechnologyRepository
{
    public async Task<IReadOnlyList<Technology>> ListAsync(CancellationToken ct = default) =>
        await db.Technologies.AsNoTracking()
            .OrderBy(t => t.Group).ThenBy(t => t.SortOrder).ThenBy(t => t.Name)
            .ToListAsync(ct);

    public async Task<IReadOnlyList<TechnologyWithCount>> ListWithCountsAsync(CancellationToken ct = default)
    {
        var rows = await db.Technologies.AsNoTracking()
            .Select(t => new { Technology = t, Count = t.ProjectTechnologies.Count })
            .ToListAsync(ct);
        return rows.Select(r => new TechnologyWithCount(r.Technology, r.Count)).ToList();
    }

    public Task<Technology?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.Technologies.FirstOrDefaultAsync(t => t.Id == id, ct);

    public async Task<IReadOnlyList<Technology>> GetByIdsAsync(IReadOnlyCollection<int> ids, CancellationToken ct = default)
    {
        var wanted = ids.ToList();
        return await db.Technologies.Where(t => wanted.Contains(t.Id)).ToListAsync(ct);
    }

    public Task<bool> NameExistsAsync(string name, int? excludeId, CancellationToken ct = default) =>
        db.Technologies.AnyAsync(t => t.Name == name && (excludeId == null || t.Id != excludeId), ct);

    public Task<int> CountProjectsUsingAsync(int technologyId, CancellationToken ct = default) =>
        db.ProjectTechnologies.CountAsync(pt => pt.TechnologyId == technologyId, ct);

    public void Add(Technology technology) => db.Technologies.Add(technology);
    public void Remove(Technology technology) => db.Technologies.Remove(technology);
}

internal sealed class CategoryRepository(AppDbContext db) : ICategoryRepository
{
    public async Task<IReadOnlyList<Category>> ListAsync(CancellationToken ct = default) =>
        await db.Categories.AsNoTracking().OrderBy(c => c.SortOrder).ThenBy(c => c.Name).ToListAsync(ct);

    public async Task<IReadOnlyList<CategoryWithCount>> ListWithCountsAsync(CancellationToken ct = default)
    {
        var rows = await db.Categories.AsNoTracking()
            .Select(c => new { Category = c, Count = c.Projects.Count })
            .ToListAsync(ct);
        return rows.Select(r => new CategoryWithCount(r.Category, r.Count)).ToList();
    }

    public Task<Category?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.Categories.FirstOrDefaultAsync(c => c.Id == id, ct);

    public async Task<IReadOnlyList<Category>> GetByIdsAsync(IReadOnlyCollection<int> ids, CancellationToken ct = default)
    {
        var wanted = ids.ToList();
        return await db.Categories.Where(c => wanted.Contains(c.Id)).ToListAsync(ct);
    }

    public Task<bool> NameExistsAsync(string name, int? excludeId, CancellationToken ct = default) =>
        db.Categories.AnyAsync(c => c.Name == name && (excludeId == null || c.Id != excludeId), ct);

    public Task<int> CountProjectsUsingAsync(int categoryId, CancellationToken ct = default) =>
        db.Projects.CountAsync(p => p.Categories.Any(c => c.Id == categoryId), ct);

    public void Add(Category category) => db.Categories.Add(category);
    public void Remove(Category category) => db.Categories.Remove(category);
}

internal sealed class CertificateRepository(AppDbContext db) : ICertificateRepository
{
    public async Task<IReadOnlyList<Certificate>> ListAsync(CancellationToken ct = default) =>
        await db.Certificates
            .OrderBy(c => c.SortOrder).ThenByDescending(c => c.IssuedOn).ThenBy(c => c.Id)
            .ToListAsync(ct);

    public async Task<IReadOnlyList<Certificate>> ListPublishedAsync(CancellationToken ct = default) =>
        await db.Certificates.AsNoTracking()
            .Where(c => c.IsPublished)
            .OrderBy(c => c.SortOrder).ThenByDescending(c => c.IssuedOn).ThenBy(c => c.Id)
            .ToListAsync(ct);

    public Task<Certificate?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.Certificates.FirstOrDefaultAsync(c => c.Id == id, ct);

    public void Add(Certificate certificate) => db.Certificates.Add(certificate);
    public void Remove(Certificate certificate) => db.Certificates.Remove(certificate);
}

internal sealed class SkillCategoryRepository(AppDbContext db) : ISkillCategoryRepository
{
    // Tracked: the same list is read-only for the public site and editable through the admin service.
    public async Task<IReadOnlyList<SkillCategory>> ListAsync(CancellationToken ct = default) =>
        await db.SkillCategories.Include(c => c.Skills)
            .OrderBy(c => c.SortOrder).ThenBy(c => c.Id)
            .ToListAsync(ct);

    public Task<SkillCategory?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.SkillCategories.Include(c => c.Skills).FirstOrDefaultAsync(c => c.Id == id, ct);

    public void Add(SkillCategory category) => db.SkillCategories.Add(category);
    public void Remove(SkillCategory category) => db.SkillCategories.Remove(category);
}

internal sealed class ProfileRepository(AppDbContext db) : IProfileRepository
{
    public Task<Profile?> GetAsync(CancellationToken ct = default) =>
        db.Profiles.Include(p => p.Facts).OrderBy(p => p.Id).FirstOrDefaultAsync(ct);

    public void Add(Profile profile) => db.Profiles.Add(profile);
}

internal sealed class ContactMessageRepository(AppDbContext db) : IContactMessageRepository
{
    public async Task<IReadOnlyList<ContactMessage>> ListAsync(CancellationToken ct = default) =>
        await db.ContactMessages.AsNoTracking()
            .OrderByDescending(m => m.CreatedAtUtc).ThenByDescending(m => m.Id)
            .ToListAsync(ct);

    public Task<ContactMessage?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.ContactMessages.FirstOrDefaultAsync(m => m.Id == id, ct);

    public Task<int> CountUnreadAsync(CancellationToken ct = default) =>
        db.ContactMessages.CountAsync(m => !m.IsRead, ct);

    public void Add(ContactMessage message) => db.ContactMessages.Add(message);
    public void Remove(ContactMessage message) => db.ContactMessages.Remove(message);
}

internal sealed class AdminUserRepository(AppDbContext db) : IAdminUserRepository
{
    public Task<AdminUser?> GetByEmailAsync(string email, CancellationToken ct = default) =>
        db.AdminUsers.FirstOrDefaultAsync(u => u.Email == email, ct);

    public Task<AdminUser?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.AdminUsers.FirstOrDefaultAsync(u => u.Id == id, ct);

    public Task<bool> AnyAsync(CancellationToken ct = default) => db.AdminUsers.AnyAsync(ct);

    public void Add(AdminUser user) => db.AdminUsers.Add(user);
}
