using Microsoft.EntityFrameworkCore;
using Portfolio.Application.Abstractions;
using Portfolio.Domain.Common;
using Portfolio.Domain.Entities;

namespace Portfolio.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IUnitOfWork
{
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectContentItem> ProjectContentItems => Set<ProjectContentItem>();
    public DbSet<ProjectTechnology> ProjectTechnologies => Set<ProjectTechnology>();
    public DbSet<Technology> Technologies => Set<Technology>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<SkillCategory> SkillCategories => Set<SkillCategory>();
    public DbSet<Certificate> Certificates => Set<Certificate>();
    public DbSet<Skill> Skills => Set<Skill>();
    public DbSet<Profile> Profiles => Set<Profile>();
    public DbSet<ProfileFact> ProfileFacts => Set<ProfileFact>();
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();
    public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        StampTimestamps();
        return base.SaveChangesAsync(cancellationToken);
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        StampTimestamps();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    private void StampTimestamps()
    {
        var now = DateTime.UtcNow;

        foreach (var entry in ChangeTracker.Entries<BaseEntity>().ToList())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAtUtc = now;
                entry.Entity.UpdatedAtUtc = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAtUtc = now;
            }
        }

        // A project counts as updated when only its features, screenshots or technologies changed.
        var touchedProjects = new HashSet<Project>();
        foreach (var entry in ChangeTracker.Entries<ProjectContentItem>()
                     .Where(e => e.State is EntityState.Added or EntityState.Deleted))
            if (entry.Entity.Project is { } project) touchedProjects.Add(project);

        foreach (var entry in ChangeTracker.Entries<ProjectTechnology>()
                     .Where(e => e.State is EntityState.Added or EntityState.Deleted))
            if (entry.Entity.Project is { } project) touchedProjects.Add(project);

        foreach (var project in touchedProjects)
        {
            if (Entry(project).State is EntityState.Unchanged or EntityState.Modified)
                project.UpdatedAtUtc = now;
        }
    }
}
