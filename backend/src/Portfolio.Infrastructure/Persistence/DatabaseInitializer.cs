using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Portfolio.Application.Abstractions;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Options;

namespace Portfolio.Infrastructure.Persistence;

public static class DatabaseInitializer
{
    /// <summary>
    /// Creates or updates the database, then adds the first admin and (optionally) the starter content.
    /// Uses migrations when the project contains them, otherwise creates the schema directly.
    /// </summary>
    public static async Task InitializeAsync(IServiceProvider services, CancellationToken ct = default)
    {
        using var scope = services.CreateScope();
        var provider = scope.ServiceProvider;
        var logger = provider.GetRequiredService<ILoggerFactory>().CreateLogger("DatabaseInitializer");
        var db = provider.GetRequiredService<AppDbContext>();

        if (db.Database.GetMigrations().Any())
            await db.Database.MigrateAsync(ct);
        else
            await db.Database.EnsureCreatedAsync(ct);

        await SeedAdminAsync(db, provider.GetRequiredService<IPasswordHasher>(),
            provider.GetRequiredService<IOptions<AdminSeedOptions>>().Value, logger, ct);

        if (provider.GetRequiredService<IOptions<SeedOptions>>().Value.SampleContent)
            await SampleContentSeeder.SeedAsync(db, logger, ct);
    }

    private static async Task SeedAdminAsync(
        AppDbContext db, IPasswordHasher hasher, AdminSeedOptions options, ILogger logger, CancellationToken ct)
    {
        if (await db.AdminUsers.AnyAsync(ct)) return;

        if (string.IsNullOrWhiteSpace(options.Email) || string.IsNullOrWhiteSpace(options.Password))
        {
            logger.LogWarning(
                "No admin account exists and Admin:Email / Admin:Password are not configured, so none was created. " +
                "Set them (user-secrets or environment variables) and restart.");
            return;
        }

        db.AdminUsers.Add(new AdminUser
        {
            Email = options.Email.Trim().ToLowerInvariant(),
            PasswordHash = hasher.Hash(options.Password),
        });
        await db.SaveChangesAsync(ct);
        logger.LogInformation("Created the first admin account for {Email}.", options.Email.Trim().ToLowerInvariant());
    }
}
