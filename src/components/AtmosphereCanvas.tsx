import React, { useEffect, useRef } from 'react';

interface AtmosphereCanvasProps {
  /** 'crimson' for loading screen & footer; 'sakura' for desktop hero white/blush petals */
  palette?: 'sakura' | 'crimson';
  /** Number of petals (scaled down automatically on mobile viewports) */
  density?: number;
  /** Disable animation when environmental motion is reduced */
  isReduced: boolean;
  className?: string;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  depth: number;
  opacity: number;
  color: string;
}

const SAKURA_COLORS = ['#F1E9D8', '#E9DDD0', '#D9A8A1', '#C63225'];
const CRIMSON_COLORS = ['#C63225', '#A6291E', '#8C201A', '#D97B6C'];

export const AtmosphereCanvas: React.FC<AtmosphereCanvasProps> = ({
  palette = 'sakura',
  density = 22,
  isReduced,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let isVisible = true;
    let isDocHidden = document.hidden;
    let width = 0;
    let height = 0;
    let petals: Petal[] = [];

    const colors = palette === 'crimson' ? CRIMSON_COLORS : SAKURA_COLORS;

    const createPetal = (randomY: boolean): Petal => {
      const depth = 0.45 + Math.random() * 0.75;
      return {
        x: Math.random() * (width || 1200),
        y: randomY ? Math.random() * (height || 800) : -24 - Math.random() * 60,
        size: (4.2 + Math.random() * 5.2) * depth,
        speedY: (0.36 + Math.random() * 0.62) * depth,
        speedX: (-0.28 - Math.random() * 0.42) * depth,
        swayAmp: 0.35 + Math.random() * 0.85,
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        depth,
        opacity: (0.28 + Math.random() * 0.48) * depth,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isCompact = width < 768;
      const targetCount = isReduced ? 0 : isCompact ? Math.max(8, Math.round(density * 0.5)) : density;
      petals = Array.from({ length: targetCount }, () => createPetal(true));
    };

    const drawPetal = (p: Petal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;

      // Natural organic sakura petal silhouette
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.65, s * 0.75, s * 0.6, 0, s);
      ctx.bezierCurveTo(-s * 0.75, s * 0.6, -s * 0.85, -s * 0.65, 0, -s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let tick = 0;

    const renderFrame = () => {
      if (!isVisible || isDocHidden || isReduced) {
        animId = 0;
        return;
      }

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // Gentle ambient wind gust oscillation
      const wind = Math.sin(tick * 0.0055) * 0.22;

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.phase += p.swayFreq;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.phase) * p.swayAmp + wind * p.depth;
        p.rotation += p.rotSpeed;

        if (p.y > height + 24 || p.x < -30) {
          petals[i] = createPetal(false);
          petals[i].x = Math.random() * (width + 140);
        }

        drawPetal(petals[i]);
      }

      animId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!animId && isVisible && !isDocHidden && !isReduced) {
        animId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (animId) {
        window.cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    resize();

    if (isReduced) {
      ctx.clearRect(0, 0, width, height);
    } else {
      startLoop();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    const onVisibility = () => {
      isDocHidden = document.hidden;
      if (isDocHidden) stopLoop();
      else startLoop();
    };

    const onResize = () => resize();

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, [palette, density, isReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid={`atmosphere-canvas-${palette}`}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};
