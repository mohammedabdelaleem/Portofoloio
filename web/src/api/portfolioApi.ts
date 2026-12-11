import { PROFILE, PROFILE_PHOTO_URL } from '../data/profile';
import type { FilterGroup } from '../data/filters';
import type { Project } from '../types/project';
import type { Certificate, PortfolioData, Profile } from '../types/portfolio';
import type { SkillCategory } from '../types/skill';

/** Base URL of the portfolio API, e.g. http://localhost:5080. Empty = use the built-in content only. */
export const API_URL: string = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/+$/, '');

export const apiEnabled = API_URL.length > 0;

/** Uploaded images come back as "/uploads/x.png"; make them absolute against the API. */
export function resolveAsset(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^(https?:)?\/\//i.test(path)) return path;
  return path.startsWith('/uploads/') && apiEnabled ? `${API_URL}${path}` : path;
}

interface ApiProject {
  id: number; title: string; description: string; category: string[]; technologies: string[];
  image: string | null; githubUrl: string | null; liveUrl: string | null;
  featured: boolean; placeholder: boolean; overview: string | null;
  features: string[]; architecture: string[]; screenshots: string[];
}
interface ApiPortfolio {
  profile: Omit<Profile, 'githubRepos' | 'photoUrl'> & { photoUrl?: string | null };
  certificates?: Certificate[];
  projects: ApiProject[];
  skillCategories: { id: number; title: string; description: string; icon: string; skills: string[] }[];
  filterGroups: { id: string; label: string; options: { label: string; aliases: string[] }[] }[];
}

export async function fetchPortfolio(signal?: AbortSignal): Promise<PortfolioData> {
  const response = await fetch(`${API_URL}/api/public/portfolio`, { signal, headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Portfolio request failed (${response.status})`);
  const data = (await response.json()) as ApiPortfolio;

  const projects: Project[] = data.projects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    category: p.category,
    technologies: p.technologies,
    image: resolveAsset(p.image),
    githubUrl: p.githubUrl,
    liveUrl: p.liveUrl,
    featured: p.featured,
    placeholder: p.placeholder,
    overview: p.overview ?? undefined,
    features: p.features,
    architecture: p.architecture,
    screenshots: p.screenshots.map((s) => resolveAsset(s) ?? s),
  }));

  const skillCategories: SkillCategory[] = data.skillCategories.map((s) => ({
    id: String(s.id),
    title: s.title,
    description: s.description,
    icon: (s.icon.toLowerCase() as SkillCategory['icon']),
    skills: s.skills,
  }));

  const filterGroups: FilterGroup[] = data.filterGroups.map((g) => ({
    id: g.id,
    label: g.label,
    options: g.options.map((o) => ({ label: o.label, aliases: o.aliases })),
  }));

  return {
    profile: {
      ...data.profile,
      // The hero shows the local portrait first and swaps to this admin-uploaded photo only once
      // it has fully loaded, so a sleeping API host never leaves an empty frame.
      // The LinkedIn URL is single-sourced from the frontend so the site uses one address.
      photoUrl: resolveAsset(data.profile.photoUrl) ?? PROFILE_PHOTO_URL,
      linkedin: PROFILE.linkedin,
      githubRepos: `${data.profile.github}?tab=repositories`,
    },
    certificates: (data.certificates ?? []).map((c) => ({ ...c, fileUrl: resolveAsset(c.fileUrl) })),
    projects,
    skillCategories,
    filterGroups,
  };
}

export async function sendContactMessage(values: { name: string; email: string; message: string }): Promise<void> {
  const response = await fetch(`${API_URL}/api/public/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(values),
  });
  if (!response.ok) throw new Error(`Contact request failed (${response.status})`);
}
