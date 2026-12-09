using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contracts;
using Portfolio.Application.Mapping;
using Portfolio.Domain.Entities;
using Portfolio.Domain.Enums;

namespace Portfolio.Application.Services;

public interface IProfileService
{
    Task<Result<ProfileDto>> GetAsync(CancellationToken ct = default);
    Task<Result<ProfileDto>> UpdateAsync(ProfileDto request, CancellationToken ct = default);
}

public sealed class ProfileService(IProfileRepository profiles, IUnitOfWork unitOfWork) : IProfileService
{
    public async Task<Result<ProfileDto>> GetAsync(CancellationToken ct = default)
    {
        var profile = await profiles.GetAsync(ct);
        return profile is null
            ? Error.NotFound("Profile.NotFound", "The profile has not been set up yet.")
            : Result.Success(profile.ToDto());
    }

    public async Task<Result<ProfileDto>> UpdateAsync(ProfileDto r, CancellationToken ct = default)
    {
        var errors = new FieldErrors();
        errors.Required("name", r.Name, 80);
        errors.Optional("fullName", r.FullName, 120);
        errors.Required("title", r.Title, 120);
        errors.Email("email", r.Email);
        errors.OptionalUrl("github", r.Github);
        errors.OptionalUrl("linkedin", r.Linkedin);
        errors.Optional("location", r.Location, 120);
        errors.Required("intro", r.Intro, 1000);
        errors.OptionalImage("photoUrl", r.PhotoUrl);
        errors.ListItems("heroRoles", r.HeroRoles, 10, 120);
        errors.ListItems("aboutParagraphs", r.AboutParagraphs, 8, 2000);

        var facts = r.Facts ?? [];
        if (facts.Count > 8) errors.Add("facts", "No more than 8 facts are allowed.");
        foreach (var fact in facts)
        {
            if (!Text.TryParseEnum<FactKind>(fact.Kind, out _))
                errors.Add("facts", $"Fact kind must be one of: {string.Join(", ", Enum.GetNames<FactKind>())}.");
            errors.Required("facts", fact.Title, 80);
            errors.Required("facts", fact.Text, 500);
        }

        if (errors.ToError() is { } error) return error;

        var profile = await profiles.GetAsync(ct);
        var isNew = profile is null;
        profile ??= new Profile();

        profile.Name = Text.Clean(r.Name);
        profile.FullName = Text.CleanOrNull(r.FullName);
        profile.Title = Text.Clean(r.Title);
        profile.Email = Text.Clean(r.Email);
        profile.Github = Text.Clean(r.Github);
        profile.Linkedin = Text.Clean(r.Linkedin);
        profile.Location = Text.CleanOrNull(r.Location);
        profile.Intro = Text.Clean(r.Intro);
        profile.PhotoUrl = Text.CleanOrNull(r.PhotoUrl);
        profile.HeroRoles = Text.CleanList(r.HeroRoles);
        profile.AboutParagraphs = Text.CleanList(r.AboutParagraphs);

        profile.Facts.Clear();
        var index = 0;
        foreach (var fact in facts)
        {
            Text.TryParseEnum<FactKind>(fact.Kind, out var kind);
            profile.Facts.Add(new ProfileFact
            {
                Kind = kind,
                Title = Text.Clean(fact.Title),
                Text = Text.Clean(fact.Text),
                SortOrder = index++,
            });
        }

        if (isNew) profiles.Add(profile);
        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success(profile.ToDto());
    }
}
