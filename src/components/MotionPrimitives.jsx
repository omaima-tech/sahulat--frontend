import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowUpRight, Box, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] bg-[#0E6B53] dark:bg-[#5FD1B0] origin-left z-50 pointer-events-none"
      style={{ scaleX }}
    />
  );
}

export function KineticHeadline({
  text,
  as = 'h2',
  className = '',
  delay = 0,
  isRtl = false,
}) {
  const prefersReduced = useReducedMotion();
  const Tag = as;

  if (prefersReduced || isRtl) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        <Tag className={className} style={{ textWrap: 'balance' }}>
          {text}
        </Tag>
      </motion.div>
    );
  }

  const words = text.split(' ');
  return (
    <Tag className={className} style={{ textWrap: 'balance' }}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em]">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '105%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.55,
              delay: delay + idx * 0.038,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function RevealOnScroll({ children, className = '', delay = 0 }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export function KineticServiceCard({
  service,
  lang,
  labels,
  onInspect3D,
  onAskAi,
  onBookService,
  spanClass = '',
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [imgErrors, setImgErrors] = useState({});

  const slides = service.slides;
  const activeSlide = slides[slideIdx] || slides[0];

  const isUr = lang === 'ur';
  const title = isUr ? service.titleUr : service.title;
  const subtitle = isUr ? service.subtitleUr : service.subtitle;
  const description = isUr ? service.descriptionUr : service.description;
  const categoryLabel = isUr ? service.categoryLabelUr : service.categoryLabel;
  const highlights = isUr ? service.highlightsUr : service.highlights;
  const slideCaption = isUr ? activeSlide.captionUr : activeSlide.caption;

  const prevSlide = (e) => {
    e.stopPropagation();
    setSlideIdx((idx) => (idx - 1 + slides.length) % slides.length);
  };

  const nextSlide = (e) => {
    e.stopPropagation();
    setSlideIdx((idx) => (idx + 1) % slides.length);
  };

  return (
    <article
      className={`group relative flex flex-col rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-[#F8FAF8] dark:bg-[#131F1B] transition-colors duration-200 ${spanClass}`}
    >
      {/* Multi-Slide Image Stage with kinetic caption reveal */}
      <div className="relative h-64 sm:h-72 overflow-hidden bg-[#14231F]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.src}
            initial={{ opacity: 0.35, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full"
          >
            {!imgErrors[slideIdx] ? (
              <img
                src={activeSlide.src}
                alt={activeSlide.alt}
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, [slideIdx]: true }))}
                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0E6B53] to-[#14231F] text-white p-6 text-center">
                <Box className="w-8 h-8 mb-2 opacity-80" aria-hidden="true" />
                <p className="font-display font-semibold text-base">{title}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Measured contrast scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-black/15 pointer-events-none"
        />

        {/* Top Slide Controls & Slide Counter */}
        {slides.length > 1 && (
          <div className="absolute top-3 left-4 right-4 flex items-center justify-between gap-2 z-10">
            <div className="flex items-center gap-1.5 bg-black/55 px-2.5 py-1 rounded-md border border-white/10 text-[11px] text-white/90 font-mono tabular-nums">
              <span>
                {slideIdx + 1}/{slides.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[180px] sm:max-w-[240px]">{slideCaption}</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous photo slide"
                className="p-1.5 rounded-md bg-black/60 hover:bg-[#0E6B53] text-white border border-white/15 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next photo slide"
                className="p-1.5 rounded-md bg-black/60 hover:bg-[#0E6B53] text-white border border-white/15 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Kinetic text overlay inside photography frame */}
        <div className="absolute inset-x-0 bottom-0 p-5 text-white pointer-events-none">
          <div className="flex items-center gap-2 text-xs text-white/80 font-medium">
            <span className="font-mono text-[#F4A93C]">{service.code}</span>
            <span aria-hidden="true">·</span>
            <span>{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{service.duration}</span>
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-bold mt-1.5 leading-snug transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
            {title}
          </h3>

          <p className="text-xs sm:text-sm text-white/85 mt-1 line-clamp-2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] opacity-90 group-hover:opacity-100 group-hover:-translate-y-0.5">
            {subtitle}
          </p>

          {/* Subtle slide progress segments */}
          {slides.length > 1 && (
            <div className="flex items-center gap-1.5 mt-3 pointer-events-auto">
              {slides.map((sl, i) => (
                <button
                  key={sl.src}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIdx(i);
                  }}
                  aria-label={`View slide ${i + 1}`}
                  className={`h-1 rounded-full transition-all duration-200 cursor-pointer ${
                    i === slideIdx ? 'w-7 bg-[#F4A93C]' : 'w-3 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Card Body with structured details & actions */}
      <div className="flex-1 flex flex-col justify-between p-5 sm:p-6 gap-5">
        <div>
          <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            {description}
          </p>
          <ul className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800/80 border-t border-neutral-100 dark:border-neutral-800/80">
            {highlights.map((item) => (
              <li
                key={item}
                className="py-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <div className="text-xs text-neutral-600 dark:text-neutral-400">
            <span className="font-semibold text-[#14231F] dark:text-[#EDF3F0] tabular-nums">
              {service.startingRate}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{service.warranty}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onInspect3D(service.modelId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 text-[#14231F] dark:text-[#EDF3F0] hover:border-[#0E6B53] dark:hover:border-[#5FD1B0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Box className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
              <span>{labels.btn3d}</span>
            </button>
            <button
              type="button"
              onClick={() => onAskAi(title)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 text-[#14231F] dark:text-[#EDF3F0] hover:border-[#0E6B53] dark:hover:border-[#5FD1B0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F4A93C]" aria-hidden="true" />
              <span>{labels.btnAi}</span>
            </button>
            <button
              type="button"
              onClick={() => onBookService(title)}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0E6B53] text-white hover:bg-[#0A4D3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{labels.btnSchedule}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
