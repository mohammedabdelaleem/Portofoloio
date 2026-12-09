import { useCallback, useMemo, useState } from 'react';
import { ALL_FILTER_ID } from '../data/filters';
import type { FilterGroup, FilterOption } from '../data/filters';
import type { Project } from '../types/project';
import { buildFilterIndex, countByFilter, filterProjects } from '../utils/filtering';

/** Reusable, data-driven project filtering. */
export function useProjectFilter(projects: readonly Project[], groups: readonly FilterGroup[]) {
  const [selectedId, setSelectedId] = useState<string>(ALL_FILTER_ID);

  const index = useMemo(() => buildFilterIndex(groups), [groups]);
  const counts = useMemo(() => countByFilter(projects, groups), [projects, groups]);

  const selectedOption: FilterOption | undefined = index.get(selectedId);

  const filtered = useMemo(
    () => filterProjects(projects, selectedOption),
    [projects, selectedOption],
  );

  const select = useCallback((id: string) => setSelectedId(id), []);
  const reset = useCallback(() => setSelectedId(ALL_FILTER_ID), []);

  return { selectedId, selectedOption, filtered, counts, total: projects.length, select, reset };
}
