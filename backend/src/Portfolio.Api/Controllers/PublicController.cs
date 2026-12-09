using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Portfolio.Api.Infrastructure;
using Portfolio.Application.Contracts;
using Portfolio.Application.Services;

namespace Portfolio.Api.Controllers;

/// <summary>Anonymous endpoints used by the public portfolio website.</summary>
[ApiController]
[Route("api/public")]
public sealed class PublicController(IPortfolioQueryService portfolio, IContactService contact) : ControllerBase
{
    [HttpGet("portfolio")]
    public async Task<IActionResult> GetPortfolio(CancellationToken ct) =>
        (await portfolio.GetPortfolioAsync(ct)).ToActionResult(this);

    [HttpPost("contact")]
    [EnableRateLimiting("contact")]
    public async Task<IActionResult> SendMessage(ContactRequest request, CancellationToken ct) =>
        (await contact.SubmitAsync(request, ct)).ToActionResult(this, () => Accepted());
}
