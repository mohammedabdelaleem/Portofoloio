# Project Feature Audit (internal)

Audited 2026-12-23 at commit `74f72ac`. This is an internal document. **It contains security findings (section 9), so do not commit it to the public repository until those are resolved, or remove that section first.**

Status key: **Verified** = exercised in a running copy. **Code only** = read in source, not exercised.

## 1. Project overview

One repository with three applications: a public portfolio (`web/`), an admin dashboard (`admin/`) and an ASP.NET Core API (`backend/`) backed by SQL Server.

## 2. Architecture overview

| Project | References | Contents |
| --- | --- | --- |
| `Portfolio.Domain` | none | Entities on `BaseEntity`, enums |
| `Portfolio.Application` | Domain | Services, DTO records, hand-written mappers, `FieldErrors` validation, `Result`/`Error`, interfaces |
| `Portfolio.Infrastructure` | Application | `AppDbContext` (also the `IUnitOfWork`), configurations, 8 repositories, migrations, seeding, JWT, PBKDF2, local file storage |
| `Portfolio.Api` | Application, Infrastructure | Controllers, pipeline, global exception handler, Result-to-HTTP mapping |

- Pipeline order: forwarded headers, exception handler, status code pages, OpenAPI/Scalar (development) or HSTS and HTTPS redirection (otherwise), static files, CORS, rate limiter, authentication, authorization, endpoints.
- Validation is a custom `FieldErrors` helper. There is no FluentValidation or AutoMapper/Mapster.
- Logging is the built-in `ILogger`. There is no Serilog. There is no caching.
- API documentation is OpenAPI with Scalar. **There is no Swagger UI.**

## 3. Backend feature inventory

| Feature | Endpoints | Status |
| --- | --- | --- |
| Public payload | `GET /api/public/portfolio` | Verified |
| Contact submission, 5 per 10 min per IP | `POST /api/public/contact` | Verified: 202, 400, 429 |
| Login, 10 per min per IP | `POST /api/auth/login` | Verified: 200, 401, 429 |
| Lockout, 5 failures for 15 min | same | Verified that the correct password is refused after 5 failures. The 15 min duration is code only |
| Current user, change password | `GET /api/auth/me`, `POST /api/auth/change-password` | Verified |
| Project CRUD, publish, reorder | `/api/admin/projects...` | Verified, including unpublished projects being hidden publicly |
| Technology and category CRUD | `/api/admin/technologies`, `/api/admin/categories` | Verified, including 409 when in use |
| Skill group CRUD | `/api/admin/skill-categories` | Verified |
| Certificate CRUD | `/api/admin/certificates` | Verified |
| Profile read and update | `/api/admin/profile` | Verified |
| Messages list, read/unread, delete | `/api/admin/messages` | Verified |
| Image upload (5 MB), document upload (10 MB) | `/api/admin/uploads`, `/api/admin/uploads/document` | Verified, including content sniffing and size limits |
| Dashboard totals | `/api/admin/dashboard` | Verified |
| Health | `/health` | Verified. Liveness only: it does not check the database |

Admin endpoints use `[Authorize]`. There is one type of user and no roles. Anonymous requests to all 33 protected operations returned 401.

## 4. Frontend feature inventory

### Public site (`web/`)

| Feature | Implementation | Status |
| --- | --- | --- |
| Section layout with active navigation | `App.tsx`, `useActiveSection` (no router) | Verified |
| Content provider with fallback | `PortfolioProvider`, `data/fallback.ts` | Verified with the API reachable and blocked |
| Project filters, counts | `useProjectFilter`, `utils/filtering.ts` | Verified |
| Filter empty state | `EmptyState.tsx` | Code only. Rarely reachable, because empty filter chips are hidden |
| Project details dialog | `ProjectModal.tsx` (lazy loaded) | Verified |
| Certificates section | `CertificatesSection.tsx`, hidden when empty | Verified: appears with a published certificate, absent without one |
| Contact form validation | `ContactForm.tsx` | Verified |
| Dark/light theme, persisted | `ColorModeProvider` | Verified |
| Mobile layout | MUI breakpoints | Verified at 390 px, with no horizontal overflow |
| CV download | static file in `public/assets` | Verified that the file is served as a PDF |

### Admin dashboard (`admin/`)

| Feature | Implementation | Status |
| --- | --- | --- |
| Route guard and login | `main.tsx`, `auth.tsx` | Verified: redirects to `/login` |
| Token handling | `sessionStorage`; a 401 signs the user out | Verified with an invalid token |
| All content pages | `pages/*` | Verified that every page loads |
| Publish toggle from the UI | `ProjectsPage.tsx` | Verified against the public payload |
| Project create and delete through the UI | `ProjectEditorPage.tsx`, `ProjectsPage.tsx` | Verified |
| Other create/edit/delete forms | `pages/*` | Code only; the endpoints behind them are verified |
| API validation errors shown in forms | `components/common.tsx` | Verified in the project editor |
| Loading and empty states | `components/common.tsx` | Code only |

State is React context and local hooks. There is no Redux, React Query or form library.

## 5. API integration

- Both apps use `fetch` with the base URL from `VITE_API_URL`.
- **Content:** `PortfolioProvider` -> `GET /api/public/portfolio` -> `PortfolioQueryService` -> repositories -> SQL Server.
- **Contact:** `ContactForm` -> `POST /api/public/contact` -> `ContactService` -> `ContactMessages` -> admin Messages page.
- **Login:** `LoginPage` -> `POST /api/auth/login` -> `AuthService` -> JWT -> `Authorization` header.
- Until the content request succeeds, the contact form opens the visitor's email app instead of calling the API. If the API host is slow to wake up, early messages will not reach the admin inbox.

## 6. Database overview

Tables: `Projects`, `ProjectContentItems`, `ProjectTechnologies`, `Technologies`, `Categories`, `ProjectCategories`, `SkillCategories`, `Skills`, `Certificates`, `Profiles`, `ProfileFacts`, `AdminUsers`, `ContactMessages`.

- Two migrations: `Initial` and `NullableUpdatedAtBaseEntity`. They are applied automatically at startup.
- Technology and category names and the admin email are unique.
- Project content, skills and profile facts cascade on delete. Deleting a used technology is restricted.
- String lists (hero roles, about paragraphs, aliases) are stored as JSON columns.

## 7. Technologies and verified versions

| Technology | Version | Source |
| --- | --- | --- |
| .NET / ASP.NET Core | net9.0 | `.csproj` |
| EF Core SqlServer, JwtBearer, OpenAPI | 9.0.6 | `.csproj` |
| Scalar.AspNetCore | 2.5.3 | `.csproj` |
| React | 19.3.1 | lock files |
| MUI | 9.6.0 | lock files |
| TypeScript | 7.0.2 | lock files |
| Vite | 8.4.1 | lock files |
| Framer Motion (web) | 15.0.1 | lock file |
| React Router (admin) | 7.18.7 | lock file |

## 8. Missing or incomplete

- `Portfolio.sln` references `tests/Portfolio.Application.Checks`, which is not in the repository, so building the solution from a clean clone fails. The API project builds.
- No automated tests, CI workflow or license file.
- `dotnet-tools.json` pins `dotnet-ef` 11.0.1 while the project uses EF Core 9.0.6.
- `admin/.env.example` points `VITE_API_URL` at the public website, not an API. That address returns 404 for `/api/public/portfolio`.
- `web/README.md` mentions a `.env.example` that does not exist in `web/`, and its project instructions predate the API.
- `DEFAULT_SITE_URL` in `web/vite.config.ts` is a Netlify address. The live site uses it as its canonical URL, and it could not be reached during this audit.
- The site and seed data use a different LinkedIn URL from the one supplied for the README. Confirm which is current.
- Uploaded files are not deleted when they are replaced or their record is removed.
- The admin app has no favicon, which causes a harmless 404.
- `backend/src/Portfolio.Api/dotnet-tools.json` is outside `.config/`, the usual manifest location.

## 9. Security findings

No values are recorded here.

| Severity | Finding | Recommended action |
| --- | --- | --- |
| **Critical** | The tracked `appsettings.json` holds a connection string for a remote database, including its user name and password. It is in the pushed history of a public repository. | Change the database password now, then move the value to host environment variables. Removing it from the file alone is not enough, because history keeps it. Check the database for unexpected access. |
| **High** | Because the API migrates and seeds on startup, anyone running a clone without overriding that string would act on the remote database. | Replace the tracked value with a local or empty default. |
| **High** | `appsettings.Development.json` contains a JWT key and first-admin credentials. | Make sure production uses neither. If it ever did, change them. |
| Medium | A Web Deploy publish profile with host and user details is tracked. No password field was seen. | Untrack it and ignore `*.pubxml`. |
| Low | JWTs remain valid until they expire, including after a password change. | Consider a token version or shorter lifetime. |

## 10. Do not advertise as implemented

Swagger UI, ASP.NET Core Identity, roles or permissions, refresh tokens, multi-user accounts, password reset by email, email notifications, caching, Redis, SignalR, Docker, cloud storage, automated tests and CI/CD.

Several of these appear in the site's **content**, because they describe other projects. They are not part of this codebase.
