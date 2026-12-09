using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Portfolio.Api.Infrastructure;
using Portfolio.Application.Contracts;
using Portfolio.Application.Services;

namespace Portfolio.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/admin/projects")]
public sealed class AdminProjectsController(IProjectAdminService projects) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List(CancellationToken ct) => (await projects.ListAsync(ct)).ToActionResult(this);

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id, CancellationToken ct) => (await projects.GetAsync(id, ct)).ToActionResult(this);

    [HttpPost]
    public async Task<IActionResult> Create(ProjectUpsertRequest request, CancellationToken ct) =>
        (await projects.CreateAsync(request, ct)).ToActionResult(this,
            p => CreatedAtAction(nameof(Get), new { id = p.Id }, p));

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, ProjectUpsertRequest request, CancellationToken ct) =>
        (await projects.UpdateAsync(id, request, ct)).ToActionResult(this);

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) => (await projects.DeleteAsync(id, ct)).ToActionResult(this);

    [HttpPut("{id:int}/publish")]
    public async Task<IActionResult> Publish(int id, PublishRequest request, CancellationToken ct) =>
        (await projects.SetPublishedAsync(id, request.IsPublished, ct)).ToActionResult(this);

    [HttpPut("reorder")]
    public async Task<IActionResult> Reorder(ReorderRequest request, CancellationToken ct) =>
        (await projects.ReorderAsync(request.OrderedIds ?? [], ct)).ToActionResult(this);
}

[ApiController]
[Authorize]
[Route("api/admin/technologies")]
public sealed class AdminTechnologiesController(ITechnologyService technologies) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List(CancellationToken ct) => (await technologies.ListAsync(ct)).ToActionResult(this);

    [HttpPost]
    public async Task<IActionResult> Create(TechnologyUpsertRequest request, CancellationToken ct) =>
        (await technologies.CreateAsync(request, ct)).ToActionResult(this, t => StatusCode(StatusCodes.Status201Created, t));

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, TechnologyUpsertRequest request, CancellationToken ct) =>
        (await technologies.UpdateAsync(id, request, ct)).ToActionResult(this);

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) => (await technologies.DeleteAsync(id, ct)).ToActionResult(this);
}

[ApiController]
[Authorize]
[Route("api/admin/categories")]
public sealed class AdminCategoriesController(ICategoryService categories) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List(CancellationToken ct) => (await categories.ListAsync(ct)).ToActionResult(this);

    [HttpPost]
    public async Task<IActionResult> Create(CategoryUpsertRequest request, CancellationToken ct) =>
        (await categories.CreateAsync(request, ct)).ToActionResult(this, c => StatusCode(StatusCodes.Status201Created, c));

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, CategoryUpsertRequest request, CancellationToken ct) =>
        (await categories.UpdateAsync(id, request, ct)).ToActionResult(this);

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) => (await categories.DeleteAsync(id, ct)).ToActionResult(this);
}

[ApiController]
[Authorize]
[Route("api/admin/skill-categories")]
public sealed class AdminSkillsController(ISkillService skills) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List(CancellationToken ct) => (await skills.ListAsync(ct)).ToActionResult(this);

    [HttpPost]
    public async Task<IActionResult> Create(SkillCategoryUpsertRequest request, CancellationToken ct) =>
        (await skills.CreateAsync(request, ct)).ToActionResult(this, s => StatusCode(StatusCodes.Status201Created, s));

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, SkillCategoryUpsertRequest request, CancellationToken ct) =>
        (await skills.UpdateAsync(id, request, ct)).ToActionResult(this);

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) => (await skills.DeleteAsync(id, ct)).ToActionResult(this);
}

[ApiController]
[Authorize]
[Route("api/admin/profile")]
public sealed class AdminProfileController(IProfileService profile) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> Get(CancellationToken ct) => (await profile.GetAsync(ct)).ToActionResult(this);

    [HttpPut]
    public async Task<IActionResult> Update(ProfileDto request, CancellationToken ct) =>
        (await profile.UpdateAsync(request, ct)).ToActionResult(this);
}

[ApiController]
[Authorize]
[Route("api/admin/messages")]
public sealed class AdminMessagesController(IContactService contact) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List(CancellationToken ct) => (await contact.ListAsync(ct)).ToActionResult(this);

    [HttpPut("{id:int}/read")]
    public async Task<IActionResult> SetRead(int id, SetReadRequest request, CancellationToken ct) =>
        (await contact.SetReadAsync(id, request.IsRead, ct)).ToActionResult(this);

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) => (await contact.DeleteAsync(id, ct)).ToActionResult(this);
}

[ApiController]
[Authorize]
[Route("api/admin/dashboard")]
public sealed class AdminDashboardController(IDashboardService dashboard) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> Get(CancellationToken ct) => (await dashboard.GetAsync(ct)).ToActionResult(this);
}

[ApiController]
[Authorize]
[Route("api/admin/uploads")]
public sealed class AdminUploadsController(IUploadService uploads) : ControllerBase
{
    /// <summary>Images only (cover images, screenshots, profile photo), up to 5 MB.</summary>
    [HttpPost]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public async Task<IActionResult> Upload(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]> { ["file"] = ["Choose an image to upload."] }));

        await using var stream = file.OpenReadStream();
        return (await uploads.UploadImageAsync(stream, ct)).ToActionResult(this, r => StatusCode(StatusCodes.Status201Created, r));
    }

    /// <summary>PDF or image, up to 10 MB (certificates).</summary>
    [HttpPost("document")]
    [RequestSizeLimit(11 * 1024 * 1024)]
    public async Task<IActionResult> UploadDocument(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]> { ["file"] = ["Choose a file to upload."] }));

        await using var stream = file.OpenReadStream();
        return (await uploads.UploadDocumentAsync(stream, ct)).ToActionResult(this, r => StatusCode(StatusCodes.Status201Created, r));
    }
}

[ApiController]
[Authorize]
[Route("api/admin/certificates")]
public sealed class AdminCertificatesController(ICertificateService certificates) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List(CancellationToken ct) => (await certificates.ListAsync(ct)).ToActionResult(this);

    [HttpPost]
    public async Task<IActionResult> Create(CertificateUpsertRequest request, CancellationToken ct) =>
        (await certificates.CreateAsync(request, ct)).ToActionResult(this, c => StatusCode(StatusCodes.Status201Created, c));

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, CertificateUpsertRequest request, CancellationToken ct) =>
        (await certificates.UpdateAsync(id, request, ct)).ToActionResult(this);

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) => (await certificates.DeleteAsync(id, ct)).ToActionResult(this);
}
