export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface CuratedProject {
  id: string;
  repoName: string;
  name: string;
  subtitle: string;
  shortDescription: string;
  overview: string;
  problemStatement: string;
  technicalArchitecture: string;
  features: string[];
  stack: string[];
  liveUrl: string;
  secondaryLiveUrl?: {
    label: string;
    url: string;
  };
  repoUrl: string;
  thumbnail: string;
  screenshots: ProjectScreenshot[];
  // Optional fields merged dynamically from GitHub API without overwriting curated prose
  stars?: number;
  language?: string | null;
  updatedAt?: string;
  topics?: string[];
}

export const CURATED_PROJECTS: CuratedProject[] = [
  {
    id: 'dojo',
    repoName: 'dojo-interactive-learning-lab',
    name: 'DOJO',
    subtitle: 'The Interactive Learning Lab',
    shortDescription:
      'Interactive academic learning platform with subject-wise assignments, browser-based programming environments, and offline support.',
    overview:
      'DOJO brings structured martial-arts discipline to computer science coursework. It unifies subject-wise assignments, guided study tracks, and interactive browser-based coding exercises inside an installable, offline-capable web application.',
    problemStatement:
      'Students often juggle scattered PDFs, disconnected code sandboxes, and unreliable campus connectivity when practicing programming subjects. DOJO consolidates assignments and live practice into a single focused workspace.',
    technicalArchitecture:
      'Built as a modular React and TypeScript progressive web application powered by Vite, featuring client-side exercise runners, structured subject state, and service-worker asset caching for seamless offline study.',
    features: [
      'Subject-wise academic tracks and structured assignment modules',
      'Browser-based interactive programming environment for rapid practice',
      'Installable Progressive Web App with offline-ready study support',
      'Distraction-free dark editorial interface built for extended sessions',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'PWA'],
    liveUrl: 'https://dojo-interactive-learning-lab.vercel.app',
    repoUrl: 'https://github.com/somaroyy97-spec/dojo-interactive-learning-lab',
    thumbnail: '/images/hd/dojo-0.png',
    screenshots: [
      { src: '/images/hd/dojo-0.png', alt: 'DOJO home screen', caption: 'The learning lab home page' },
      { src: '/images/hd/dojo-1.png', alt: 'Subject laboratories', caption: 'Browse the subject labs' },
    ],
  },
  {
    id: 'kumite',
    repoName: 'kumite-scoreboard',
    name: 'KUMITE',
    subtitle: 'Karate Scoreboard',
    shortDescription:
      'Local-first karate scoreboard with operator console, spectator display, tournament brackets, match analytics, and CSV export.',
    overview:
      'Inspired directly by officiating and competing at karate tournaments, KUMITE is a local-first competition management and scoring suite built for real tatami rings where zero-latency control and reliable offline operation matter.',
    problemStatement:
      'District and club karate events frequently rely on manual flip-cards or fragile internet-dependent tools that stall mid-bout. Officials need instant Aka/Ao scoring, synchronized spectator views, and clean post-match exports without network risk.',
    technicalArchitecture:
      'Architected with React, TypeScript, and local-first browser synchronization so the ring operator console drives a dedicated full-screen `/display` spectator view in real time, alongside bracket state, bout timing, and CSV export.',
    features: [
      'Dedicated ring operator console with Aka / Ao scoring and penalty controls',
      'Synchronized full-screen Spectator Display route for arena projectors',
      'Tournament bracket management and match analytics tracking',
      'Local-first offline reliability with one-click CSV result export',
    ],
    stack: ['React', 'TypeScript', 'PWA'],
    liveUrl: 'https://kumite-scoreboard.vercel.app',
    secondaryLiveUrl: {
      label: 'Spectator Display',
      url: 'https://kumite-scoreboard.vercel.app/display',
    },
    repoUrl: 'https://github.com/somaroyy97-spec/kumite-scoreboard',
    thumbnail: '/images/hd/kumite-0.png',
    screenshots: [
      { src: '/images/hd/kumite-0.png', alt: 'KUMITE operator console', caption: 'Operator console with the match clock and scoring controls' },
      { src: '/images/hd/kumite-1.png', alt: 'KUMITE spectator display', caption: 'The second-screen view for spectators' },
    ],
  },
  {
    id: 'review-desk',
    repoName: 'review-desk',
    name: 'REVIEW DESK',
    subtitle: 'Course Ledger',
    shortDescription:
      'Academic submission and feedback portal featuring assignment timelines, revision history, and structured review workflows.',
    overview:
      'REVIEW DESK provides a transparent, chronological course ledger for academic assignments — connecting student submissions, instructor feedback, and revision milestones in one clear review workflow.',
    problemStatement:
      'Email threads and ad-hoc messaging channels make it hard to track which assignment revision was reviewed, what feedback was addressed, and which deadlines remain open.',
    technicalArchitecture:
      'Engineered with React and TypeScript using typed submission lifecycles, structured timeline views, and responsive layout primitives designed for both desktop reviewers and students on mobile devices.',
    features: [
      'Chronological assignment timelines and clear submission statuses',
      'Visible revision history preserving feedback context across iterations',
      'Structured review workflow designed for academic courses',
      'Fast, accessible responsive interface for desktop and mobile',
    ],
    stack: ['React', 'TypeScript', 'PWA'],
    liveUrl: 'https://review-desk-neon.vercel.app',
    repoUrl: 'https://github.com/somaroyy97-spec/review-desk',
    thumbnail: '/images/hd/review-0.png',
    screenshots: [
      { src: '/images/hd/review-0.png', alt: 'Review Desk landing page', caption: 'The course submission workspace' },
      { src: '/images/hd/review-1.png', alt: 'Review Desk reviewer workspace', caption: 'Feedback and revision history in the reviewer workspace' },
    ],
  },
];
