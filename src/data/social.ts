export interface SocialConfig {
  linkedin: {
    label: string;
    handle: string;
    url: string;
  };
  github: {
    label: string;
    username: string;
    handle: string;
    url: string;
  };
  linktree: {
    label: string;
    url: string | null;
    handle: string;
  };
  email: {
    label: string;
    address: string | null;
  };
}

/**
 * Centralized verified profile links for Soma Roy.
 * Update `linktree.url` or `email.address` here when publishing additional verified endpoints.
 */
export const SOCIAL_LINKS: SocialConfig = {
  linkedin: {
    label: 'LinkedIn',
    handle: 'linkedin.com/in/soma-roy009',
    url: 'https://www.linkedin.com/in/soma-roy009/',
  },
  github: {
    label: 'GitHub',
    username: 'somaroyy97-spec',
    handle: 'github.com/somaroyy97-spec',
    url: 'https://github.com/somaroyy97-spec',
  },
  linktree: {
    label: 'Linktree',
    url: 'https://linktr.ee/somaroyy',
    handle: 'linktr.ee/somaroyy',
  },
  email: {
    label: 'Email',
    address: 'somaroyy97@gmail.com',
  },
};
