/**
 * Filter configuration. To add a filter, add an option here. It will match any
 * project whose `category` or `technologies` contains the option's label or one
 * of its aliases (case-insensitive). No UI code changes needed.
 */
export interface FilterOption {
  /** Text shown on the chip, and the primary tag to match. */
  label: string;
  /** Other spellings of the same tag (matched case-insensitively). */
  aliases?: readonly string[];
}

export interface FilterGroup {
  id: string;
  label: string;
  options: readonly FilterOption[];
}

export const ALL_FILTER_ID = 'all';

export const FILTER_GROUPS: readonly FilterGroup[] = [
  {
    id: 'backend',
    label: 'Backend',
    options: [
      { label: 'ASP.NET Core MVC' },
      { label: 'ASP.NET Core Web API', aliases: ['Web API'] },
      { label: 'C#' },
      { label: 'SQL Server', aliases: ['MSSQL'] },
      { label: 'Entity Framework Core', aliases: ['EF Core'] },
      { label: 'SignalR' },
    ],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    options: [
      { label: 'React.js', aliases: ['React'] },
      { label: 'TypeScript' },
      { label: 'JavaScript', aliases: ['JS'] },
      { label: 'HTML & CSS', aliases: ['HTML', 'CSS', 'HTML5', 'CSS3'] },
      { label: 'Material UI', aliases: ['MUI'] },
      { label: 'Bootstrap' },
    ],
  },
  {
    id: 'type',
    label: 'Project Type',
    options: [
      { label: 'Full-Stack' },
      { label: 'Backend' },
      { label: 'Frontend' },
      { label: 'API', aliases: ['REST API'] },
      { label: 'MVC' },
    ],
  },
];

/**
 * Hide filter chips that currently match zero projects. Counts are computed from the
 * live project data, so a chip reappears automatically once a project uses that tag.
 */
export const HIDE_EMPTY_FILTERS = true;
