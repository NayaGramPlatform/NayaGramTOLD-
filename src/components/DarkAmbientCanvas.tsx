import React, { useEffect, useRef } from 'react';
import { useI18n } from '../context/I18nContext';

interface Star {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
  tint: string;
}

export function DarkAmbientCanvas() {
  const { theme, ambientStars } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (theme !== 'dark' || !ambientStars) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = Math.min(54, Math.max(24, Math.floor((width * height) / 28000)));
    const palette = ['255,255,255', '224,242,254', '191,219,254', '221,214,254'];
    const stars: Star[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.35,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -0.05 - Math.random() * 0.16,
      alpha: 0.22 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.014,
      tint: palette[Math.floor(Math.random() * palette.length)],
    }));

    const renderFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        if (animate) {
          s.x += s.vx;
          s.y += s.vy;
          s.phase += s.speed;
          if (s.y < -8) {
            s.y = height + 8;
            s.x = Math.random() * width;
          }
          if (s.x < -8) s.x = width + 8;
          if (s.x > width + 8) s.x = -8;
        }
        const twinkle = 0.55 + 0.45 * Math.sin(s.phase);
        const opacity = s.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.tint}, ${opacity.toFixed(3)})`;
        ctx.fill();
      }
      if (animate) {
        rafId = window.requestAnimationFrame(() => renderFrame(true));
      }
    };

    renderFrame(!reduceMotion);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [theme, ambientStars]);

  if (theme !== 'dark' || !ambientStars) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none opacity-85"
    />
  );
}
