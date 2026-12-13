export const RESUME_CONFIG = {
  assetPath: '/resume/soma-roy-cv.pdf',
  statusEndpoint: '/api/resume-status',
  fileName: 'Soma-Roy-CV.pdf',
  title: 'Curriculum Vitae',
  subtitle: 'BCA Student · Software Developer · International Karate Medalist',
  summaryPoints: [
    {
      label: 'Education',
      value: 'Bachelor of Computer Applications (BCA), Brainware University (2025 – 2028, Ongoing)',
    },
    {
      label: 'Engineering Focus',
      value: 'Practical web applications, React & TypeScript architecture, Progressive Web Apps, and AI automation',
    },
    {
      label: 'Selected Software',
      value: 'DOJO Interactive Learning Lab, KUMITE Karate Scoreboard, REVIEW DESK Course Ledger',
    },
    {
      label: 'Athletics & Leadership',
      value: '1st Dan Black Belt, International Karate Medalist, State Champion, District Karate Judge',
    },
  ],
} as const;
