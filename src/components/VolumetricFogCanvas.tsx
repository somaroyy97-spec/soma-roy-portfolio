import React, { useEffect, useRef } from 'react';
import {
  FOG_PRESETS,
  FOG_VERTEX_SHADER,
  buildFogFragmentShader,
  computeFogQuality,
  type FogPreset,
} from '../lib/fogShaders';

interface VolumetricFogCanvasProps {
  preset: FogPreset;
  isReduced: boolean;
  /** Normalized subtle pointer parallax (-0.5..0.5) */
  parallax?: { x: number; y: number };
  className?: string;
}

interface WebGLFogHandles {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  vShader: WebGLShader;
  fShader: WebGLShader;
  buffer: WebGLBuffer;
  uniforms: {
    resolution: WebGLUniformLocation | null;
    time: WebGLUniformLocation | null;
    parallax: WebGLUniformLocation | null;
    sunPos: WebGLUniformLocation | null;
    sunIntensity: WebGLUniformLocation | null;
    opacity: WebGLUniformLocation | null;
    layerWeights: WebGLUniformLocation | null;
    speed: WebGLUniformLocation | null;
    riseBias: WebGLUniformLocation | null;
    verticalBand: WebGLUniformLocation | null;
    clearZone: WebGLUniformLocation | null;
    clearStrength: WebGLUniformLocation | null;
  };
}

function initWebGLFog(canvas: HTMLCanvasElement, octaves: number): WebGLFogHandles | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl =
      (canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
        premultipliedAlpha: true,
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
  } catch {
    return null;
  }
  if (!gl) return null;

  const compile = (type: number, source: string): WebGLShader | null => {
    const shader = gl!.createShader(type);
    if (!shader) return null;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
      gl!.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vShader = compile(gl.VERTEX_SHADER, FOG_VERTEX_SHADER);
  const fShader = compile(gl.FRAGMENT_SHADER, buildFogFragmentShader(octaves));
  if (!vShader || !fShader) {
    if (vShader) gl.deleteShader(vShader);
    if (fShader) gl.deleteShader(fShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vShader);
    gl.deleteShader(fShader);
    return null;
  }

  gl.attachShader(program, vShader);
  gl.attachShader(program, fShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vShader);
    gl.deleteShader(fShader);
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    gl.deleteShader(vShader);
    gl.deleteShader(fShader);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const posLoc = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    gl,
    program,
    vShader,
    fShader,
    buffer,
    uniforms: {
      resolution: gl.getUniformLocation(program, 'uResolution'),
      time: gl.getUniformLocation(program, 'uTime'),
      parallax: gl.getUniformLocation(program, 'uParallax'),
      sunPos: gl.getUniformLocation(program, 'uSunPos'),
      sunIntensity: gl.getUniformLocation(program, 'uSunIntensity'),
      opacity: gl.getUniformLocation(program, 'uOpacity'),
      layerWeights: gl.getUniformLocation(program, 'uLayerWeights'),
      speed: gl.getUniformLocation(program, 'uSpeed'),
      riseBias: gl.getUniformLocation(program, 'uRiseBias'),
      verticalBand: gl.getUniformLocation(program, 'uVerticalBand'),
      clearZone: gl.getUniformLocation(program, 'uClearZone'),
      clearStrength: gl.getUniformLocation(program, 'uClearStrength'),
    },
  };
}

/**
 * Pure Canvas 2D multi-layer procedural FBM cloud fallback when WebGL is unavailable.
 */
function createProceduralCloudSprites(): HTMLCanvasElement[] {
  const sprites: HTMLCanvasElement[] = [];
  const configs = [
    { size: 220, seed: 11, color: [224, 216, 202] as const },
    { size: 260, seed: 37, color: [241, 233, 216] as const },
    { size: 200, seed: 73, color: [198, 50, 37] as const },
  ];

  for (const cfg of configs) {
    const c = document.createElement('canvas');
    c.width = cfg.size;
    c.height = cfg.size;
    const g = c.getContext('2d');
    if (!g) continue;

    // Multi-lobe organic cloud puff built from layered offset soft ellipses
    for (let k = 0; k < 7; k += 1) {
      const angle = ((k + cfg.seed) * 2.39996) % (Math.PI * 2);
      const dist = (k / 7) * cfg.size * 0.22;
      const cx = cfg.size * 0.5 + Math.cos(angle) * dist;
      const cy = cfg.size * 0.5 + Math.sin(angle) * dist * 0.65;
      const rad = cfg.size * (0.26 + ((k * 17) % 10) * 0.018);
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      const [r, gr, b] = cfg.color;
      grad.addColorStop(0, `rgba(${r},${gr},${b},0.16)`);
      grad.addColorStop(0.55, `rgba(${r},${gr},${b},0.06)`);
      grad.addColorStop(1, `rgba(${r},${gr},${b},0)`);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(cx, cy, rad, 0, Math.PI * 2);
      g.fill();
    }
    sprites.push(c);
  }
  return sprites;
}

/**
 * GPU-accelerated WebGL GLSL FBM Volumetric Fog renderer with automatic Canvas 2D fallback.
 * - 4 independent depth layers (distant mist, midground rolling fog, foreground wisps, vermilion glow)
 * - IntersectionObserver offscreen pause & visibilitychange pause
 * - Zero React state updates per frame
 * - Proper GPU shader/buffer disposal on unmount
 * - Strict pointer-events: none
 */
export const VolumetricFogCanvas: React.FC<VolumetricFogCanvasProps> = ({
  preset,
  isReduced,
  parallax,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const parallaxRef = useRef({ x: 0, y: 0 });
  const pulseBoostRef = useRef(0);

  // Sync optional pointer parallax into ref without restarting the WebGL loop
  useEffect(() => {
    if (parallax) {
      parallaxRef.current.x = parallax.x;
      parallaxRef.current.y = parallax.y;
    } else {
      parallaxRef.current.x = 0;
      parallaxRef.current.y = 0;
    }
  }, [parallax]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const config = FOG_PRESETS[preset];
    const quality = computeFogQuality(window.innerWidth, window.devicePixelRatio || 1);

    const webgl = initWebGLFog(canvas, quality.octaves);
    const ctx2d = webgl ? null : canvas.getContext('2d');
    const cloudSprites = ctx2d ? createProceduralCloudSprites() : [];

    canvas.dataset.renderer = webgl ? 'webgl-fbm' : 'canvas2d-fallback';

    let rafId = 0;
    let isVisible = true;
    let isDocHidden = document.hidden;
    let contextLost = false;
    let width = 320;
    let height = 200;
    let elapsedSec = 6.5; // Start mid-evolution so initial frame already has natural organic billows
    let lastTs = 0;
    let smoothPx = 0;
    let smoothPy = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const q = computeFogQuality(window.innerWidth, window.devicePixelRatio || 1);
      width = Math.max(2, Math.round(rect.width * q.maxDpr * q.renderScale));
      height = Math.max(2, Math.round(rect.height * q.maxDpr * q.renderScale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (webgl && !contextLost) {
        webgl.gl.viewport(0, 0, width, height);
      }
    };

    const drawWebGLFrame = (timeSec: number) => {
      if (!webgl || contextLost) return;
      const { gl, uniforms } = webgl;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.resolution, width, height);
      gl.uniform1f(uniforms.time, timeSec);
      gl.uniform2f(uniforms.parallax, smoothPx, smoothPy);
      gl.uniform2f(uniforms.sunPos, config.sunPos[0], config.sunPos[1]);
      gl.uniform1f(uniforms.sunIntensity, config.sunIntensity);
      gl.uniform1f(uniforms.opacity, config.opacity);
      gl.uniform4f(
        uniforms.layerWeights,
        config.layerWeights[0],
        config.layerWeights[1],
        config.layerWeights[2],
        config.layerWeights[3],
      );
      gl.uniform1f(uniforms.speed, config.speed);
      gl.uniform1f(uniforms.riseBias, config.riseBias);
      gl.uniform3f(
        uniforms.verticalBand,
        config.verticalBand[0],
        config.verticalBand[1],
        config.verticalBand[2],
      );
      gl.uniform4f(
        uniforms.clearZone,
        config.clearZone[0],
        config.clearZone[1],
        config.clearZone[2],
        config.clearZone[3],
      );
      gl.uniform1f(uniforms.clearStrength, config.clearStrength);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const drawCanvas2DFallback = (timeSec: number) => {
      if (!ctx2d || cloudSprites.length === 0) return;
      ctx2d.clearRect(0, 0, width, height);
      const t = timeSec * config.speed;

      // 3 scrolling depth bands + sun glow using procedural multi-lobe cloud sprites
      const bands = [
        { sprite: cloudSprites[0], speed: 10, yBase: height * 0.62, scale: 1.55, alpha: config.layerWeights[0] * 0.55 },
        { sprite: cloudSprites[1], speed: 24, yBase: height * 0.74, scale: 1.35, alpha: config.layerWeights[1] * 0.65 },
        { sprite: cloudSprites[1], speed: 42, yBase: height * 0.88, scale: 1.15, alpha: config.layerWeights[2] * 0.72 },
      ];

      for (let b = 0; b < bands.length; b += 1) {
        const band = bands[b];
        if (band.alpha <= 0.01) continue;
        ctx2d.globalAlpha = band.alpha * config.opacity;
        const span = width + 280;
        for (let i = 0; i < 6; i += 1) {
          const xRaw = ((i * (span / 6) - t * band.speed + span * 4) % span) - 140;
          const yBob = Math.sin(t * 0.35 + i * 1.4 + b) * 14 - t * config.riseBias * 60 % 40;
          const w = band.sprite.width * band.scale * (0.9 + (i % 3) * 0.14);
          const h = band.sprite.height * band.scale * 0.68;
          ctx2d.drawImage(band.sprite, xRaw - w * 0.5, band.yBase + yBob - h * 0.5, w, h);
        }
      }

      // Layer 4: Vermilion sun glow
      if (config.sunIntensity > 0.02 && cloudSprites[2]) {
        const sx = config.sunPos[0] * width;
        const sy = (1 - config.sunPos[1]) * height;
        const breath = 0.85 + 0.15 * Math.sin(t * 0.45);
        const sz = Math.min(width, height) * 0.85 * breath;
        ctx2d.globalAlpha = config.sunIntensity * config.layerWeights[3] * config.opacity * 0.9;
        ctx2d.drawImage(cloudSprites[2], sx - sz * 0.5, sy - sz * 0.5, sz, sz);
      }
      ctx2d.globalAlpha = 1;
    };

    const render = (ts: number) => {
      if (!isVisible || isDocHidden || isReduced || contextLost) {
        rafId = 0;
        lastTs = 0;
        return;
      }

      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      // Decay section-entry atmospheric pulse smoothly
      if (pulseBoostRef.current > 0.001) {
        pulseBoostRef.current *= Math.exp(-dt * 1.6);
      } else {
        pulseBoostRef.current = 0;
      }

      elapsedSec += dt * (1 + pulseBoostRef.current * 0.55);

      // Smooth pointer parallax interpolation
      smoothPx += (parallaxRef.current.x - smoothPx) * Math.min(1, dt * 4.5);
      smoothPy += (parallaxRef.current.y - smoothPy) * Math.min(1, dt * 4.5);

      if (webgl) drawWebGLFrame(elapsedSec);
      else drawCanvas2DFallback(elapsedSec);

      rafId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !isDocHidden && !isReduced && !contextLost) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(render);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = 0;
    };

    resize();

    // Always draw one frame immediately (also serves as calm static fallback for reduced motion)
    if (webgl) drawWebGLFrame(elapsedSec);
    else drawCanvas2DFallback(elapsedSec);

    if (!isReduced) {
      startLoop();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    const onVisibility = () => {
      isDocHidden = document.hidden;
      if (isDocHidden) stopLoop();
      else startLoop();
    };

    const onResize = () => {
      resize();
      if (isReduced) {
        if (webgl) drawWebGLFrame(elapsedSec);
        else drawCanvas2DFallback(elapsedSec);
      }
    };

    const onAtmospherePulse = () => {
      pulseBoostRef.current = 0.85;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('soma:atmosphere-pulse', onAtmospherePulse);
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('soma:atmosphere-pulse', onAtmospherePulse);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      if (webgl) {
        try {
          webgl.gl.deleteBuffer(webgl.buffer);
          webgl.gl.deleteShader(webgl.vShader);
          webgl.gl.deleteShader(webgl.fShader);
          webgl.gl.deleteProgram(webgl.program);
        } catch {
          // ignore cleanup errors if context was already lost
        }
      }
    };
  }, [preset, isReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid={`volumetric-fog-${preset}`}
      className={`pointer-events-none absolute inset-0 h-full w-full select-none ${className}`}
    />
  );
};
