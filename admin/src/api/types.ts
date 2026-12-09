export type TechnologyGroup = 'Backend' | 'Frontend' | 'Database' | 'Tools' | 'Other';
export const TECH_GROUPS: TechnologyGroup[] = ['Backend', 'Frontend', 'Database', 'Tools', 'Other'];
export type SkillIcon = 'Backend' | 'Frontend' | 'Database' | 'Tools';
export const SKILL_ICONS: SkillIcon[] = ['Backend', 'Frontend', 'Database', 'Tools'];
export type FactKind = 'Education' | 'Work' | 'Language' | 'Other';
export const FACT_KINDS: FactKind[] = ['Education', 'Work', 'Language', 'Other'];

export interface Project {
  id: number; title: string; description: string; overview: string | null;
  categoryIds: number[]; technologyIds: number[];
  image: string | null; githubUrl: string | null; liveUrl: string | null;
  featured: boolean; isPublished: boolean; isPlaceholder: boolean; displayOrder: number;
  features: string[]; architecture: string[]; screenshots: string[]; updatedAtUtc: string;
}
export type ProjectInput = Omit<Project, 'id' | 'displayOrder' | 'updatedAtUtc'>;

export interface Technology {
  id: number; name: string; group: TechnologyGroup; showInFilter: boolean;
  aliases: string[]; sortOrder: number; projectCount: number;
}
export type TechnologyInput = Omit<Technology, 'id' | 'projectCount'>;

export interface Category { id: number; name: string; showInFilter: boolean; sortOrder: number; projectCount: number }
export type CategoryInput = Omit<Category, 'id' | 'projectCount'>;

export interface SkillCategory {
  id: number; title: string; description: string; icon: SkillIcon; sortOrder: number; skills: string[];
}
export type SkillCategoryInput = Omit<SkillCategory, 'id'>;

export interface Certificate {
  id: number; title: string; issuer: string; issuedOn: string | null; credentialUrl: string | null;
  fileUrl: string | null; fileType: 'pdf' | 'image' | null; isPublished: boolean; sortOrder: number;
}
export type CertificateInput = Omit<Certificate, 'id' | 'fileType'>;

export interface Fact { kind: FactKind; title: string; text: string }
export interface Profile {
  name: string; fullName: string | null; title: string; email: string; github: string; linkedin: string;
  location: string | null; intro: string; photoUrl: string | null; heroRoles: string[]; aboutParagraphs: string[]; facts: Fact[];
}

export interface Message { id: number; name: string; email: string; message: string; isRead: boolean; createdAtUtc: string }
export interface Dashboard {
  totalProjects: number; publishedProjects: number; technologies: number; categories: number; unreadMessages: number;
}
