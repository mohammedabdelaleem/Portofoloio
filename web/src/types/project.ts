/** Project "type" categories (the third filter group). */
export type ProjectCategory = string;

export interface Project {
  id: number;
  title: string;
  /** Short description shown on the card. */
  description: string;
  /** Project types, e.g. ["Backend", "MVC", "Full-Stack"]. */
  category: ProjectCategory[];
  /** Technologies used. Any string is allowed so new tech never needs a type change. */
  technologies: string[];
  /** Cover image path under /public, or null to use the generated cover. */
  image: string | null;
  /** Repository URL, or null while it is still missing (UI falls back to your GitHub profile). */
  githubUrl: string | null;
  liveUrl: string | null;
  featured?: boolean;
  /** Set to true for entries whose real details are still missing. */
  placeholder?: boolean;

  // ---- Details shown in the project modal (all optional) ----
  overview?: string;
  features?: string[];
  /** Architecture and implementation notes. */
  architecture?: string[];
  /** Screenshot image paths under /public. The section is hidden when empty. */
  screenshots?: string[];
}
