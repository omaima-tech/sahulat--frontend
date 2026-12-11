import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/services';

export const HeroSlideDeck = ({ lang, galleryLabel }) => {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [imgErrors, setImgErrors] = useState({});

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const current = HERO_SLIDES[index];
  const caption = lang === 'ur' ? current.captionUr : current.caption;

  return (
    <div className="group relative h-full min-h-[340px] lg:min-h-[470px] rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-[#14231F]">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.src}
          initial={{ opacity: 0.4, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.4 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full"
        >
          {!imgErrors[index] ? (
            <img
              src={current.src}
              alt={current.alt}
              referrerPolicy="no-referrer"
              onError={() => setImgErrors((prev) => ({ ...prev, [index]: true }))}
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0E6B53] to-[#14231F]" />
          )}
        </motion.div>
      </AnimatePresence>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-black/15 pointer-events-none"
      />

      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/55 border border-white/15 text-xs text-white/90">
          <span className="font-mono text-[#F4A93C] tabular-nums">
            0{index + 1} / 0{HERO_SLIDES.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{galleryLabel}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? 'Pause hero slideshow' : 'Play hero slideshow'}
            className="p-2 rounded-lg bg-black/55 hover:bg-[#0E6B53] text-white border border-white/15 transition-colors cursor-pointer"
          >
            {autoPlay ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Previous project slide"
            className="p-2 rounded-lg bg-black/55 hover:bg-[#0E6B53] text-white border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next project slide"
            className="p-2 rounded-lg bg-black/55 hover:bg-[#0E6B53] text-white border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.caption}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="font-mono text-xs text-[#F4A93C] tracking-wide">{current.meta}</p>
            <p className="font-display text-lg sm:text-xl font-bold mt-1">{caption}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-2 mt-4">
          {HERO_SLIDES.map((sl, i) => (
            <button
              key={sl.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Jump to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                i === index ? 'w-10 bg-[#F4A93C]' : 'w-4 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
