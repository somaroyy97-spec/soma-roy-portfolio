import { useEffect, useState } from 'react';
import type { SectionId } from '../lib/navigation';

const OBSERVED_SECTIONS: SectionId[] = [
  'home',
  'about',
  'story',
  'projects',
  'education',
  'karate',
  'resume',
  'skills',
  'contact',
];

export function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>('home');

  useEffect(() => {
    const sections = OBSERVED_SECTIONS.flatMap(id => {
      const element = document.getElementById(id);
      return element ? [{ id, element }] : [];
    });
    let frame = 0;
    const update = () => {
      frame = 0;
      const point = Math.max(96, window.innerHeight * 0.33);
      let current: SectionId = 'home';
      for (const {id, element} of sections) {
        if (element.getBoundingClientRect().top <= point) current = id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = 'contact';
      setActive(current);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(queue);
    for (const {element} of sections) resize.observe(element);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  return active;
}
