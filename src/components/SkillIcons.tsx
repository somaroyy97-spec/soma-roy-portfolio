import React from 'react';
import type { SkillIconKey } from '../data/skills';

interface SkillIconProps {
  icon: SkillIconKey;
  className?: string;
}

/**
 * Custom editorial vector glyphs for Technical Skills inheriting the portfolio's
 * obsidian (#0D0D0D), warm ivory (#F1E9D8), and vermilion (#C63225) color system.
 */
export const SkillIcon: React.FC<SkillIconProps> = ({ icon, className = 'h-7 w-7' }) => {
  const shared = {
    viewBox: '0 0 32 32',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className,
    'aria-hidden': true as const,
  };

  switch (icon) {
    case 'react':
      return (
        <svg {...shared}>
          <circle cx="16" cy="16" r="2.6" fill="currentColor" />
          <ellipse cx="16" cy="16" rx="12" ry="4.6" stroke="currentColor" strokeWidth="1.7" />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="4.6"
            stroke="currentColor"
            strokeWidth="1.7"
            transform="rotate(60 16 16)"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="4.6"
            stroke="currentColor"
            strokeWidth="1.7"
            transform="rotate(120 16 16)"
          />
        </svg>
      );
    case 'typescript':
      return (
        <svg {...shared}>
          <rect x="4" y="4" width="24" height="24" rx="4" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M9.5 14H16.5M13 14V23M22.5 16.2C22 14.9 20.9 14.3 19.6 14.3C18.1 14.3 17.2 15.1 17.2 16.2C17.2 17.5 18.4 17.9 19.9 18.4C21.5 18.9 22.8 19.4 22.8 21.1C22.8 22.6 21.5 23.4 19.7 23.4C18.1 23.4 17 22.7 16.4 21.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'javascript':
      return (
        <svg {...shared}>
          <rect x="4" y="4" width="24" height="24" rx="4" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M14 14V20.8C14 22.4 13 23.2 11.4 23.2C10.4 23.2 9.6 22.8 9.1 22.1M22.5 16.2C22 14.9 20.9 14.3 19.6 14.3C18.1 14.3 17.2 15.1 17.2 16.2C17.2 17.5 18.4 17.9 19.9 18.4C21.5 18.9 22.8 19.4 22.8 21.1C22.8 22.6 21.5 23.4 19.7 23.4C18.1 23.4 17 22.7 16.4 21.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'html':
      return (
        <svg {...shared}>
          <path
            d="M6 5H26L24.2 24.5L16 27L7.8 24.5L6 5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M21.5 10.5H11L11.4 15H20.9L20.2 21.2L16 22.5L11.8 21.2L11.5 18.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'css':
      return (
        <svg {...shared}>
          <path
            d="M6 5H26L24.2 24.5L16 27L7.8 24.5L6 5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 10.5H21.5L11.5 15.2H20.8L20.1 21.2L16 22.5L11.9 21.2L11.6 18.6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'tailwind':
      return (
        <svg {...shared}>
          <path
            d="M6 14.5C7.3 11 9.8 9.5 13 10.2C14.8 10.6 15.9 12 17.2 13.1C18.8 14.5 21.6 14.7 26 11.8C24.7 15.3 22.2 16.8 19 16.1C17.2 15.7 16.1 14.3 14.8 13.2C13.2 11.8 10.4 11.6 6 14.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M6 21.5C7.3 18 9.8 16.5 13 17.2C14.8 17.6 15.9 19 17.2 20.1C18.8 21.5 21.6 21.7 26 18.8C24.7 22.3 22.2 23.8 19 23.1C17.2 22.7 16.1 21.3 14.8 20.2C13.2 18.8 10.4 18.6 6 21.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'vite':
      return (
        <svg {...shared}>
          <path
            d="M5.5 7.5L16 26.5L26.5 7.5L16 10.5L5.5 7.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M17.8 5.5L13.5 15.5H17.2L15.2 22.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'git':
      return (
        <svg {...shared}>
          <path
            d="M16 4.5L27.5 16L16 27.5L4.5 16L16 4.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="11.5" r="1.9" fill="currentColor" />
          <circle cx="16" cy="20.5" r="1.9" fill="currentColor" />
          <circle cx="20.8" cy="16" r="1.9" fill="currentColor" />
          <path
            d="M13 8.5L16 11.5V20.5M16 11.5L20.8 16"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'github':
      return (
        <svg {...shared}>
          <path
            d="M16 5C9.9 5 5 9.9 5 16C5 20.9 8.2 25 12.5 26.4C13.1 26.5 13.3 26.2 13.3 25.9V23.7C10.2 24.4 9.6 22.4 9.6 22.4C9.1 21.1 8.4 20.8 8.4 20.8C7.4 20.1 8.5 20.1 8.5 20.1C9.6 20.2 10.2 21.2 10.2 21.2C11.2 22.9 12.8 22.4 13.4 22.1C13.5 21.4 13.8 20.9 14.1 20.6C11.6 20.3 9.1 19.4 9.1 15.1C9.1 13.9 9.5 12.9 10.2 12.1C10.1 11.8 9.7 10.7 10.3 9.2C10.3 9.2 11.2 8.9 13.3 10.3C14.2 10.1 15.1 9.9 16 9.9C16.9 9.9 17.8 10.1 18.7 10.3C20.8 8.9 21.7 9.2 21.7 9.2C22.3 10.7 21.9 11.8 21.8 12.1C22.5 12.9 22.9 13.9 22.9 15.1C22.9 19.4 20.4 20.3 17.9 20.6C18.3 20.9 18.7 21.6 18.7 22.7V25.9C18.7 26.2 18.9 26.5 19.5 26.4C23.8 25 27 20.9 27 16C27 9.9 22.1 5 16 5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'figma':
      return (
        <svg {...shared}>
          <path
            d="M12.5 5H16V12H12.5C10.6 12 9 10.4 9 8.5C9 6.6 10.6 5 12.5 5Z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M16 5H19.5C21.4 5 23 6.6 23 8.5C23 10.4 21.4 12 19.5 12H16V5Z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M12.5 12H16V19H12.5C10.6 19 9 17.4 9 15.5C9 13.6 10.6 12 12.5 12Z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <circle cx="19.5" cy="15.5" r="3.5" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M12.5 19H16V22.5C16 24.4 14.4 26 12.5 26C10.6 26 9 24.4 9 22.5C9 20.6 10.6 19 12.5 19Z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
        </svg>
      );
    case 'vercel':
      return (
        <svg {...shared}>
          <path
            d="M16 6.5L27 25.5H5L16 6.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'database':
      return (
        <svg {...shared}>
          <ellipse cx="16" cy="8.5" rx="9.5" ry="3.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M6.5 8.5V23.5C6.5 25.4 10.8 27 16 27C21.2 27 25.5 25.4 25.5 23.5V8.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M6.5 16C6.5 17.9 10.8 19.5 16 19.5C21.2 19.5 25.5 17.9 25.5 16"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'pwa':
      return (
        <svg {...shared}>
          <rect x="4" y="8" width="24" height="16" rx="3.5" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M7.5 20V12H10.2C11.4 12 12.1 12.7 12.1 13.8C12.1 14.9 11.4 15.6 10.2 15.6H7.5M14 12L15.4 20L17.2 14.2L19 20L20.4 12M22.2 20L24.2 12L26.2 20M22.9 17.6H25.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ai':
      return (
        <svg {...shared}>
          <rect x="9" y="9" width="14" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12.5 5V9M19.5 5V9M12.5 23V27M19.5 23V27M5 12.5H9M5 19.5H9M23 12.5H27M23 19.5H27"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M13 19L15 13L17 19M13.6 17.2H16.4M19.2 13V19"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'nodejs':
      return (
        <svg {...shared}>
          <path
            d="M16 4.5L26 10.2V21.8L16 27.5L6 21.8V10.2L16 4.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 19.5V12.5L19.5 19.5V12.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'responsive':
      return (
        <svg {...shared}>
          <rect x="4" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M9 23H17M13 19V23" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <rect x="20" y="12" width="8" height="14" rx="1.8" fill="#0D0D0D" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="24" cy="23.5" r="0.9" fill="currentColor" />
        </svg>
      );
  }
};
