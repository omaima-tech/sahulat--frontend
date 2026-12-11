import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  Crosshair,
  Box,
  Maximize2,
  Minimize2,
  Gauge,
} from 'lucide-react';
import { VIDEO_CHAPTERS } from '../data/services';

export const InteractiveVideoStudio = ({ onInspect3D, lang = 'en' }) => {
  const isUr = lang === 'ur';
  const canvasRef = useRef(null);
  const stageRef = useRef(null);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [hotspotOpen, setHotspotOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const chapter = VIDEO_CHAPTERS[chapterIdx];

  const loadedImagesRef = useRef({});
  const stateRef = useRef({
    chapterIdx,
    isPlaying,
    progress,
    playbackRate,
  });

  useEffect(() => {
    stateRef.current = { chapterIdx, isPlaying, progress, playbackRate };
  }, [chapterIdx, isPlaying, progress, playbackRate]);

  useEffect(() => {
    VIDEO_CHAPTERS.forEach((ch) => {
      if (!loadedImagesRef.current[ch.id]) {
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        img.src = ch.image;
        loadedImagesRef.current[ch.id] = img;
      }
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const renderFrame = (now) => {
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;

      const st = stateRef.current;
      const activeChapter = VIDEO_CHAPTERS[st.chapterIdx];

      if (st.isPlaying) {
        const nextProg = st.progress + (dt * st.playbackRate) / activeChapter.durationSec;
        if (nextProg >= 1) {
          const nextIdx = (st.chapterIdx + 1) % VIDEO_CHAPTERS.length;
          stateRef.current.chapterIdx = nextIdx;
          stateRef.current.progress = 0;
          setChapterIdx(nextIdx);
          setProgress(0);
          setHotspotOpen(false);
        } else {
          stateRef.current.progress = nextProg;
          setProgress(nextProg);
        }
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = '#0D1714';
      ctx.fillRect(0, 0, w, h);

      const img = loadedImagesRef.current[activeChapter.id];
      const p = stateRef.current.progress;

      if (img && img.complete && img.naturalWidth > 0) {
        const zoom = 1.0 + Math.sin(p * Math.PI) * 0.08 + p * 0.05;
        const panX = (p - 0.5) * 44 * (st.chapterIdx % 2 === 0 ? 1 : -1);
        const panY = Math.sin(p * Math.PI * 2) * 12;

        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canvasAspect = w / h;
        let drawW = w * zoom;
        let drawH = h * zoom;
        if (imgAspect > canvasAspect) {
          drawW = drawH * imgAspect;
        } else {
          drawH = drawW / imgAspect;
        }

        const dx = (w - drawW) / 2 + panX;
        const dy = (h - drawH) / 2 + panY;

        ctx.save();
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();
      }

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(10, 18, 15, 0.35)');
      grad.addColorStop(0.45, 'rgba(10, 18, 15, 0.08)');
      grad.addColorStop(1, 'rgba(10, 18, 15, 0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const sweepY = ((p * 2.2) % 1) * h;
      ctx.strokeStyle = 'rgba(95, 209, 176, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, sweepY);
      ctx.lineTo(w, sweepY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 1.5;
      const m = 22;
      const len = 18;
      ctx.beginPath();
      ctx.moveTo(m, m + len);
      ctx.lineTo(m, m);
      ctx.lineTo(m + len, m);
      ctx.moveTo(w - m - len, m);
      ctx.lineTo(w - m, m);
      ctx.lineTo(w - m, m + len);
      ctx.stroke();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const selectChapter = (idx) => {
    setChapterIdx(idx);
    setProgress(0);
    setHotspotOpen(false);
    setIsPlaying(true);
  };

  const cycleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 0.75 : 1));
  };

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen denial in restricted iframe
    }
  };

  const elapsedSec = Math.floor(progress * chapter.durationSec);
  const formatTime = (s) => `0:${String(s).padStart(2, '0')}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div
        ref={stageRef}
        className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-[#0D1714] flex flex-col justify-between min-h-[380px] sm:min-h-[460px]"
      >
        <div className="relative flex-1 overflow-hidden">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            onClick={togglePlay}
            className="w-full h-full object-cover cursor-pointer block"
          />

          <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between text-xs text-white/85">
            <div className="flex items-center gap-2 bg-black/55 px-3 py-1.5 rounded-lg border border-white/10">
              <span className="font-mono text-[#F4A93C]">{chapter.index}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium">{isUr ? chapter.disciplineUr : chapter.discipline}</span>
            </div>
            <div className="font-mono tabular-nums bg-black/55 px-2.5 py-1.5 rounded-lg border border-white/10">
              {formatTime(elapsedSec)} / {formatTime(chapter.durationSec)}
            </div>
          </div>

          <div
            className="absolute z-10"
            style={{
              left: `${chapter.hotspot.xPct}%`,
              top: `${chapter.hotspot.yPct}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsPlaying(false);
                setHotspotOpen((v) => !v);
              }}
              className="group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/75 hover:bg-[#0E6B53] text-white border border-white/25 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 text-[#F4A93C] group-hover:text-white" aria-hidden="true" />
              <span>{chapter.hotspot.label}</span>
            </button>

            {hotspotOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-2 w-64 sm:w-72 p-4 rounded-xl bg-[#101C18] text-white border border-white/15 shadow-xl"
              >
                <p className="font-display text-sm font-bold text-[#F4A93C]">
                  {chapter.hotspot.label}
                </p>
                <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">
                  {chapter.hotspot.detail}
                </p>
                <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => onInspect3D(chapter.modelId)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5FD1B0] hover:underline cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open 3D Assembly</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHotspotOpen(false);
                      setIsPlaying(true);
                    }}
                    className="text-xs text-neutral-400 hover:text-white cursor-pointer"
                  >
                    Resume
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pointer-events-none absolute bottom-4 left-4 right-4 text-white">
            <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
              {isUr ? chapter.titleUr : chapter.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-2xl">
              {isUr ? chapter.summaryUr : chapter.summary}
            </p>
          </div>
        </div>

        <div className="bg-[#0F1B17] border-t border-white/10 px-4 py-3 text-white">
          <div className="flex items-center gap-3">
            <input
              type="range"
              aria-label="Video playback scrubber"
              min={0}
              max={1}
              step={0.005}
              value={progress}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                stateRef.current.progress = v;
                setProgress(v);
              }}
              className="w-full accent-[#F4A93C] cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E6B53] hover:bg-[#138567] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isUr ? 'روکیں' : 'Pause'}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isUr ? 'چلائیں' : 'Play'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => selectChapter((chapterIdx + 1) % VIDEO_CHAPTERS.length)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUr ? 'اگلی ویڈیو' : 'Next Reel'}</span>
              </button>

              <button
                type="button"
                onClick={cycleSpeed}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap"
                title="Playback speed"
              >
                <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{playbackRate}x</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onInspect3D(chapter.modelId)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5FD1B0] hover:underline cursor-pointer whitespace-nowrap"
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUr ? 'تھری ڈی ماڈل دیکھیں' : 'Inspect in 3D'}</span>
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 flex flex-col justify-between gap-3">
        <div className="space-y-2.5">
          {VIDEO_CHAPTERS.map((ch, idx) => {
            const active = idx === chapterIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => selectChapter(idx)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer group ${
                  active
                    ? 'bg-white dark:bg-[#131F1B] border-[#0E6B53] dark:border-[#5FD1B0]'
                    : 'bg-white/70 dark:bg-[#101A17] border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-mono font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                    {ch.index}. {isUr ? ch.disciplineUr : ch.discipline}
                  </span>
                  <span className="font-mono tabular-nums">{formatTime(ch.durationSec)}</span>
                </div>
                <p className="font-display font-bold text-sm sm:text-base text-[#14231F] dark:text-[#EDF3F0] mt-1 transition-transform duration-200 group-hover:translate-x-0.5">
                  {isUr ? ch.titleUr : ch.title}
                </p>
                {active && (
                  <div className="mt-3 grid grid-cols-3 gap-2 pt-2.5 border-t border-neutral-100 dark:border-neutral-800">
                    {ch.specs.map((sp) => (
                      <div key={sp.label}>
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          {sp.label}
                        </div>
                        <div className="font-mono text-xs font-semibold text-[#14231F] dark:text-[#EDF3F0] tabular-nums mt-0.5">
                          {sp.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
