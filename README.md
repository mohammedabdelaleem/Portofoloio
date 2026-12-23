<div align="center">

# Portfolio Platform

**A full-stack developer portfolio: a public React site, an admin dashboard, and an ASP.NET Core API that serves the content.**

[![.NET 9](https://img.shields.io/badge/.NET-9.0-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![EF Core](https://img.shields.io/badge/EF%20Core-9.0-512BD4?logo=dotnet&logoColor=white)](https://learn.microsoft.com/ef/core/)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-database-CC2927)](https://www.microsoft.com/sql-server)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![MUI](https://img.shields.io/badge/MUI-9-007FFF?logo=mui&logoColor=white)](https://mui.com/)

[**Live Demo**](https://mohammed-abdelaleem-portfolio.vercel.app/) · [**Repository**](https://github.com/mohammedabdelaleem/Portofoloio) · [**Getting Started**](#getting-started) · [**Architecture**](#architecture)

<a href="https://mohammed-abdelaleem-portfolio.vercel.app/">
  <img src="docs/readme/screenshots/homepage.png" alt="Portfolio homepage in dark mode" width="900">
</a>

</div>

## Overview

Portfolio Platform is my personal portfolio, built as a content-managed application instead of a static page. Projects, skills, certificates and profile text live in SQL Server, and I edit them from a dashboard without redeploying the site.

It has three applications in one repository:

| Application | Folder | Purpose |
| --- | --- | --- |
| **Public site** | [`web/`](web) | Single-page portfolio with project filtering, a contact form and dark/light themes |
| **Admin dashboard** | [`admin/`](admin) | Protected UI for managing content and reading contact messages |
| **REST API** | [`backend/`](backend) | Layered ASP.NET Core API with EF Core, SQL Server and JWT authentication |

**Live site:** <https://mohammed-abdelaleem-portfolio.vercel.app/>. Its content is edited separately from this repository, so it can differ from the seeded data in the screenshots below.

## Screenshots

### Public site

| Projects with technology filters | Project details |
| :---: | :---: |
| ![Projects section with filter chips](docs/readme/screenshots/projects.png) | ![Project details dialog](docs/readme/screenshots/project-details.png) |
| **Skills** | **About** |
| ![Skills grouped by category](docs/readme/screenshots/skills.png) | ![About section](docs/readme/screenshots/about.png) |

<details>
<summary><b>Light theme, contact form and mobile layout</b></summary>

<br>

**Light theme**

![Homepage in light mode](docs/readme/screenshots/homepage-light.png)

<table>
  <tr>
    <th>Contact form</th>
    <th>Mobile: home</th>
    <th>Mobile: projects</th>
  </tr>
  <tr>
    <td><img src="docs/readme/screenshots/contact.png" alt="Contact form with sample data" width="380"></td>
    <td><img src="docs/readme/screenshots/mobile-homepage.png" alt="Homepage on a mobile viewport" width="220"></td>
    <td><img src="docs/readme/screenshots/mobile-projects.png" alt="Projects section on a mobile viewport" width="220"></td>
  </tr>
</table>

</details>

### Admin dashboard

| Overview | Project list |
| :---: | :---: |
| ![Admin dashboard overview](docs/readme/screenshots/admin-dashboard.png) | ![Project management table](docs/readme/screenshots/admin-projects.png) |
| **Project editor** | **Contact messages** |
| ![Project editor form](docs/readme/screenshots/admin-project-editor.png) | ![Contact message inbox](docs/readme/screenshots/admin-messages.png) |

<sub>Captured from the application running locally with seeded content and a sample admin account.</sub>

## Features

**Public portfolio**
- Hero, projects, skills, about and contact sections, plus a certificates section that appears once a certificate is published
- Project filtering by technology or type, with live counts and an empty state
- Project details dialog with overview, features, architecture notes and links
- Downloadable CV
- Built-in fallback content, so the site still renders when the API is unreachable

**Content management (admin)**
- Create, edit, delete, publish, unpublish and reorder projects
- Manage technologies, categories, skill groups, certificates and profile text
- Control which technologies and categories appear as filters on the public site
- Upload images and PDF certificates
- Dashboard totals and an unread message count

**Contact**
- Form validated in the browser and again by the API
- Messages stored in the database, with read/unread and delete actions in the dashboard

**Authentication and security**
- JWT bearer authentication on every admin endpoint
- PBKDF2-SHA256 password hashing with a random salt
- Account lockout after repeated failed sign-ins, and per-IP rate limits on login and contact
- File type detected from the uploaded content, not from the file name

**User interface**
- Responsive layout for desktop and mobile
- Dark and light themes, remembered between visits
- Honors the visitor's reduced-motion setting

## Technology Stack

| Area | Technologies |
| --- | --- |
| **Backend** | C#, ASP.NET Core Web API (.NET 9), JWT Bearer 9.0.6, built-in OpenAPI 9.0.6, Scalar 2.5.3 |
| **Data** | SQL Server, Entity Framework Core 9.0.6, code-first migrations |
| **Frontend** | React 19.3, TypeScript 7.0, Vite 8.4, Material UI 9.6, Emotion |
| **Public site only** | Framer Motion 15 |
| **Admin only** | React Router 7 |
| **Architecture** | Layered solution, Repository and Unit of Work, Result pattern, dependency injection |
| **Hosting** | Public site on Vercel; Vercel SPA rewrites for the admin app; IIS Web Deploy profile for the API |

## Architecture

The backend is split into four projects. Application code depends on interfaces, and Infrastructure implements them.

```mermaid
flowchart TB
    subgraph Clients
        WEB["Public site<br/>React + TypeScript"]
        ADMIN["Admin dashboard<br/>React + TypeScript"]
    end

    subgraph Backend["ASP.NET Core backend"]
        API["Portfolio.Api<br/>Controllers, auth, rate limiting"]
        APP["Portfolio.Application<br/>Services, contracts, validation"]
        DOMAIN["Portfolio.Domain<br/>Entities and enums"]
        INFRA["Portfolio.Infrastructure<br/>EF Core, repositories, JWT, files"]
    end

    DB[("SQL Server")]
    FILES[("Uploaded files")]

    WEB -->|"JSON over HTTP"| API
    ADMIN -->|"JSON + Bearer token"| API
    API --> APP
    API -->|"registers services"| INFRA
    APP --> DOMAIN
    INFRA -->|"implements interfaces"| APP
    INFRA --> DB
    INFRA --> FILES
```

| Layer | Responsibility |
| --- | --- |
| **Domain** | Entities and enums, with no project or package references |
| **Application** | Use cases, DTOs, mapping, validation rules, and the repository and service interfaces |
| **Infrastructure** | `AppDbContext`, entity configurations, repositories, migrations, seeding, token creation, password hashing and file storage |
| **Api** | Controllers, middleware pipeline, authentication setup, CORS and error responses |

### Example: a contact message

```mermaid
sequenceDiagram
    actor Visitor
    participant Web as Public site
    participant API as PublicController
    participant Service as ContactService
    participant DB as SQL Server
    participant Admin as Admin dashboard

    Visitor->>Web: Submit the form
    Web->>Web: Validate fields
    Web->>API: POST /api/public/contact
    API->>Service: SubmitAsync
    Service->>Service: Validate again
    Service->>DB: Save message
    API-->>Web: 202 Accepted
    Admin->>API: GET /api/admin/messages (JWT)
    API-->>Admin: Message list
```

## Project Structure

```text
.
├── backend/
│   └── src/
│       ├── Portfolio.Api/             # Controllers, Program.cs, configuration
│       ├── Portfolio.Application/     # Services, contracts, mapping, validation
│       ├── Portfolio.Domain/          # Entities and enums
│       └── Portfolio.Infrastructure/  # EF Core, repositories, migrations, seed data
├── web/
│   └── src/
│       ├── api/                       # API client for the public site
│       ├── components/                # Page sections and shared UI
│       ├── data/                      # Content provider and built-in fallback content
│       ├── hooks/                     # Filtering, active section, typewriter
│       └── theme/                     # Dark and light palettes
├── admin/
│   └── src/
│       ├── api/                       # HTTP client and shared types
│       ├── components/                # Layout and form controls
│       └── pages/                     # One page per content area
└── docs/
```

## API Overview

| Area | Representative endpoints | Access |
| --- | --- | --- |
| Portfolio content | `GET /api/public/portfolio` | Public |
| Contact form | `POST /api/public/contact` | Public, rate limited |
| Authentication | `POST /api/auth/login` | Public, rate limited |
| Account | `GET /api/auth/me`, `POST /api/auth/change-password` | JWT |
| Projects | `GET`, `POST /api/admin/projects`<br>`GET`, `PUT`, `DELETE /api/admin/projects/{id}`<br>`PUT /api/admin/projects/{id}/publish`<br>`PUT /api/admin/projects/reorder` | JWT |
| Technologies, categories, skill groups, certificates | List, create, update and delete under `/api/admin/{resource}` | JWT |
| Profile | `GET`, `PUT /api/admin/profile` | JWT |
| Messages | `GET /api/admin/messages`, `PUT /api/admin/messages/{id}/read`, `DELETE /api/admin/messages/{id}` | JWT |
| Uploads | `POST /api/admin/uploads`, `POST /api/admin/uploads/document` | JWT |
| Health check | `GET /health` | Public |

Resource names are `technologies`, `categories`, `skill-categories` and `certificates`. Errors use the standard `ProblemDetails` format, with per-field messages for validation failures.

In development, interactive documentation is available at `/scalar/v1` and the OpenAPI document at `/openapi/v1.json`.

## Database Design

```mermaid
erDiagram
    Project ||--o{ ProjectContentItem : contains
    Project ||--o{ ProjectTechnology : uses
    Technology ||--o{ ProjectTechnology : "used by"
    Project }o--o{ Category : "belongs to"
    SkillCategory ||--o{ Skill : groups
    Profile ||--o{ ProfileFact : has

    Project {
        int Id PK
        string Title
        bool IsPublished
        int DisplayOrder
    }
    ProjectContentItem {
        int Id PK
        int ProjectId FK
        string Kind
        string Value
        int SortOrder
    }
    ProjectTechnology {
        int ProjectId PK, FK
        int TechnologyId PK, FK
        int SortOrder
    }
    Technology {
        int Id PK
        string Name UK
        string Group
        bool ShowInFilter
    }
    Category {
        int Id PK
        string Name UK
        bool ShowInFilter
    }
    SkillCategory {
        int Id PK
        string Title
        string Icon
    }
    Skill {
        int Id PK
        int SkillCategoryId FK
        string Name
    }
    Profile {
        int Id PK
        string Name
        string Title
    }
    ProfileFact {
        int Id PK
        int ProfileId FK
        string Kind
        string Title
    }
```

- `ProjectTechnology` is an explicit join entity because each project keeps its own technology order. Projects and categories use a plain many-to-many join table.
- `ProjectContentItem` stores features, architecture notes and screenshots in one table, separated by `Kind`.
- A technology or category that is still used by a project cannot be deleted; the API returns `409 Conflict`.
- `Certificate`, `ContactMessage` and `AdminUser` are standalone tables, so they are not shown above.

## Getting Started

### Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- [Node.js](https://nodejs.org/) 22.12 or later, with npm
- SQL Server. The examples use LocalDB, which is available on Windows.

### 1. Clone the repository

```bash
git clone https://github.com/mohammedabdelaleem/Portofoloio.git
cd Portofoloio
```

### 2. Configure the API

> [!IMPORTANT]
> Set your own connection string **before the first run**. On startup the API creates the database, applies the migrations and seeds starter content in whichever database it is configured to use.

```bash
cd backend

dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=(localdb)\MSSQLLocalDB;Database=PortfolioDev;Trusted_Connection=True;TrustServerCertificate=True" --project src/Portfolio.Api
dotnet user-secrets set "Jwt:Key" "<random string, at least 32 characters>" --project src/Portfolio.Api
dotnet user-secrets set "Admin:Email" "<your admin email>" --project src/Portfolio.Api
dotnet user-secrets set "Admin:Password" "<your admin password>" --project src/Portfolio.Api
```

The admin account is created only when the database has no admin yet.

### 3. Run the API

```bash
dotnet run --project src/Portfolio.Api
```

The API listens on <http://localhost:5080>. No separate migration command is needed. Use the project path shown here rather than `Portfolio.sln`, which currently references a project that is not in the repository.

### 4. Run the public site

In a new terminal, from the repository root:

```bash
cd web
npm ci
```

Create `web/.env` containing:

```env
VITE_API_URL=http://localhost:5080
```

```bash
npm run dev
```

Open <http://localhost:5173>. Without `VITE_API_URL` the site runs on its built-in content.

### 5. Run the admin dashboard

In another terminal, from the repository root:

```bash
cd admin
npm ci
```

Create `admin/.env` with the same `VITE_API_URL` value, then:

```bash
npm run dev
```

Open <http://localhost:5174> and sign in with the admin account from step 2.

### Production builds

Run `npm run build` in `web/` or `admin/`. It type-checks the code and writes the output to `dist/`.

## Configuration

### API

Use user secrets in development and environment variables in production, where `:` becomes `__` (for example `Jwt__Key`).

| Key | Required | Description |
| --- | :---: | --- |
| `ConnectionStrings:DefaultConnection` | Yes | SQL Server connection string |
| `Jwt:Key` | Yes | Token signing key, at least 32 characters |
| `Jwt:Issuer`, `Jwt:Audience` | Yes | Token issuer and audience; defaults are provided |
| `Jwt:ExpiryMinutes` | No | Token lifetime from 5 to 1440 minutes; defaults to 120 |
| `Admin:Email`, `Admin:Password` | First run | Credentials for the first admin account |
| `Seed:SampleContent` | No | Seeds starter content into an empty database; defaults to `true` |
| `Cors:AllowedOrigins` | Production | Origins allowed to call the API; local origins are preset for development |

### Frontends

| Variable | Used by | Description |
| --- | --- | --- |
| `VITE_API_URL` | `web`, `admin` | Base URL of the API |
| `VITE_SITE_URL` | `web` | Public URL used for canonical and social preview tags |

`VITE_*` values are embedded in the browser bundle, so never put secrets in them.

## Engineering Decisions

- **Result pattern for expected failures.** Services return a typed `Result`, and one extension method maps it to the right HTTP status. Exceptions are left for unexpected errors, which a global handler logs without exposing details.
- **One request for the public site.** A single endpoint returns the whole portfolio, so the page needs one round trip.
- **Fallback content first.** The public site renders built-in content immediately and replaces it when the API responds, so a slow or offline API never leaves a blank page.
- **Split queries for project details.** Loading technologies, categories and content items as separate queries avoids multiplying rows across joins.
- **Startup validation.** The API checks its JWT settings at startup, so a missing or short signing key stops it immediately.
- **Lazy loading.** Animation features and the project dialog load on demand to keep the first bundle smaller.

## Future Improvements

These are not implemented yet:

- [ ] Automated tests for the API and both frontends
- [ ] CI pipeline for builds and type checks
- [ ] Response caching for the public portfolio endpoint
- [ ] Cloud storage for uploads and cleanup of unused files
- [ ] Pagination for contact messages
- [ ] Email notification for new contact messages
- [ ] Refresh tokens and server-side session revocation

## Author

**Mohammed Abdelaleem**, Full-Stack Software Developer

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2)](https://www.linkedin.com/in/mohammedabdelaleem1/)
[![GitHub](https://img.shields.io/badge/GitHub-mohammedabdelaleem-181717?logo=github&logoColor=white)](https://github.com/mohammedabdelaleem)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-6E7BFF)](https://mohammed-abdelaleem-portfolio.vercel.app/)
