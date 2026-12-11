import type { PortfolioData } from '../types/portfolio';
import { FILTER_GROUPS } from './filters';
import { PROFILE, PROFILE_PHOTO_URL } from './profile';
import { projects } from './projects';
import { skillCategories } from './skills';

/**
 * Built-in content. It is shown instantly on first paint and stays in use when
 * no API is configured (VITE_API_URL) or the API cannot be reached.
 */
export const FALLBACK_PORTFOLIO: PortfolioData = {
  profile: {
    name: PROFILE.name,
    fullName: PROFILE.fullName,
    title: PROFILE.title,
    email: PROFILE.email,
    github: PROFILE.github,
    githubRepos: PROFILE.githubRepos,
    linkedin: PROFILE.linkedin,
    location: PROFILE.location,
    intro: PROFILE.intro,
    photoUrl: PROFILE_PHOTO_URL,
    heroRoles: [...PROFILE.roles],
    aboutParagraphs: [
      'I am a Computer Science graduate and Full-Stack Software Developer. My main focus is the backend: ASP.NET Core applications built on Entity Framework Core and SQL Server, with authentication, role-based access, online payments and real-time notifications.',
      'What draws me to software engineering is turning a real need into something people can actually use. I enjoy modeling data carefully, structuring code into clear layers, and using patterns like Repository and Unit of Work so projects stay easy to change.',
      'I like learning new technologies and I am currently deepening my frontend skills with React, TypeScript and Material UI. My goal is to write clean, maintainable code and to grow into building scalable applications.',
    ],
    facts: [
      { kind: 'Education', title: 'Education', text: `${PROFILE.education.degree}\n${PROFILE.education.school}, ${PROFILE.education.period}` },
      {
        kind: 'Work',
        title: 'Real-world delivery',
        text: 'During military service a leader assigned me a real organizational problem: organizing and managing daily commitments. I delivered an Arabic web application for daily planning, duty scheduling and printable output.',
      },
      { kind: 'Language', title: 'Languages', text: PROFILE.languages.map((l) => `${l.name} (${l.level})`).join(' · ') },
    ],
  },
  projects,
  skillCategories,
  filterGroups: FILTER_GROUPS,
  certificates: [],
};
