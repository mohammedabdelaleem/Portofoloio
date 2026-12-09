/**
 * Personal details used across the site.
 * Everything here comes from your CV / GitHub profile. Edit freely.
 */
export const PROFILE = {
  name: 'Mohammed Abdelaleem',
  fullName: 'Mohammed Abdelaleem Mostafa',
  title: 'Full-Stack Software Developer',
  email: 'mohammedabdelaleem20@gmail.com',
  github: 'https://github.com/mohammedabdelaleem',
  githubRepos: 'https://github.com/mohammedabdelaleem?tab=repositories',
  // TODO: verify this URL. Your CV says "mohammed-abd-el-aleem", but your GitHub
  // page links to two different LinkedIn addresses.
  linkedin: 'https://www.linkedin.com/in/mohammed-abd-el-aleem',
  location: 'Egypt',
  intro:
    'I build secure, maintainable web applications with ASP.NET Core, Entity Framework Core and SQL Server, and I am growing my frontend craft with React, TypeScript and Material UI.',
  roles: [
    'ASP.NET Core applications',
    'Entity Framework Core & SQL Server',
    'Real-time features with SignalR',
    'React, TypeScript & Material UI',
    'Clean, maintainable code',
  ],
  education: {
    degree: 'B.Sc. in Computer Science and Information',
    school: 'Zagazig University',
    period: '2021 – 2025',
  },
  languages: [
    { name: 'Arabic', level: 'Native' },
    { name: 'English', level: 'Very good' },
  ],
} as const;

/**
 * Optional: a form endpoint (for example from Formspree) that accepts a JSON POST.
 * Leave empty to open the visitor's email app with the message pre-filled instead.
 */
export const CONTACT_FORM_ENDPOINT = '';
