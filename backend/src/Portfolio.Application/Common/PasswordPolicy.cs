namespace Portfolio.Application.Common;

internal static class PasswordPolicy
{
    public const int MinLength = 10;
    public const int MaxLength = 128;

    /// <summary>Returns a message when the password is not acceptable, otherwise null.</summary>
    public static string? Validate(string? password)
    {
        if (string.IsNullOrEmpty(password)) return "The new password is required.";
        if (password.Length < MinLength) return $"The password must be at least {MinLength} characters long.";
        if (password.Length > MaxLength) return $"The password must be {MaxLength} characters or fewer.";
        if (!password.Any(char.IsLetter)) return "The password must contain at least one letter.";
        if (!password.Any(char.IsDigit)) return "The password must contain at least one digit.";
        return null;
    }
}
