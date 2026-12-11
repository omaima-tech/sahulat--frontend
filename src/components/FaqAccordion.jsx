import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, HelpCircle, Sparkles, CalendarCheck } from 'lucide-react';

const FAQ_ITEMS = [
  {
    id: 'faq-3d',
    tag: '01 · 3D & Audit',
    tagUr: '01 · تھری ڈی آڈٹ',
    question: 'How does Sahulat visualize MEP assemblies in 3D before starting work?',
    questionUr: 'کام شروع کرنے سے پہلے سہولت تھری ڈی میں ایم ای پی اسمبلیز کیسے دکھاتا ہے؟',
    answer:
      'Before cutting walls or routing conduits, our field engineer captures thermal and dimensional site readings, maps your solar switchgear, HVAC ducts, or copper manifolds in the Interactive 3D Engineering Lab, and walks you through exploded clearances and material finishes for sign-off.',
    answerUr:
      'دیواریں توڑنے یا پائپنگ بچھانے سے پہلے ہمارے فیلڈ انجینئر سائٹ کی تھرمل اور پیمائشی ریڈنگز لیتے ہیں، انٹرایکٹو تھری ڈی لیب میں سولر سوئچ گیئر، ایچ وی اے سی ڈکٹس یا کاپر مینی فولڈز کا ماڈل تیار کرتے ہیں اور آپ کی منظوری کے بعد ہی کام شروع ہوتا ہے۔',
  },
  {
    id: 'faq-solar',
    tag: '02 · Hybrid Solar',
    tagUr: '02 · ہائبرڈ سولر',
    question: 'Do your electrical engineers handle 3-phase load balancing and surge protection?',
    questionUr: 'کیا آپ کے الیکٹریکل انجینئرز تھری فیز لوڈ بیلنسنگ اور سرج پروٹیکشن بھی کرتے ہیں؟',
    answer:
      'Yes. Every electrical and hybrid solar commissioning includes FLIR infrared busbar scanning, Type 1+2 SPD surge arresters, dual-earthing pit resistance testing below 2 ohms, and sub-10ms ATS/hybrid inverter switchover calibration.',
    answerUr:
      'جی ہاں۔ ہر الیکٹریکل اور ہائبرڈ سولر پروجیکٹ میں ایف ایل آئی آر انفراریڈ بس بار اسکین، ٹائپ 1+2 سرج پروٹیکشن، 2 اوہم سے کم ارتھنگ ٹیسٹ اور 10 ملی سیکنڈ سے کم سوئچ اوور کیلیبریشن شامل ہوتی ہے۔',
  },
  {
    id: 'faq-hvac',
    tag: '03 · Climate & HVAC',
    tagUr: '03 · ایچ وی اے سی',
    question: 'How do you verify whisper-quiet airflow and prevent AC water condensation leaks?',
    questionUr: 'خاموش ایئر فلو اور اے سی ڈرین لیکیج سے بچاؤ کی تصدیق کیسے کی جاتی ہے؟',
    answer:
      'We line supply plenums with closed-cell acoustic nitrile foam, slope insulated condensate drains with gravity verification, and balance every diffuser using digital CFM anemometers and calibrated decibel meters targeting 24–26 dBA inside bedrooms and studios.',
    answerUr:
      'ہم ڈکٹس کو اکوسٹک نائٹرائل فوم سے انسولیٹ کرتے ہیں، کنڈینسیٹ ڈرین پائپس کی ڈھلان درست رکھتے ہیں اور ڈیجیٹل انیمومیٹر و ڈیسی بل میٹر کے ذریعے ہر کمرے میں 24–26 ڈی بی اے تک خاموش کولنگ یقینی بناتے ہیں۔',
  },
  {
    id: 'faq-hydro',
    tag: '04 · Hydro-Plumbing',
    tagUr: '04 · ہائیڈرو پلمبنگ',
    question: 'What pressure certification is done before concealed plumbing walls are closed?',
    questionUr: 'پائپنگ بند کرنے سے پہلے کون سا پریشر ٹیسٹ اور سرٹیفکیشن کیا جاتا ہے؟',
    answer:
      'All nitrogen-brazed copper risers and PPR manifolds undergo a documented 10-bar hydrostatic pressure hold test for 4 hours with digital gauge telemetry recorded directly into your QR Dispatch Pass before plastering or tiling begins.',
    answerUr:
      'تمام نائٹروجن بریزڈ کاپر اور پی پی آر مینی فولڈز کو پلاسٹر یا ٹائل لگانے سے پہلے 4 گھنٹے کے لیے 10 بار ہائیڈرو اسٹیٹک پریشر ٹیسٹ سے گزارا جاتا ہے اور اس کی ریڈنگ آپ کے کیو آر ٹریکنگ پاس میں درج کی جاتی ہے۔',
  },
  {
    id: 'faq-qr-pin',
    tag: '05 · QR & Security',
    tagUr: '05 · کیو آر و سیکیورٹی',
    question: 'How does the QR tracking pass work, and how is the Admin Portal restricted?',
    questionUr: 'کیو آر ٹریکنگ پاس کیسے کام کرتا ہے اور ایڈمن پورٹل کو کیسے محفوظ رکھا گیا ہے؟',
    answer:
      'Every confirmed inspection booking immediately issues a unique tracking code (such as SHL-2041-K9M) and scannable QR pass so you can track stage progress and engineer telemetry in the QR Track section. The Admin Portal is strictly locked behind a server-verified access PIN so only authorized dispatch admins can enter.',
    answerUr:
      'ہر بکنگ پر فوری طور پر ایک منفرد ٹریکنگ کوڈ اور کیو آر پاس جاری ہوتا ہے جس سے آپ کیو آر ٹریک سیکشن میں لائیو مراحل اور انجینئر ریڈنگ دیکھ سکتے ہیں۔ ایڈمن پورٹل سرور سے تصدیق شدہ مخصوص پن کے بغیر ہرگز نہیں کھل سکتا۔',
  },
  {
    id: 'faq-warranty',
    tag: '06 · Warranty & Cities',
    tagUr: '06 · وارنٹی اور شہر',
    question: 'Which cities have rapid dispatch coverage and what does the warranty cover?',
    questionUr: 'کن شہروں میں فوری انجینئر ڈسپیچ دستیاب ہے اور وارنٹی میں کیا شامل ہے؟',
    answer:
      'We operate rapid dispatch engineering teams across Lahore, Islamabad, Rawalpindi, and Karachi from 08:00 to 22:00 PKT, 7 days a week. Every completed job carries a 12-to-36-month workmanship warranty backed by signed pressure, thermal, and load telemetry logs.',
    answerUr:
      'لاہور، اسلام آباد، راولپنڈی اور کراچی میں روزانہ صبح 8 سے رات 10 بجے تک فوری انجینئر ڈسپیچ دستیاب ہے۔ ہر مکمل کام کے ساتھ 12 تا 36 ماہ کی مصدقہ ورک مین شپ وارنٹی اور ٹیسٹ رپورٹس دی جاتی ہیں۔',
  },
];

export const FaqAccordion = ({ lang, onAskAi, onBookInspection }) => {
  const isUr = lang === 'ur';
  const prefersReduced = useReducedMotion();
  const [openIds, setOpenIds] = useState(['faq-3d']);

  const toggleItem = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allExpanded = openIds.length === FAQ_ITEMS.length;
  const toggleAll = () => {
    setOpenIds(allExpanded ? [] : FAQ_ITEMS.map((item) => item.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-neutral-300">
          <HelpCircle className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
          <span>
            {isUr
              ? 'کسی بھی سوال پر کلک کر کے تفصیلی انجینئرنگ جواب دیکھیں'
              : 'Select any inquiry below to expand technical answers and inspection standards.'}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="px-3.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] text-xs font-semibold text-[#1E312B] dark:text-[#EDF3F0] hover:border-[#0E6B53] transition-colors cursor-pointer whitespace-nowrap"
        >
          {allExpanded
            ? isUr
              ? 'سب بند کریں'
              : 'Collapse All'
            : isUr
              ? 'سب کھولیں'
              : 'Expand All'}
        </button>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openIds.includes(item.id);
          const panelId = `panel-${item.id}`;
          const question = isUr ? item.questionUr : item.question;
          const answer = isUr ? item.answerUr : item.answer;
          const tag = isUr ? item.tagUr : item.tag;

          return (
            <div
              key={item.id}
              className={`rounded-2xl border transition-colors ${
                isOpen
                  ? 'bg-white dark:bg-[#131F1B] border-[#0E6B53]/50 dark:border-[#5FD1B0]/40 shadow-xs'
                  : 'bg-white/90 dark:bg-[#131F1B]/85 border-neutral-200 dark:border-neutral-800 hover:border-[#0E6B53]/40'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-start cursor-pointer"
              >
                <div className="space-y-1">
                  <span className="font-mono text-[11px] font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                    {tag}
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#1E312B] dark:text-[#EDF3F0] leading-snug">
                    {question}
                  </h3>
                </div>

                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200 ${
                    isOpen
                      ? 'bg-[#0E6B53] text-white rotate-180'
                      : 'bg-[#F5F7F4] dark:bg-[#0D1714] text-slate-600 dark:text-neutral-300'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                    animate={prefersReduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 sm:px-6 pb-5 pt-1 border-t border-neutral-100 dark:border-neutral-800/80 space-y-4">
                      <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed pt-3">
                        {answer}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => onAskAi(question)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] text-xs font-medium text-[#1E312B] dark:text-white hover:border-[#0E6B53] transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#F4A93C]" aria-hidden="true" />
                          <span>{isUr ? 'اے آئی سے مزید پوچھیں' : 'Ask AI About This'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={onBookInspection}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isUr ? 'معائنہ بک کریں' : 'Book Site Inspection'}</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
