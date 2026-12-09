import type { FilterGroup, FilterOption } from '../data/filters';
import { ALL_FILTER_ID } from '../data/filters';
import type { Project } from '../types/project';

export const normalize = (value: string): string => value.trim().toLowerCase();

/** Stable id for a filter chip, e.g. "backend:C#". */
export const filterId = (group: FilterGroup, option: FilterOption): string =>
  `${group.id}:${option.label}`;

/** Every tag a project can be matched on (categories + technologies). */
export function getProjectTags(project: Project): Set<string> {
  return new Set([...project.category, ...project.technologies].map(normalize));
}

export function matchesOption(project: Project, option: FilterOption): boolean {
  const tags = getProjectTags(project);
  return [option.label, ...(option.aliases ?? [])].some((name) => tags.has(normalize(name)));
}

/** Lookup table from chip id to its option. */
export function buildFilterIndex(groups: readonly FilterGroup[]): Map<string, FilterOption> {
  const index = new Map<string, FilterOption>();
  groups.forEach((group) =>
    group.options.forEach((option) => index.set(filterId(group, option), option)),
  );
  return index;
}

export function filterProjects(
  projects: readonly Project[],
  option: FilterOption | undefined,
): Project[] {
  return option ? projects.filter((p) => matchesOption(p, option)) : [...projects];
}

/** Number of matching projects for every chip id (plus the "all" chip). */
export function countByFilter(
  projects: readonly Project[],
  groups: readonly FilterGroup[],
): Record<string, number> {
  const counts: Record<string, number> = { [ALL_FILTER_ID]: projects.length };
  groups.forEach((group) =>
    group.options.forEach((option) => {
      counts[filterId(group, option)] = projects.filter((p) => matchesOption(p, option)).length;
    }),
  );
  return counts;
}
