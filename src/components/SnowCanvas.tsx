import { useEffect, useRef } from 'react';
import { Occasion, SnowMode } from '../types/greeting';

interface SnowCanvasProps {
  occasion: Occasion;
  mode: SnowMode;
  burstCounter: number;
  lightsOn: boolean;
}

interface AmbientParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  wobblePhase: number;
  wobbleSpeed: number;
  opacity: number;
  isGold: boolean;
  layer: number;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

const FIREWORK_PALETTES = [
  ['#FFF6D6', '#F4C96B', '#E29E48'],
  ['#FFFDF7', '#F2D593', '#D97B66'],
  ['#FFF7E4', '#E5BC64', '#9BC4E2'],
];

export function SnowCanvas({
  occasion,
  mode,
  burstCounter,
  lightsOn,
}: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flakesRef = useRef<AmbientParticle[]>([]);
  const sparksRef = useRef<FireworkSpark[]>([]);
  const windTargetRef = useRef(0);
  const windCurrentRef = useRef(0);
  const modeRef = useRef<SnowMode>(mode);
  const lightsRef = useRef<boolean>(lightsOn);
  const occasionRef = useRef<Occasion>(occasion);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    lightsRef.current = lightsOn;
  }, [lightsOn]);

  useEffect(() => {
    occasionRef.current = occasion;
  }, [occasion]);

  // Trigger snowfall flurry (Christmas) or ambient golden fireworks starbursts (New Year)
  useEffect(() => {
    if (burstCounter === 0) return;
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (occasionRef.current === 'newyear') {
      const burstCount = 2;
      for (let b = 0; b < burstCount; b += 1) {
        const cx = width * (0.18 + Math.random() * 0.64);
        const cy = height * (0.14 + Math.random() * 0.34);
        const palette = FIREWORK_PALETTES[(burstCounter + b) % FIREWORK_PALETTES.length];
        const count = 42;
        for (let i = 0; i < count; i += 1) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = 1.6 + Math.random() * 4.2;
          sparksRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.012 + Math.random() * 0.012,
            color: palette[i % palette.length],
            size: 1.4 + Math.random() * 1.9,
          });
        }
      }
      if (sparksRef.current.length > 360) {
        sparksRef.current = sparksRef.current.slice(-360);
      }
      return;
    }

    const extraCount = modeRef.current === 'flurry' ? 48 : 34;
    for (let i = 0; i < extraCount; i += 1) {
      const layer = Math.random() > 0.4 ? 2 : 1;
      flakesRef.current.push({
        x: Math.random() * width,
        y: -12 - Math.random() * 140,
        radius: layer === 2 ? 2.1 + Math.random() * 2.4 : 1.2 + Math.random() * 1.5,
        speedY: 1.15 + Math.random() * 1.45,
        driftX: (Math.random() - 0.5) * 0.9,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.015 + Math.random() * 0.025,
        opacity: 0.55 + Math.random() * 0.4,
        isGold: modeRef.current === 'starlight' ? Math.random() > 0.35 : Math.random() > 0.72,
        layer,
      });
    }

    if (flakesRef.current.length > 260) {
      flakesRef.current = flakesRef.current.slice(-260);
    }
  }, [burstCounter]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const createFlake = (randomY: boolean): AmbientParticle => {
      const rand = Math.random();
      const layer = rand < 0.45 ? 0 : rand < 0.82 ? 1 : 2;
      const baseRadius =
        layer === 0
          ? 0.9 + Math.random() * 1.1
          : layer === 1
            ? 1.5 + Math.random() * 1.4
            : 2.2 + Math.random() * 1.9;
      const baseSpeed =
        layer === 0
          ? 0.3 + Math.random() * 0.32
          : layer === 1
            ? 0.58 + Math.random() * 0.52
            : 0.95 + Math.random() * 0.7;
      const currentMode = modeRef.current;
      const isNewYear = occasionRef.current === 'newyear';

      return {
        x: Math.random() * width,
        y: randomY
          ? Math.random() * height
          : isNewYear
            ? height + 10 + Math.random() * 60
            : -10 - Math.random() * 60,
        radius: isNewYear ? baseRadius * 0.85 : baseRadius,
        speedY: baseSpeed * (currentMode === 'flurry' ? 1.32 : 1),
        driftX: (Math.random() - 0.5) * 0.35,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.01 + Math.random() * 0.02,
        opacity:
          layer === 0
            ? 0.22 + Math.random() * 0.25
            : layer === 1
              ? 0.42 + Math.random() * 0.32
              : 0.62 + Math.random() * 0.32,
        isGold: isNewYear
          ? Math.random() > 0.28
          : currentMode === 'starlight'
            ? Math.random() > 0.52
            : Math.random() > 0.92,
        layer,
      };
    };

    const getTargetCount = () => {
      const base = Math.min(110, Math.max(52, Math.floor((width * height) / 15000)));
      if (modeRef.current === 'flurry') return Math.floor(base * 1.65);
      if (modeRef.current === 'starlight') return Math.floor(base * 1.15);
      return base;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    flakesRef.current = Array.from({ length: getTargetCount() }, () => createFlake(true));

    const handlePointerMove = (e: PointerEvent) => {
      const normalized = (e.clientX / Math.max(1, width) - 0.5) * 2;
      windTargetRef.current = normalized * 0.8;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let rafId = 0;

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakesRef.current) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = f.isGold
          ? `rgba(238, 200, 120, ${f.opacity})`
          : `rgba(248, 244, 236, ${f.opacity})`;
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      drawStatic();
      return () => {
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', handlePointerMove);
      };
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      const desired = getTargetCount();
      if (flakesRef.current.length < desired) {
        flakesRef.current.push(createFlake(false));
      } else if (flakesRef.current.length > desired + 45) {
        const off = flakesRef.current.findIndex((fl) => fl.y > height + 10 || fl.y < -15);
        if (off !== -1) {
          flakesRef.current.splice(off, 1);
        }
      }

      windCurrentRef.current += (windTargetRef.current - windCurrentRef.current) * 0.03;
      const speedMult = modeRef.current === 'flurry' ? 1.3 : 1;
      const warmTint = lightsRef.current;
      const isNewYear = occasionRef.current === 'newyear';

      for (let i = 0; i < flakesRef.current.length; i += 1) {
        const f = flakesRef.current[i];
        f.wobblePhase += f.wobbleSpeed;
        const sway = Math.sin(f.wobblePhase) * (0.35 + f.layer * 0.24);

        if (isNewYear) {
          // Gentle rising champagne effervescence & starlight motes
          f.y -= f.speedY * 0.68 * speedMult;
          f.x += f.driftX + sway + windCurrentRef.current * 0.28;
          if (f.y < -14) {
            flakesRef.current[i] = createFlake(false);
            continue;
          }
        } else {
          f.y += f.speedY * speedMult;
          f.x += f.driftX + sway + windCurrentRef.current * (0.35 + f.layer * 0.45);
          if (f.y > height + 12) {
            flakesRef.current[i] = createFlake(false);
            continue;
          }
        }

        if (f.x > width + 15) f.x = -10;
        if (f.x < -15) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);

        if (isNewYear || f.isGold || (modeRef.current === 'starlight' && i % 3 === 0)) {
          const twinkle = 0.62 + Math.sin(f.wobblePhase * 2.4) * 0.38;
          ctx.fillStyle =
            f.isGold || isNewYear
              ? `rgba(238, 198, 114, ${(f.opacity * twinkle).toFixed(3)})`
              : `rgba(255, 251, 240, ${(f.opacity * twinkle).toFixed(3)})`;
        } else if (warmTint) {
          ctx.fillStyle = `rgba(255, 249, 236, ${f.opacity.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(234, 241, 244, ${f.opacity.toFixed(3)})`;
        }
        ctx.fill();
      }

      // Render active New Year ambient fireworks sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
        const sp = sparksRef.current[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.972;
        sp.vy = sp.vy * 0.972 + 0.045;
        sp.alpha -= sp.decay;

        if (sp.alpha <= 0.02) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.alpha);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fillStyle = sp.color;
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
