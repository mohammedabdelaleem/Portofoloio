# Mohammed Abdelaleem – Developer Portfolio

React + TypeScript + Material UI + Framer Motion, built with Vite.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into /dist
npm run preview
```

## Dark / light mode

Dark is the default. The toggle in the navbar switches themes and remembers the choice
(`localStorage`, key `portfolio-theme`); an inline script in `index.html` applies it before
the first paint so there is no flash. All colors live in **`src/theme/palettes.ts`** and are exposed as
CSS variables (`var(--bg)`, `var(--text)`, ...). To retune either theme, edit that one file.

## Add, edit or remove a project

Everything lives in **`src/data/projects.ts`**. Add an object to the array:

```ts
{
  id: 6,
  title: 'My New Project',
  description: 'Short text for the card.',
  category: ['Backend', 'MVC', 'Full-Stack'],        // project types
  technologies: ['C#', 'ASP.NET Core MVC', 'SQL Server'],
  image: '/images/projects/my-new-project.png',      // file in /public/images/projects, or null
  githubUrl: 'https://github.com/mohammedabdelaleem/my-repo',
  liveUrl: null,
  featured: true,
  overview: '…', features: ['…'], architecture: ['…'], screenshots: ['/images/projects/shot1.png'],
}
```

Filters are computed from `category` and `technologies`. The counts, highlighting and
empty state update automatically. To add a new filter chip, edit `src/data/filters.ts`.

## Things to fill in (marked `TODO` in the code)

| Where | What |
| --- | --- |
| `src/data/projects.ts` | `githubUrl` for Wegoo, Vollo, LapShop, CommitmentProg and Tickify |
| `src/data/projects.ts` | Tickify details (description, category, technologies, features) |
| `src/data/projects.ts` | Cover `image` / `screenshots` for each project (a gradient cover is used until then) |
| `src/data/profile.ts` | Verify the LinkedIn URL |
| `src/data/profile.ts` | Optional `CONTACT_FORM_ENDPOINT` (e.g. Formspree). Empty = form opens the visitor's email app |
| `index.html` | Canonical URL / `og:url` after deployment |

Until a repository URL is set, the GitHub button on a card links to your repositories page.

## Structure

```
src/
  data/        projects.ts, skills.ts, filters.ts, profile.ts
  types/       project.ts, skill.ts
  hooks/       useProjectFilter, useActiveSection, useTypewriter
  utils/       filtering.ts
  theme/       theme.ts
  components/  layout, hero, projects, skills, about, contact, common
```

## Dynamic content (API)
This site can load everything above from the ASP.NET Core API in `../backend`. Set `VITE_API_URL` (see `.env.example`).
Without it, or when the API is down, the built-in data in `src/data` is used. See the platform README one level up.
