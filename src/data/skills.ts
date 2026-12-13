export type SkillCategoryId =
  | 'languages'
  | 'frontend'
  | 'tools'
  | 'databases'
  | 'application';

export type SkillIconKey =
  | 'typescript'
  | 'javascript'
  | 'html'
  | 'css'
  | 'react'
  | 'tailwind'
  | 'vite'
  | 'git'
  | 'github'
  | 'figma'
  | 'vercel'
  | 'database'
  | 'pwa'
  | 'ai'
  | 'responsive'
  | 'nodejs';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategoryId;
  icon: SkillIconKey;
}

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  { id: 'languages', label: 'Programming Languages' },
  { id: 'frontend', label: 'Frontend Development' },
  { id: 'tools', label: 'Developer Tools' },
  { id: 'databases', label: 'Databases' },
  { id: 'application', label: 'Application Development' },
];

/**
 * Verified technical skills — no arbitrary proficiency percentages or unverified claims.
 */
export const TECHNICAL_SKILLS: SkillItem[] = [
  // Programming Languages
  { id: 'typescript', name: 'TypeScript', category: 'languages', icon: 'typescript' },
  { id: 'javascript', name: 'JavaScript', category: 'languages', icon: 'javascript' },
  { id: 'html', name: 'HTML5', category: 'languages', icon: 'html' },
  { id: 'css', name: 'CSS3', category: 'languages', icon: 'css' },

  // Frontend Development
  { id: 'react', name: 'React', category: 'frontend', icon: 'react' },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'frontend', icon: 'tailwind' },
  { id: 'vite', name: 'Vite', category: 'frontend', icon: 'vite' },

  // Developer Tools
  { id: 'git', name: 'Git', category: 'tools', icon: 'git' },
  { id: 'github', name: 'GitHub', category: 'tools', icon: 'github' },
  { id: 'figma', name: 'Figma', category: 'tools', icon: 'figma' },
  { id: 'vercel', name: 'Vercel', category: 'tools', icon: 'vercel' },

  // Databases
  { id: 'databases', name: 'Databases & SQL', category: 'databases', icon: 'database' },

  // Application Development
  { id: 'pwa', name: 'Progressive Web Apps', category: 'application', icon: 'pwa' },
  { id: 'ai-automation', name: 'AI Automation', category: 'application', icon: 'ai' },
  { id: 'nodejs', name: 'Node.js', category: 'application', icon: 'nodejs' },
  { id: 'responsive-apps', name: 'Local-First Web Apps', category: 'application', icon: 'responsive' },
];
