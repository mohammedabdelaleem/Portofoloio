namespace Portfolio.Application.Common;

internal static class Text
{
    public static string Clean(string? value) => (value ?? string.Empty).Trim();

    public static string? CleanOrNull(string? value)
    {
        var v = value?.Trim();
        return string.IsNullOrEmpty(v) ? null : v;
    }

    public static List<string> CleanList(IEnumerable<string>? values) =>
        (values ?? []).Select(Clean).Where(v => v.Length > 0).ToList();

    public static bool TryParseEnum<T>(string? value, out T result) where T : struct, Enum =>
        Enum.TryParse(value?.Trim(), ignoreCase: true, out result) && Enum.IsDefined(result);
}
