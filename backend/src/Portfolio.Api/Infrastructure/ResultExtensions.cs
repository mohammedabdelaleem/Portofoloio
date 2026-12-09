using Microsoft.AspNetCore.Mvc;
using Portfolio.Application.Common;

namespace Portfolio.Api.Infrastructure;

/// <summary>Turns a Result into the matching HTTP response (RFC 9457 problem details for failures).</summary>
public static class ResultExtensions
{
    public static IActionResult ToActionResult(this Result result, ControllerBase controller, Func<IActionResult>? onSuccess = null) =>
        result.IsSuccess ? (onSuccess?.Invoke() ?? controller.NoContent()) : Problem(result.Error, controller);

    public static IActionResult ToActionResult<T>(this Result<T> result, ControllerBase controller, Func<T, IActionResult>? onSuccess = null) =>
        result.IsSuccess ? (onSuccess?.Invoke(result.Value) ?? controller.Ok(result.Value)) : Problem(result.Error, controller);

    private static IActionResult Problem(Error error, ControllerBase controller)
    {
        var status = error.Type switch
        {
            ErrorType.Validation => StatusCodes.Status400BadRequest,
            ErrorType.NotFound => StatusCodes.Status404NotFound,
            ErrorType.Conflict => StatusCodes.Status409Conflict,
            ErrorType.Unauthorized => StatusCodes.Status401Unauthorized,
            _ => StatusCodes.Status500InternalServerError,
        };

        if (error.Type == ErrorType.Validation && error.Fields is { Count: > 0 })
        {
            var errors = error.Fields.ToDictionary(f => f.Key, f => f.Value);
            return controller.ValidationProblem(new ValidationProblemDetails(errors)
            {
                Status = status,
                Title = error.Description,
            });
        }

        return controller.Problem(statusCode: status, title: error.Description, detail: error.Code);
    }
}
