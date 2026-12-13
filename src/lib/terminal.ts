import { CURATED_PROJECTS } from '../data/projects';
import { SITE_PROFILE } from '../data/profile';
import { SOCIAL_LINKS } from '../data/social';
import { TECHNICAL_SKILLS, SKILL_CATEGORIES } from '../data/skills';
import { EDUCATION_RECORDS } from '../data/education';
import { KARATE_DATA } from '../data/karate';
import type { SectionId } from './navigation';

export type TerminalLineTone = 'default' | 'accent' | 'muted' | 'success' | 'error';

export interface TerminalLine {
  text: string;
  tone?: TerminalLineTone;
}

export type TerminalAction =
  | { type: 'none' }
  | { type: 'clear' }
  | { type: 'close' }
  | { type: 'navigate'; section: SectionId }
  | { type: 'openProject'; projectId: string }
  | { type: 'toggleAudio'; enable?: boolean }
  | { type: 'toggleMotion' };

export interface TerminalExecutionResult {
  lines: TerminalLine[];
  action: TerminalAction;
  isError?: boolean;
}

export const TERMINAL_COMMANDS = [
  'help',
  'whoami',
  'about',
  'story',
  'projects',
  'education',
  'karate',
  'skills',
  'resume',
  'cv',
  'contact',
  'goto',
  'open',
  'audio',
  'motion',
  'clear',
  'exit',
] as const;

const SECTION_ALIASES: Record<string, SectionId> = {
  home: 'home',
  top: 'home',
  hero: 'home',
  about: 'about',
  story: 'story',
  projects: 'projects',
  work: 'projects',
  education: 'education',
  edu: 'education',
  karate: 'karate',
  dojo: 'projects',
  resume: 'resume',
  cv: 'resume',
  skills: 'skills',
  tech: 'skills',
  contact: 'contact',
};

export function autocompleteCommand(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return 'help';

  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) {
    const match = TERMINAL_COMMANDS.find((cmd) => cmd.startsWith(parts[0]));
    return match ?? input;
  }

  if (parts[0] === 'open') {
    const query = parts[1] ?? '';
    const project = CURATED_PROJECTS.find(
      (p) => p.id.startsWith(query) || p.name.toLowerCase().startsWith(query),
    );
    return project ? `open ${project.id}` : input;
  }

  if (parts[0] === 'goto') {
    const query = parts[1] ?? '';
    const match = Object.keys(SECTION_ALIASES).find((k) => k.startsWith(query));
    return match ? `goto ${match}` : input;
  }

  return input;
}

export function executeTerminalCommand(rawInput: string): TerminalExecutionResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { lines: [], action: { type: 'none' } };
  }

  const [rawCmd, ...args] = trimmed.split(/\s+/);
  const cmd = rawCmd.toLowerCase();
  const arg = args.join(' ').toLowerCase();

  switch (cmd) {
    case 'help':
    case '?':
      return {
        action: { type: 'none' },
        lines: [
          { text: 'AVAILABLE COMMANDS', tone: 'accent' },
          { text: '  about       — Summary & identity highlights (navigates to About)' },
          { text: '  story       — From the Dojo to the Dev Lab (navigates to Story)' },
          { text: '  projects    — List flagship projects & jump to Projects' },
          { text: '  open <id>   — Open case study (dojo | kumite | review-desk)' },
          { text: '  education   — Academic profile at Brainware University' },
          { text: '  karate      — Achievements & officiating credentials' },
          { text: '  skills      — Categorized technical stack & jump to Skills' },
          { text: '  resume / cv — Curriculum vitae summary & jump to Resume' },
          { text: '  contact     — Verified profiles & jump to Contact' },
          { text: '  goto <sec>  — Jump directly to any section (e.g. goto home)' },
          { text: '  audio [on|off] — Toggle cinematic Web Audio soundscape' },
          { text: '  motion      — Toggle atmospheric fog & petal motion' },
          { text: '  clear       — Clear terminal history' },
          { text: '  exit        — Close developer terminal' },
        ],
      };

    case 'whoami':
      return {
        action: { type: 'none' },
        lines: [
          { text: `${SITE_PROFILE.brand} — ${SITE_PROFILE.philosophy}`, tone: 'accent' },
          { text: SITE_PROFILE.identityLine, tone: 'muted' },
          { text: SITE_PROFILE.aboutIntro },
        ],
      };

    case 'home':
    case 'hero':
      return {
        action: { type: 'navigate', section: 'home' },
        lines: [
          { text: 'Navigating to Hero (BUILT WITH DISCIPLINE.)...', tone: 'success' },
        ],
      };

    case 'about':
      return {
        action: { type: 'navigate', section: 'about' },
        lines: [
          { text: '01 / ABOUT — SOMA ROY', tone: 'accent' },
          { text: SITE_PROFILE.aboutIntro },
          ...SITE_PROFILE.aboutHighlights.map((h) => ({
            text: `  · ${h.title} — ${h.subtitle}`,
            tone: 'muted' as const,
          })),
          { text: 'Navigated viewport to #about.', tone: 'success' },
        ],
      };

    case 'story':
      return {
        action: { type: 'navigate', section: 'story' },
        lines: [
          { text: `02 / MY STORY — ${SITE_PROFILE.storyHeading}`, tone: 'accent' },
          ...SITE_PROFILE.storyChapters.map((c) => ({
            text: `  ${c.number} — ${c.title}: ${c.summary}`,
          })),
          { text: 'Navigated viewport to #story.', tone: 'success' },
        ],
      };

    case 'projects':
    case 'work':
      return {
        action: { type: 'navigate', section: 'projects' },
        lines: [
          { text: '03 / CURATED PROJECTS', tone: 'accent' },
          ...CURATED_PROJECTS.map((p, i) => ({
            text: `  0${i + 1}. ${p.name} (${p.subtitle}) — ${p.liveUrl}`,
          })),
          {
            text: 'Tip: run "open dojo", "open kumite", or "open review-desk" to inspect a case study.',
            tone: 'muted',
          },
          { text: 'Navigated viewport to #projects.', tone: 'success' },
        ],
      };

    case 'open': {
      if (!arg) {
        return {
          isError: true,
          action: { type: 'none' },
          lines: [
            {
              text: 'Usage: open <project> — available: dojo, kumite, review-desk',
              tone: 'error',
            },
          ],
        };
      }
      const normalized = arg.replace(/\s+/g, '-');
      const match = CURATED_PROJECTS.find(
        (p) =>
          p.id === normalized ||
          p.name.toLowerCase() === arg ||
          p.repoName.toLowerCase() === normalized,
      );
      if (!match) {
        return {
          isError: true,
          action: { type: 'none' },
          lines: [
            {
              text: `Project "${arg}" not found. Try: dojo, kumite, or review-desk.`,
              tone: 'error',
            },
          ],
        };
      }
      return {
        action: { type: 'openProject', projectId: match.id },
        lines: [
          { text: `Opening ${match.name} — ${match.subtitle} case study...`, tone: 'success' },
        ],
      };
    }

    case 'education':
    case 'edu':
      return {
        action: { type: 'navigate', section: 'education' },
        lines: [
          { text: '04 / EDUCATION', tone: 'accent' },
          ...EDUCATION_RECORDS.map((ed) => ({
            text: `  ${ed.degree} — ${ed.institution} (${ed.timeframe}, ${ed.status})`,
          })),
          { text: 'Navigated viewport to #education.', tone: 'success' },
        ],
      };

    case 'karate':
      return {
        action: { type: 'navigate', section: 'karate' },
        lines: [
          { text: '05 / KARATE JOURNEY', tone: 'accent' },
          ...KARATE_DATA.achievements.map((a) => ({
            text: `  · ${a.title} — ${a.subtitle}`,
          })),
          { text: 'Navigated viewport to #karate.', tone: 'success' },
        ],
      };

    case 'resume':
    case 'cv':
      return {
        action: { type: 'navigate', section: 'resume' },
        lines: [
          { text: '06 / RESUME & CV', tone: 'accent' },
          { text: '  Asset path: /resume/soma-roy-cv.pdf', tone: 'muted' },
          { text: 'Navigated viewport to #resume.', tone: 'success' },
        ],
      };

    case 'skills':
    case 'tech':
      return {
        action: { type: 'navigate', section: 'skills' },
        lines: [
          { text: '07 / TECHNICAL SKILLS', tone: 'accent' },
          ...SKILL_CATEGORIES.map((cat) => {
            const names = TECHNICAL_SKILLS.filter((s) => s.category === cat.id)
              .map((s) => s.name)
              .join(', ');
            return { text: `  ${cat.label}: ${names}` };
          }),
          { text: 'Navigated viewport to #skills.', tone: 'success' },
        ],
      };

    case 'contact':
      return {
        action: { type: 'navigate', section: 'contact' },
        lines: [
          { text: `08 / CONTACT — ${SITE_PROFILE.contactHeading}`, tone: 'accent' },
          ...(SOCIAL_LINKS.email.address
            ? [{ text: `  Email:    ${SOCIAL_LINKS.email.address}` }]
            : []),
          { text: `  LinkedIn: ${SOCIAL_LINKS.linkedin.url}` },
          { text: `  GitHub:   ${SOCIAL_LINKS.github.url}` },
          ...(SOCIAL_LINKS.linktree.url
            ? [{ text: `  Linktree: ${SOCIAL_LINKS.linktree.url}` }]
            : []),
          { text: 'Navigated viewport to #contact.', tone: 'success' },
        ],
      };

    case 'goto': {
      const target = SECTION_ALIASES[arg];
      if (!target) {
        return {
          isError: true,
          action: { type: 'none' },
          lines: [
            {
              text: `Unknown section "${arg || '(empty)'}". Try: home, about, story, projects, education, karate, resume, skills, contact.`,
              tone: 'error',
            },
          ],
        };
      }
      return {
        action: { type: 'navigate', section: target },
        lines: [{ text: `Jumping to #${target}...`, tone: 'success' }],
      };
    }

    case 'audio':
    case 'sound': {
      if (arg === 'on' || arg === 'enable') {
        return {
          action: { type: 'toggleAudio', enable: true },
          lines: [{ text: 'Cinematic audio soundscape enabled.', tone: 'success' }],
        };
      }
      if (arg === 'off' || arg === 'mute' || arg === 'disable') {
        return {
          action: { type: 'toggleAudio', enable: false },
          lines: [{ text: 'Audio muted.', tone: 'muted' }],
        };
      }
      return {
        action: { type: 'toggleAudio' },
        lines: [{ text: 'Toggled cinematic audio state.', tone: 'success' }],
      };
    }

    case 'motion':
      return {
        action: { type: 'toggleMotion' },
        lines: [{ text: 'Toggled atmospheric motion preference.', tone: 'success' }],
      };

    case 'clear':
    case 'cls':
      return { lines: [], action: { type: 'clear' } };

    case 'exit':
    case 'quit':
    case 'close':
      return { lines: [], action: { type: 'close' } };

    default:
      return {
        isError: true,
        action: { type: 'none' },
        lines: [
          {
            text: `Command not found: "${cmd}". Type "help" to list available commands.`,
            tone: 'error',
          },
        ],
      };
  }
}
