import type { FilterGroup } from '../data/filters';
import type { Project } from './project';
import type { SkillCategory } from './skill';

export type FactKind = 'Education' | 'Work' | 'Language' | 'Other';

export interface Fact {
  kind: FactKind;
  title: string;
  text: string;
}

export interface Profile {
  name: string;
  fullName: string | null;
  title: string;
  email: string;
  github: string;
  githubRepos: string;
  linkedin: string;
  location: string | null;
  intro: string;
  /** Large profile photo (absolute URL), or null until one is uploaded. */
  photoUrl: string | null;
  heroRoles: string[];
  aboutParagraphs: string[];
  facts: Fact[];
}

export interface Certificate {
  id: number;
  title: string;
  issuer: string;
  /** ISO date (yyyy-mm-dd) or null. */
  issuedOn: string | null;
  credentialUrl: string | null;
  fileUrl: string | null;
  fileType: 'pdf' | 'image' | null;
}

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  skillCategories: SkillCategory[];
  filterGroups: readonly FilterGroup[];
  certificates: Certificate[];
}
