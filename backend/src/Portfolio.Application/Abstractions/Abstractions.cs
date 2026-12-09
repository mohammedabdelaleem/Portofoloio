using Portfolio.Domain.Entities;

namespace Portfolio.Application.Abstractions;

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}

public interface IProjectRepository
{
    /// <summary>Published projects with technologies, categories and content, ordered by display order.</summary>
    Task<IReadOnlyList<Project>> ListPublishedAsync(CancellationToken ct = default);

    /// <summary>All projects (including unpublished), ordered by display order.</summary>
    Task<IReadOnlyList<Project>> ListAllAsync(CancellationToken ct = default);

    /// <summary>A tracked project with technologies, categories and content loaded.</summary>
    Task<Project?> GetByIdAsync(int id, CancellationToken ct = default);

    Task<int> GetMaxDisplayOrderAsync(CancellationToken ct = default);
    void Add(Project project);
    void Remove(Project project);
}

public sealed record TechnologyWithCount(Technology Technology, int ProjectCount);

public interface ITechnologyRepository
{
    Task<IReadOnlyList<Technology>> ListAsync(CancellationToken ct = default);
    Task<IReadOnlyList<TechnologyWithCount>> ListWithCountsAsync(CancellationToken ct = default);
    Task<Technology?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<IReadOnlyList<Technology>> GetByIdsAsync(IReadOnlyCollection<int> ids, CancellationToken ct = default);
    Task<bool> NameExistsAsync(string name, int? excludeId, CancellationToken ct = default);
    Task<int> CountProjectsUsingAsync(int technologyId, CancellationToken ct = default);
    void Add(Technology technology);
    void Remove(Technology technology);
}

public sealed record CategoryWithCount(Category Category, int ProjectCount);

public interface ICategoryRepository
{
    Task<IReadOnlyList<Category>> ListAsync(CancellationToken ct = default);
    Task<IReadOnlyList<CategoryWithCount>> ListWithCountsAsync(CancellationToken ct = default);
    Task<Category?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<IReadOnlyList<Category>> GetByIdsAsync(IReadOnlyCollection<int> ids, CancellationToken ct = default);
    Task<bool> NameExistsAsync(string name, int? excludeId, CancellationToken ct = default);
    Task<int> CountProjectsUsingAsync(int categoryId, CancellationToken ct = default);
    void Add(Category category);
    void Remove(Category category);
}

public interface ISkillCategoryRepository
{
    /// <summary>Skill categories with their skills, ordered.</summary>
    Task<IReadOnlyList<SkillCategory>> ListAsync(CancellationToken ct = default);
    Task<SkillCategory?> GetByIdAsync(int id, CancellationToken ct = default);
    void Add(SkillCategory category);
    void Remove(SkillCategory category);
}

public interface ICertificateRepository
{
    /// <summary>All certificates (tracked), ordered by sort order, newest first within the same order.</summary>
    Task<IReadOnlyList<Certificate>> ListAsync(CancellationToken ct = default);
    Task<IReadOnlyList<Certificate>> ListPublishedAsync(CancellationToken ct = default);
    Task<Certificate?> GetByIdAsync(int id, CancellationToken ct = default);
    void Add(Certificate certificate);
    void Remove(Certificate certificate);
}

public interface IProfileRepository
{
    /// <summary>The single profile (tracked) with its facts, or null when none exists yet.</summary>
    Task<Profile?> GetAsync(CancellationToken ct = default);
    void Add(Profile profile);
}

public interface IContactMessageRepository
{
    Task<IReadOnlyList<ContactMessage>> ListAsync(CancellationToken ct = default);
    Task<ContactMessage?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<int> CountUnreadAsync(CancellationToken ct = default);
    void Add(ContactMessage message);
    void Remove(ContactMessage message);
}

public interface IAdminUserRepository
{
    Task<AdminUser?> GetByEmailAsync(string email, CancellationToken ct = default);
    Task<AdminUser?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<bool> AnyAsync(CancellationToken ct = default);
    void Add(AdminUser user);
}

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string hash, string password);
}

public sealed record TokenResult(string Token, DateTime ExpiresAtUtc);

public interface ITokenService
{
    TokenResult Create(AdminUser user);
}

public interface IFileStorage
{
    /// <summary>Stores the file and returns the public path to it (for example "/uploads/abc.png").</summary>
    Task<string> SaveAsync(Stream content, string extension, CancellationToken ct = default);
}
