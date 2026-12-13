export interface IdentityHighlight {
  id: string;
  title: string;
  subtitle: string;
  icon: 'education' | 'code' | 'belt' | 'medal' | 'trophy' | 'judge';
}

export interface StoryChapter {
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export const SITE_PROFILE = {
  brand: 'SOMA ROY',
  headlineLines: ['BUILT', 'WITH', 'DISCIPLINE.'] as const,
  mobileHeadlineLines: ['DISCIPLINE', 'MEETS', 'CODE.'] as const,
  philosophy: 'Discipline Meets Code',
  signature: 'LEARN · BUILD · EVOLVE',
  identityLine: 'DEVELOPER · ATHLETE · STUDENT',
  mobileIdentityLine: 'STUDENT / DEVELOPER / ATHLETE',
  heroKicker: 'PERSONAL PORTFOLIO',
  heroSubtitle:
    'A BCA student, Karate Athlete, and Developer — turning discipline into code, and challenges into creation.',
  heroCta: 'EXPLORE MY WORK',
  mobileHeroCta: 'Explore My Journey',
  heroHighlights: [
    { label: 'INTERNATIONAL', detail: 'MEDALIST', icon: 'medal' as const },
    { label: 'SOFTWARE', detail: 'DEVELOPER', icon: 'code' as const },
    { label: 'BCA STUDENT', detail: 'BRAINWARE UNIVERSITY', icon: 'education' as const },
  ],
  aboutIntro:
    "I'm Soma Roy, a BCA student at Brainware University, a software developer focused on practical software development and AI automation, and a competitive karate athlete with a championship and officiating background.",
  aboutHighlights: [
    {
      id: 'bca-student',
      title: 'BCA Student',
      subtitle: 'Brainware University',
      icon: 'education',
    },
    {
      id: 'software-developer',
      title: 'Software Developer',
      subtitle: 'Practical Software & AI Automation',
      icon: 'code',
    },
    {
      id: 'black-belt',
      title: '1st Dan Black Belt',
      subtitle: 'Karate',
      icon: 'belt',
    },
    {
      id: 'international-medalist',
      title: 'International Karate Medalist',
      subtitle: 'Competitive Karate',
      icon: 'medal',
    },
    {
      id: 'state-champion',
      title: 'State Champion',
      subtitle: 'Karate',
      icon: 'trophy',
    },
    {
      id: 'district-judge',
      title: 'District Karate Judge',
      subtitle: 'Officials & Events',
      icon: 'judge',
    },
  ] as IdentityHighlight[],
  storyHeading: 'From the Dojo to the Dev Lab.',
  storyLead: [
    'Karate taught me discipline, consistency, and composure under pressure. The same mindset now drives my work in technology — to learn deeply, build thoughtfully, and solve real problems through code.',
    'Every kata is refined through repetition; every application is strengthened through careful architecture. I am building a path where athletics, academics, and software engineering reinforce one another to create lasting impact.',
  ],
  storyChapters: [
    {
      number: '01',
      title: 'Karate',
      summary: 'Discipline, resilience, and competitive composure.',
      detail:
        'Years on the tatami forged daily focus, respect for fundamentals, and calm decision-making — earning a 1st Dan Black Belt, state championship honors, international medals, and appointment as a District Karate Judge.',
    },
    {
      number: '02',
      title: 'Academics',
      summary: 'BCA at Brainware University — building strong technical foundations.',
      detail:
        'Pursuing a Bachelor of Computer Applications at Brainware University (2025 – 2028), studying programming principles, software systems, and structured computer science problem solving.',
    },
    {
      number: '03',
      title: 'Development',
      summary: 'Turning ideas into reliable software and AI automation tools.',
      detail:
        'Designing and shipping installable web applications, academic workflow portals, and local-first tournament tools that solve concrete challenges for students, educators, and martial arts events.',
    },
  ] as StoryChapter[],
  contactHeading: "Let's Build Something Meaningful.",
  contactSubheading:
    'Open to meaningful collaborations, software engineering opportunities, and practical digital products.',
  footerSignature: 'Made with love by Soma Roy.',
} as const;
