using Microsoft.Extensions.DependencyInjection;
using Portfolio.Application.Services;

namespace Portfolio.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddSingleton(TimeProvider.System);

        services.AddScoped<IPortfolioQueryService, PortfolioQueryService>();
        services.AddScoped<IProjectAdminService, ProjectAdminService>();
        services.AddScoped<ITechnologyService, TechnologyService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<ISkillService, SkillService>();
        services.AddScoped<IProfileService, ProfileService>();
        services.AddScoped<ICertificateService, CertificateService>();
        services.AddScoped<IContactService, ContactService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUploadService, UploadService>();
        services.AddScoped<IDashboardService, DashboardService>();

        return services;
    }
}
