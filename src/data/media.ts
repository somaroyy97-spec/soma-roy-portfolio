export const MEDIA_ASSETS = {
  heroPortraitSun: {
    src: '/images/hd/hero.webp',
    alt: 'Monochrome karate portrait of Soma Roy before a textured vermilion sun',
  },
  heroBlossoms: {
    src: '/images/hero-blossoms.webp',
    alt: 'Cherry blossom branch silhouette',
  },
  heroTorii: {
    src: '/images/hd/torii.webp',
    alt: 'Misty mountain ridge with Japanese torii gate silhouette',
  },
  loaderPortraitSun: {
    src: '/images/hd/loader.webp',
    alt: 'Monochrome karate portrait of Soma Roy illuminated by a vermilion ensō sun',
  },
  loaderCrimsonBranch: {
    src: '/images/loader-crimson-branch.webp',
    alt: 'Crimson blossom branch silhouette',
  },
  loaderMountainPeak: {
    src: '/images/loader-mountain-peak.webp',
    alt: 'Misty Japanese mountain silhouette',
  },
  storyPortrait: {
    src: '/images/hd/story.webp',
    alt: 'Monochrome side-profile portrait of Soma Roy with vermilion brush texture',
  },
  storyToriiFuji: {
    src: '/images/hd/torii.webp',
    alt: 'Atmospheric monochrome view of a torii gate overlooking Mount Fuji',
  },
  brainwareCampus: {
    src: '/images/hd/campus.jpg',
    alt: 'Monochrome photograph of Brainware University campus',
  },
  karateBackSun: {
    src: '/images/hd/karate.webp',
    alt: 'Monochrome rear view of Soma Roy in karate gi with Karate-do calligraphy and vermilion sun',
  },
  footerFujiSun: {
    src: '/images/hd/fuji.webp',
    alt: 'Cinematic Mount Fuji silhouette with glowing vermilion sun and crimson cherry blossoms',
  },
} as const;

export const CRITICAL_PRELOAD_IMAGES: string[] = [
  MEDIA_ASSETS.loaderPortraitSun.src,
  MEDIA_ASSETS.heroPortraitSun.src,
  MEDIA_ASSETS.heroTorii.src,
  MEDIA_ASSETS.heroBlossoms.src,
];
