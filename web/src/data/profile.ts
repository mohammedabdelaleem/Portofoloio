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
  // The single LinkedIn URL used everywhere on the site. If you manage content through the
  // admin dashboard, the Profile page must hold this same value.
  linkedin: 'https://www.linkedin.com/in/mohammed-abd-el-aleem-b100992a3/',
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

/** Downloadable CV, served from /public/assets so it never depends on the API or a third-party host. */
export const CV_URL = '/assets/Mohammed-Abdelaleem-CV.pdf';
export const CV_FILENAME = 'Mohammed-Abdelaleem-CV.pdf';

/**
 * Optional contact details. They stay hidden until you fill them in, so nothing is ever invented.
 *   phone:        international format, e.g. '+20 103 063 2293'
 *   city:         e.g. 'Cairo, Egypt'
 *   availability: e.g. 'Open to junior full-stack opportunities'
 */
export const CONTACT_EXTRAS: { phone: string | null; city: string | null; availability: string | null } = {
  phone: '+20 103 063 2293',
  city: 'Cairo, Egypt',
  availability: 'Open to junior full-stack opportunities',
};

/** Locally hosted portrait (optimized WebP, 4:5). Replace the file to change the photo. */
export const PROFILE_PHOTO_URL = '/images/profile.webp';
