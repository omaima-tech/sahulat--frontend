import React, { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '../data/services';

const THEME_GLOW_RGBA = {
  emerald: {
    dark: 'rgba(14, 107, 83, 0.36)',
    light: 'rgba(14, 107, 83, 0.16)',
    grid: 'rgba(95, 209, 176, 0.08)',
  },
  cobalt: {
    dark: 'rgba(29, 78, 216, 0.36)',
    light: 'rgba(29, 78, 216, 0.14)',
    grid: 'rgba(96, 165, 250, 0.08)',
  },
  terracotta: {
    dark: 'rgba(180, 83, 9, 0.34)',
    light: 'rgba(180, 83, 9, 0.14)',
    grid: 'rgba(251, 191, 36, 0.08)',
  },
  graphite: {
    dark: 'rgba(71, 85, 105, 0.36)',
    light: 'rgba(51, 65, 85, 0.14)',
    grid: 'rgba(148, 163, 184, 0.08)',
  },
};

export const HeroInteractiveBackground = ({ isDark, colorTheme }) => {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.45, targetX: 0.5, targetY: 0.45 });
  const [sceneIdx, setSceneIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const imagesRef = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const imgs = HERO_SLIDES.map((slide) => {
      const img = new Image();
      img.src = slide.src;
      return img;
    });
    imagesRef.current = imgs;
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6400);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    const handleMove = (e) => {
      const w = window.innerWidth || 1;
      const h = Math.max(window.innerHeight * 0.85, 600);
      pointerRef.current.targetX = Math.min(Math.max(e.clientX / w, 0.1), 0.9);
      pointerRef.current.targetY = Math.min(Math.max(e.clientY / h, 0.1), 0.9);
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const drawCover = (img, w, h, zoom, panX, panY, alpha) => {
      if (!img.complete || img.naturalWidth === 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = w / h;
      let drawW = w;
      let drawH = h;
      if (boxAspect > imgAspect) {
        drawW = w * zoom;
        drawH = drawW / imgAspect;
      } else {
        drawH = h * zoom;
        drawW = drawH * imgAspect;
      }
      const dx = (w - drawW) / 2 + panX;
      const dy = (h - drawH) / 2 + panY;
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
    };

    const renderFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(Math.floor(rect.width * dpr), 320);
      const targetH = Math.max(Math.floor(rect.height * dpr), 320);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = canvas.width;
      const h = canvas.height;

      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.05;
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.05;

      if (!reducedMotion) {
        time += 0.012;
      }

      ctx.clearRect(0, 0, w, h);

      const primaryImg = imagesRef.current[sceneIdx];
      const nextImg = imagesRef.current[(sceneIdx + 1) % HERO_SLIDES.length];
      const zoom = reducedMotion ? 1.04 : 1.05 + Math.sin(time * 0.45) * 0.035;
      const panX = reducedMotion
        ? 0
        : Math.cos(time * 0.35) * 18 + (pointerRef.current.x - 0.5) * -28;
      const panY = reducedMotion
        ? 0
        : Math.sin(time * 0.28) * 12 + (pointerRef.current.y - 0.5) * -18;

      if (primaryImg) {
        drawCover(primaryImg, w, h, zoom, panX, panY, isDark ? 0.62 : 0.56);
      }
      if (nextImg) {
        const blend = reducedMotion ? 0 : (Math.sin(time * 0.25) + 1) * 0.1;
        drawCover(nextImg, w, h, zoom + 0.02, -panX * 0.5, -panY * 0.5, blend);
      }

      const glow = THEME_GLOW_RGBA[colorTheme] || THEME_GLOW_RGBA.emerald;
      const spotX = pointerRef.current.x * w;
      const spotY = pointerRef.current.y * h;
      const radGrad = ctx.createRadialGradient(spotX, spotY, 20, spotX, spotY, Math.max(w, h) * 0.55);
      radGrad.addColorStop(0, isDark ? glow.dark : glow.light);
      radGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = radGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = glow.grid;
      ctx.lineWidth = 1;
      const step = Math.round(72 * dpr);
      const drift = reducedMotion ? 0 : (time * 8) % step;
      ctx.beginPath();
      for (let gx = -step + drift; gx < w + step; gx += step) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = -step + drift; gy < h + step; gy += step) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sceneIdx, reducedMotion, isDark, colorTheme]);

  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? 'bg-gradient-to-b from-[#0B1210]/68 via-[#0B1210]/50 to-[#0B1210]/85'
            : 'bg-gradient-to-b from-[#F5F7F4]/68 via-[#F5F7F4]/52 to-[#F5F7F4]/88'
        }`}
      />
    </div>
  );
};
