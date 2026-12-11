import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Box, Check, Pause, Play } from 'lucide-react';
import { LIFECYCLE_STAGES } from '../data/services';

export function ProjectLifecycleTimeline({
  lang,
  kicker,
  heading,
  subcopy,
  onInspect3D,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [imgError, setImgError] = useState({});

  useEffect(() => {
    if (!autoAdvance) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % LIFECYCLE_STAGES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [autoAdvance]);

  const stage = LIFECYCLE_STAGES[activeIdx];
  const isUr = lang === 'ur';
  const progressPct = ((activeIdx + 1) / LIFECYCLE_STAGES.length) * 100;

  return (
    <div className="mt-12 rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200/80 dark:border-neutral-800">
        <div className="max-w-2xl">
          <span className="font-mono text-xs text-[#0E6B53] dark:text-[#5FD1B0]">
            {kicker}
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#14231F] dark:text-white mt-1.5">
            {heading}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-2 leading-relaxed">
            {subcopy}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoAdvance((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-[#14231F] dark:text-[#EDF3F0] hover:border-[#0E6B53] transition-colors self-start cursor-pointer whitespace-nowrap shrink-0"
        >
          {autoAdvance ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
              <span>{isUr ? 'ٹائم لائن روکیں' : 'Pause Timeline'}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
              <span>{isUr ? 'ٹائم لائن چلائیں' : 'Auto-Advance'}</span>
            </>
          )}
        </button>
      </div>

      {/* Animated Progress Rail + 4 Milestone Nodes */}
      <div className="mt-7 relative">
        <div className="hidden md:block h-1 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden mb-5">
          <motion.div
            className="h-full bg-[#0E6B53] dark:bg-[#5FD1B0]"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {LIFECYCLE_STAGES.map((item, idx) => {
            const isActive = idx === activeIdx;
            const isDone = idx < activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setAutoAdvance(false);
                }}
                className={`text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'border-[#0E6B53] dark:border-[#5FD1B0] bg-[#DDEFE6]/45 dark:bg-[#0E6B53]/20'
                    : 'border-neutral-200 dark:border-neutral-800 bg-[#F5F7F4]/60 dark:bg-[#0E1714] hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-mono font-bold ${
                      isActive || isDone
                        ? 'text-[#0E6B53] dark:text-[#5FD1B0]'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {item.step}
                  </span>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {isUr ? item.durationUr : item.duration}
                  </span>
                </div>
                <p className="font-display text-sm font-bold text-[#14231F] dark:text-[#EDF3F0] mt-1.5 leading-snug">
                  {isUr ? item.phaseUr : item.phase}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Milestone Detail Stage with Animated Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stage.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch pt-6 border-t border-neutral-100 dark:border-neutral-800"
        >
          <div className="lg:col-span-5 relative h-56 sm:h-64 lg:h-auto min-h-[240px] rounded-xl overflow-hidden bg-[#14231F] border border-neutral-200 dark:border-neutral-800">
            {!imgError[stage.id] ? (
              <img
                src={stage.image}
                alt={isUr ? stage.phaseUr : stage.phase}
                referrerPolicy="no-referrer"
                onError={() => setImgError((prev) => ({ ...prev, [stage.id]: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0E6B53] to-[#14231F]" />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
            />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <span className="font-mono text-xs text-[#F4A93C]">
                {isUr ? `مرحلہ ${stage.step}` : `Milestone ${stage.step}`}
              </span>
              <p className="font-display font-bold text-base mt-0.5">
                {isUr ? stage.phaseUr : stage.phase}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-4 py-1">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                <span className="font-mono font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                  {isUr ? stage.durationUr : stage.duration}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isUr ? 'مصدقہ انجینئرنگ معیار' : 'Audited Engineering Sign-Off'}</span>
              </div>

              <h4 className="font-display text-xl sm:text-2xl font-bold text-[#14231F] dark:text-[#EDF3F0] mt-2">
                {isUr ? stage.phaseUr : stage.phase}
              </h4>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-2 leading-relaxed">
                {isUr ? stage.summaryUr : stage.summary}
              </p>

              <div className="mt-5 space-y-2">
                {(isUr ? stage.deliverablesUr : stage.deliverables).map((del) => (
                  <div
                    key={del}
                    className="flex items-center gap-2.5 text-xs sm:text-sm text-[#14231F] dark:text-[#EDF3F0]"
                  >
                    <Check
                      className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{del}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                {isUr
                  ? `کل 4 مراحل میں سے مرحلہ ${activeIdx + 1}`
                  : `Stage ${activeIdx + 1} of ${LIFECYCLE_STAGES.length}`}
              </span>

              <button
                type="button"
                onClick={() => onInspect3D(stage.modelId)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0E6B53] text-white hover:bg-[#0A4D3C] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUr ? 'متعلقہ تھری ڈی ماڈل دیکھیں' : 'Inspect Linked 3D Assembly'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
