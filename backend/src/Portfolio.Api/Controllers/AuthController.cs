using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Portfolio.Api.Infrastructure;
using Portfolio.Application.Contracts;
using Portfolio.Application.Services;

namespace Portfolio.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(IAuthService auth) : ControllerBase
{
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("login")]
    public async Task<IActionResult> Login(LoginRequest request, CancellationToken ct) =>
        (await auth.LoginAsync(request, ct)).ToActionResult(this);

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me(CancellationToken ct) =>
        UserId is { } id ? (await auth.GetMeAsync(id, ct)).ToActionResult(this) : Unauthorized();

    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request, CancellationToken ct) =>
        UserId is { } id ? (await auth.ChangePasswordAsync(id, request, ct)).ToActionResult(this) : Unauthorized();

    // Inbound claim mapping is disabled, so the subject claim keeps its JWT name.
    private int? UserId => int.TryParse(User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value, out var id) ? id : null;
}
