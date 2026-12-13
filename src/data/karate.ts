export interface KarateAchievement {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: 'medal' | 'belt' | 'star' | 'judge';
  /** Optional authentic credential asset path (only populate when verified document is supplied). */
  certificateAsset: string | null;
}

export interface KarateGalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
}

export const KARATE_DATA = {
  heading: 'KARATE JOURNEY',
  subheading: 'A journey of discipline, competition, and leadership on and off the mat.',
  heroImage: {
    src: '/images/hd/karate.webp',
    alt: 'Monochrome back view of Soma Roy in karate gi with Karate-do calligraphy against a vermilion sun',
  },
  achievements: [
    {
      id: 'international-medalist',
      title: 'International Karate Medalist',
      subtitle: 'International Competition',
      description:
        'Represented and earned medal honors at international-level karate competition through disciplined preparation and poise.',
      icon: 'medal',
      certificateAsset: null,
    },
    {
      id: 'first-dan-black-belt',
      title: '1st Dan Black Belt',
      subtitle: 'Certified in Karate',
      description:
        'Certified 1st Dan Black Belt holder — grounding daily technical craft in foundational martial arts discipline.',
      icon: 'belt',
      certificateAsset: null,
    },
    {
      id: 'state-champion',
      title: 'State Champion',
      subtitle: 'State-Level Championship',
      description:
        'Earned State Champion honors through consistent training, tactical focus, and competitive resilience.',
      icon: 'star',
      certificateAsset: null,
    },
    {
      id: 'district-karate-judge',
      title: 'District Karate Judge',
      subtitle: 'Officials & Events',
      description:
        'Officially appointed as a judge for district-level karate events, upholding fairness, rules precision, and ring composure.',
      icon: 'judge',
      certificateAsset: null,
    },
  ] as KarateAchievement[],
  gallery: [
    {
      id: 'medals',
      src: '/images/hd/sport-0.webp',
      alt: 'Monochrome close-up of competitive karate medals',
      title: 'Championship Medals',
      caption: 'A study of competition medals and the training behind them.',
    },
    {
      id: 'kata-action',
      src: '/images/hd/sport-1.webp',
      alt: 'Monochrome illustration of a karate athlete practicing kata',
      title: 'Precision in Form',
      caption: 'Composure, balance, and decisive execution on the tatami.',
    },
    {
      id: 'black-belt',
      src: '/images/hd/sport-2.webp',
      alt: 'A black belt tied over a white karate gi',
      title: '1st Dan Black Belt',
      caption: 'The knot that marks not an ending, but a lifelong commitment to mastery.',
    },
  ] as KarateGalleryItem[],
} as const;
