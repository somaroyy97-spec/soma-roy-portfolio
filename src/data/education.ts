export interface EducationRecord {
  id: string;
  degree: string;
  shortDegree: string;
  institution: string;
  institutionCode: string;
  timeframe: string;
  status: 'Ongoing' | 'Completed';
  focus: string;
  highlights: string[];
  image: {
    src: string;
    alt: string;
  };
}

export const EDUCATION_RECORDS: EducationRecord[] = [
  {
    id: 'bca-bwu',
    degree: 'Bachelor of Computer Applications (BCA)',
    shortDegree: 'BCA (Bachelor of Computer Application)',
    institution: 'Brainware University',
    institutionCode: 'BWU',
    timeframe: '2025 – 2028',
    status: 'Ongoing',
    focus:
      'Focused on software development, structured problem solving, computer science fundamentals, and practical application of modern web and AI automation technologies.',
    highlights: [
      'Core programming principles, data structures, and web engineering',
      'Applying coursework directly into practical software tools such as DOJO and REVIEW DESK',
      'Balancing full-time academic progression with competitive martial arts and officiating',
    ],
    image: {
      src: '/images/hd/campus.jpg',
      alt: 'Monochrome editorial photograph of Brainware University campus building',
    },
  },
];
