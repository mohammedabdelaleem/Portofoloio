export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  /** Name of the icon to render (mapped in SkillsSection). */
  icon: 'backend' | 'frontend' | 'database' | 'tools';
  skills: string[];
}
