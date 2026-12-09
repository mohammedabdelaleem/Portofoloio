using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Portfolio.Domain.Entities;

namespace Portfolio.Infrastructure.Persistence.Configurations;

internal sealed class ProjectConfiguration : IEntityTypeConfiguration<Project>
{
    public void Configure(EntityTypeBuilder<Project> b)
    {
        b.ToTable("Projects");
        b.Property(x => x.Title).HasMaxLength(150).IsRequired();
        b.Property(x => x.Description).HasMaxLength(500).IsRequired();
        b.Property(x => x.Overview).HasMaxLength(4000);
        b.Property(x => x.ImageUrl).HasMaxLength(500);
        b.Property(x => x.GithubUrl).HasMaxLength(500);
        b.Property(x => x.LiveUrl).HasMaxLength(500);
        b.HasIndex(x => x.DisplayOrder);

        b.HasMany(x => x.ContentItems)
            .WithOne(x => x.Project)
            .HasForeignKey(x => x.ProjectId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasMany(x => x.Categories)
            .WithMany(x => x.Projects)
            .UsingEntity(j => j.ToTable("ProjectCategories"));
    }
}

internal sealed class ProjectContentItemConfiguration : IEntityTypeConfiguration<ProjectContentItem>
{
    public void Configure(EntityTypeBuilder<ProjectContentItem> b)
    {
        b.ToTable("ProjectContentItems");
        b.Property(x => x.Kind).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.Value).HasMaxLength(600).IsRequired();
        b.HasIndex(x => new { x.ProjectId, x.Kind, x.SortOrder });
    }
}

internal sealed class ProjectTechnologyConfiguration : IEntityTypeConfiguration<ProjectTechnology>
{
    public void Configure(EntityTypeBuilder<ProjectTechnology> b)
    {
        b.ToTable("ProjectTechnologies");
        b.HasKey(x => new { x.ProjectId, x.TechnologyId });

        b.HasOne(x => x.Project)
            .WithMany(x => x.ProjectTechnologies)
            .HasForeignKey(x => x.ProjectId)
            .OnDelete(DeleteBehavior.Cascade);

        // A technology that is still used by a project cannot be deleted (the service reports a conflict first).
        b.HasOne(x => x.Technology)
            .WithMany(x => x.ProjectTechnologies)
            .HasForeignKey(x => x.TechnologyId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

internal sealed class TechnologyConfiguration : IEntityTypeConfiguration<Technology>
{
    public void Configure(EntityTypeBuilder<Technology> b)
    {
        b.ToTable("Technologies");
        b.Property(x => x.Name).HasMaxLength(80).IsRequired();
        b.Property(x => x.Group).HasConversion<string>().HasMaxLength(20);
        // Aliases is a List<string>: EF Core stores it as a JSON array in one column.
        b.HasIndex(x => x.Name).IsUnique();
    }
}

internal sealed class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> b)
    {
        b.ToTable("Categories");
        b.Property(x => x.Name).HasMaxLength(60).IsRequired();
        b.HasIndex(x => x.Name).IsUnique();
    }
}

internal sealed class CertificateConfiguration : IEntityTypeConfiguration<Certificate>
{
    public void Configure(EntityTypeBuilder<Certificate> b)
    {
        b.ToTable("Certificates");
        b.Property(x => x.Title).HasMaxLength(150).IsRequired();
        b.Property(x => x.Issuer).HasMaxLength(120).IsRequired();
        b.Property(x => x.IssuedOn).HasColumnType("date");
        b.Property(x => x.CredentialUrl).HasMaxLength(500);
        b.Property(x => x.FileUrl).HasMaxLength(500);
    }
}

internal sealed class SkillCategoryConfiguration : IEntityTypeConfiguration<SkillCategory>
{
    public void Configure(EntityTypeBuilder<SkillCategory> b)
    {
        b.ToTable("SkillCategories");
        b.Property(x => x.Title).HasMaxLength(80).IsRequired();
        b.Property(x => x.Description).HasMaxLength(300).IsRequired();
        b.Property(x => x.Icon).HasConversion<string>().HasMaxLength(20);

        b.HasMany(x => x.Skills)
            .WithOne(x => x.SkillCategory)
            .HasForeignKey(x => x.SkillCategoryId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

internal sealed class SkillConfiguration : IEntityTypeConfiguration<Skill>
{
    public void Configure(EntityTypeBuilder<Skill> b)
    {
        b.ToTable("Skills");
        b.Property(x => x.Name).HasMaxLength(60).IsRequired();
    }
}

internal sealed class ProfileConfiguration : IEntityTypeConfiguration<Profile>
{
    public void Configure(EntityTypeBuilder<Profile> b)
    {
        b.ToTable("Profiles");
        b.Property(x => x.Name).HasMaxLength(80).IsRequired();
        b.Property(x => x.FullName).HasMaxLength(120);
        b.Property(x => x.Title).HasMaxLength(120).IsRequired();
        b.Property(x => x.Email).HasMaxLength(254).IsRequired();
        b.Property(x => x.Github).HasMaxLength(500);
        b.Property(x => x.Linkedin).HasMaxLength(500);
        b.Property(x => x.Location).HasMaxLength(120);
        b.Property(x => x.Intro).HasMaxLength(1000).IsRequired();
        b.Property(x => x.PhotoUrl).HasMaxLength(500);
        // HeroRoles and AboutParagraphs are List<string>: stored as JSON arrays.

        b.HasMany(x => x.Facts)
            .WithOne(x => x.Profile)
            .HasForeignKey(x => x.ProfileId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

internal sealed class ProfileFactConfiguration : IEntityTypeConfiguration<ProfileFact>
{
    public void Configure(EntityTypeBuilder<ProfileFact> b)
    {
        b.ToTable("ProfileFacts");
        b.Property(x => x.Kind).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.Title).HasMaxLength(80).IsRequired();
        b.Property(x => x.Text).HasMaxLength(500).IsRequired();
    }
}

internal sealed class AdminUserConfiguration : IEntityTypeConfiguration<AdminUser>
{
    public void Configure(EntityTypeBuilder<AdminUser> b)
    {
        b.ToTable("AdminUsers");
        b.Property(x => x.Email).HasMaxLength(254).IsRequired();
        b.Property(x => x.PasswordHash).HasMaxLength(500).IsRequired();
        b.HasIndex(x => x.Email).IsUnique();
    }
}

internal sealed class ContactMessageConfiguration : IEntityTypeConfiguration<ContactMessage>
{
    public void Configure(EntityTypeBuilder<ContactMessage> b)
    {
        b.ToTable("ContactMessages");
        b.Property(x => x.Name).HasMaxLength(100).IsRequired();
        b.Property(x => x.Email).HasMaxLength(254).IsRequired();
        b.Property(x => x.Message).HasMaxLength(3000).IsRequired();
        b.HasIndex(x => x.CreatedAtUtc);
    }
}
