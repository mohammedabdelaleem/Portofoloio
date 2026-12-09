using System.Net.Mail;

namespace Portfolio.Application.Common;

/// <summary>Collects per-field validation messages and turns them into a validation <see cref="Error"/>.</summary>
internal sealed class FieldErrors
{
    private readonly Dictionary<string, List<string>> _errors = new(StringComparer.OrdinalIgnoreCase);

    public bool HasErrors => _errors.Count > 0;

    public void Add(string field, string message)
    {
        if (!_errors.TryGetValue(field, out var list))
            _errors[field] = list = new List<string>();
        list.Add(message);
    }

    public void Required(string field, string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
            Add(field, "This field is required.");
        else if (value.Trim().Length > maxLength)
            Add(field, $"Must be {maxLength} characters or fewer.");
    }

    public void Optional(string field, string? value, int maxLength)
    {
        if (!string.IsNullOrWhiteSpace(value) && value.Trim().Length > maxLength)
            Add(field, $"Must be {maxLength} characters or fewer.");
    }

    /// <summary>Optional absolute http(s) URL.</summary>
    public void OptionalUrl(string field, string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return;
        if (value.Trim().Length > 500) { Add(field, "Must be 500 characters or fewer."); return; }
        if (!IsHttpUrl(value.Trim())) Add(field, "Must be a valid http(s) URL.");
    }

    /// <summary>Optional image reference: an uploaded file path ("/uploads/...") or an absolute http(s) URL.</summary>
    public void OptionalImage(string field, string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return;
        var v = value.Trim();
        if (v.Length > 500) { Add(field, "Must be 500 characters or fewer."); return; }
        var isUpload = v.StartsWith("/uploads/", StringComparison.Ordinal) && !v.Contains("..") && !v.Contains('\\');
        if (!isUpload && !IsHttpUrl(v)) Add(field, "Must be an uploaded image path or a valid http(s) URL.");
    }

    /// <summary>Optional file reference: an uploaded file path ("/uploads/...") or an absolute http(s) URL.</summary>
    public void OptionalFile(string field, string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return;
        var v = value.Trim();
        if (v.Length > 500) { Add(field, "Must be 500 characters or fewer."); return; }
        var isUpload = v.StartsWith("/uploads/", StringComparison.Ordinal) && !v.Contains("..") && !v.Contains('\\');
        if (!isUpload && !IsHttpUrl(v)) Add(field, "Must be an uploaded file path or a valid http(s) URL.");
    }

    public void Email(string field, string? value, bool required = true)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            if (required) Add(field, "This field is required.");
            return;
        }
        if (value.Trim().Length > 254 || !IsEmail(value.Trim()))
            Add(field, "Must be a valid email address.");
    }

    public void ListItems(string field, IReadOnlyList<string>? items, int maxItems, int maxLength)
    {
        if (items is null) return;
        if (items.Count > maxItems) Add(field, $"No more than {maxItems} items are allowed.");
        for (var i = 0; i < items.Count; i++)
        {
            if (string.IsNullOrWhiteSpace(items[i])) Add(field, $"Item {i + 1} is empty.");
            else if (items[i].Trim().Length > maxLength) Add(field, $"Item {i + 1} must be {maxLength} characters or fewer.");
        }
    }

    public Error? ToError() => HasErrors
        ? Error.Validation(_errors.ToDictionary(p => p.Key, p => p.Value.ToArray(), StringComparer.OrdinalIgnoreCase))
        : null;

    public static bool IsHttpUrl(string value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri) &&
        (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);

    private static bool IsEmail(string value)
    {
        if (!MailAddress.TryCreate(value, out var address)) return false;
        // MailAddress accepts display names like "A <a@b.c>"; require the plain address form.
        return address.Address.Equals(value, StringComparison.OrdinalIgnoreCase) && address.Host.Contains('.');
    }
}
