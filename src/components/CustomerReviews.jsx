import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, Loader2, MessageSquarePlus, ShieldCheck, Star, X } from 'lucide-react';
import { sahulatApi } from '../lib/sahulatApi';
import { useAuth } from '../context/AuthContext';

export const CustomerReviews = ({ lang, labels }) => {
  const isUr = lang === 'ur';
  const { token, user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ avgRating: 5.0, totalCount: 0, verifiedCount: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [filter, setFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [city, setCity] = useState('DHA Phase 6, Lahore');
  const [discipline, setDiscipline] = useState('Hybrid Solar & Smart Electrical');
  const [rating, setRating] = useState(5);
  const [trackingCode, setTrackingCode] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (user?.name && !reviewerName) {
      setReviewerName(user.name);
    }
    if (user?.area && city === 'DHA Phase 6, Lahore') {
      setCity(user.area);
    }
  }, [user?.name, user?.area]);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await sahulatApi.listReviews(filter);
      setReviews(Array.isArray(res.reviews) ? res.reviews : []);
      if (res.summary) {
        setSummary({
          avgRating: Number(res.summary.avgRating || 5.0),
          totalCount: Number(res.summary.totalCount || 0),
          verifiedCount: Number(res.summary.verifiedCount || 0),
        });
      }
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load customer reviews from MongoDB.'
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedNotice(false);

    const cleanName = reviewerName.trim().slice(0, 80);
    const cleanCity = city.trim().slice(0, 80) || 'Lahore';
    const cleanDiscipline = discipline.trim() || 'Whole-Residence Engineering Audit';
    const cleanComment = comment.trim().slice(0, 600);
    const numRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
    const cleanTrack = trackingCode.trim().toUpperCase();

    if (cleanName.length < 2 || cleanComment.length < 8) {
      setFormError(
        isUr
          ? 'براہ کرم اپنا نام اور کم از کم 8 حروف پر مشتمل تجربہ درج کریں۔'
          : 'Please enter your name and at least 8 characters describing your project experience.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await sahulatApi.createReview(
        {
          reviewerName: cleanName,
          city: cleanCity,
          discipline: cleanDiscipline,
          rating: numRating,
          trackingCode: cleanTrack,
          comment: cleanComment,
        },
        token
      );

      if (res.review) {
        setReviews((prev) => [res.review, ...prev]);
      } else {
        await fetchReviews();
      }
      if (res.summary) {
        setSummary({
          avgRating: Number(res.summary.avgRating || 5.0),
          totalCount: Number(res.summary.totalCount || 0),
          verifiedCount: Number(res.summary.verifiedCount || 0),
        });
      }

      setComment('');
      setTrackingCode('');
      setRating(5);
      setFormOpen(false);
      setSubmittedNotice(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save review to MongoDB.');
    } finally {
      setSubmitting(false);
    }
  };

  const { avgRating, totalCount } = summary;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-6 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-8">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold text-[#0E6B53] dark:text-[#5FD1B0] tabular-nums">
                {avgRating.toFixed(1)}
              </span>
              <span className="font-mono text-sm text-neutral-500 dark:text-neutral-400">/ 5.0</span>
            </div>
            <div className="flex items-center gap-1 mt-1" aria-label={`Rated ${avgRating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-4 h-4 ${
                    n <= Math.round(avgRating)
                      ? 'fill-[#F4A93C] text-[#F4A93C]'
                      : 'text-neutral-300 dark:text-neutral-700'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">{labels.avgLabel}</p>
          </div>

          <div className="h-12 w-px bg-neutral-200 dark:bg-neutral-800 hidden sm:block" />

          <div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#14231F] dark:text-white tabular-nums">
              {totalCount}
            </div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
              {labels.verifiedLabel}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-white dark:bg-[#1E312B] text-[#14231F] dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {isUr ? 'تمام آراء' : 'All Feedback'}
            </button>
            <button
              type="button"
              onClick={() => setFilter('verified')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filter === 'verified'
                  ? 'bg-white dark:bg-[#1E312B] text-[#14231F] dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {isUr ? 'مصدقہ کیو آر بکنگز' : 'QR-Verified Only'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormOpen((v) => !v);
            setSubmittedNotice(false);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer self-start lg:self-auto whitespace-nowrap"
        >
          {formOpen ? (
            <>
              <X className="w-4 h-4" aria-hidden="true" />
              <span>{labels.closeWriteBtn}</span>
            </>
          ) : (
            <>
              <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
              <span>{labels.writeBtn}</span>
            </>
          )}
        </button>
      </div>

      {submittedNotice && (
        <div className="rounded-xl p-3.5 bg-[#DDEFE6]/60 dark:bg-[#0E6B53]/20 border border-[#0E6B53]/30 flex items-center gap-2 text-xs sm:text-sm text-[#0E6B53] dark:text-[#5FD1B0]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {isUr
              ? 'آپ کا ریویو کامیابی سے مونگو ڈی بی میں محفوظ کر دیا گیا ہے۔ شکریہ!'
              : 'Your review has been saved to the Sahulat MongoDB database. Thank you!'}
          </span>
        </div>
      )}

      <AnimatePresence>
        {formOpen && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-2xl p-6 bg-white dark:bg-[#131F1B] border border-[#0E6B53]/40 dark:border-[#5FD1B0]/40 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[#14231F] dark:text-white">
                {isUr ? 'اپنے پروجیکٹ کا تجربہ شیئر کریں' : 'Share Your Engineering Experience'}
              </h3>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-neutral-500 dark:text-neutral-400 mr-1">
                  {isUr ? 'ریٹنگ:' : 'Rating:'}
                </span>
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    aria-label={`Rate ${starVal} stars`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        starVal <= rating
                          ? 'fill-[#F4A93C] text-[#F4A93C]'
                          : 'text-neutral-300 dark:text-neutral-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {formError && (
              <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  {isUr ? 'آپ کا نام' : 'Your Name'}
                </label>
                <input
                  type="text"
                  required
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Hamza & Sana Tariq"
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  {isUr ? 'علاقہ / شہر' : 'Neighborhood & City'}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  {isUr ? 'سروس / شعبہ' : 'Service Discipline'}
                </label>
                <select
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                >
                  <option>Hybrid Solar & Smart Electrical</option>
                  <option>Concealed Inverter HVAC</option>
                  <option>Pressurized Hydro-Manifold</option>
                  <option>Bespoke Joinery & Envelope</option>
                  <option>Biometric Access & Smart Telemetry</option>
                  <option>Thermal Roof Shield & Generator Enclosure</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  {isUr ? 'ٹریکنگ کوڈ (اختیاری)' : 'Tracking Code (Optional)'}
                </label>
                <input
                  type="text"
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                  placeholder="SHL-2041-K9M"
                  className="w-full font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                {isUr ? 'آپ کے تاثرات' : 'Project Feedback'}
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  isUr
                    ? 'انجینئرنگ معیار، وقت کی پابندی اور نتائج کے بارے میں لکھیں...'
                    : 'Describe diagnostic accuracy, site cleanliness, and system performance...'
                }
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? (isUr ? 'شائع ہو رہا ہے...' : 'Publishing...') : labels.submitBtn}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {loadError && (
        <div className="rounded-xl p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-700 dark:text-red-300">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={() => void fetchReviews()}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#131F1B] border border-red-200 dark:border-red-800 text-xs font-semibold cursor-pointer"
          >
            {isUr ? 'دوبارہ کوشش کریں' : 'Retry'}
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
          <Loader2 className="w-4 h-4 animate-spin text-[#0E6B53]" aria-hidden="true" />
          <span>{isUr ? 'مونگو ڈی بی سے ریویوز لوڈ ہو رہے ہیں...' : 'Loading verified reviews from MongoDB...'}</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <motion.article
              key={rev.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
              className="rounded-2xl p-6 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= rev.rating
                            ? 'fill-[#F4A93C] text-[#F4A93C]'
                            : 'text-neutral-300 dark:text-neutral-700'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  {rev.verifiedBooking && (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#0E6B53] dark:text-[#5FD1B0]">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isUr ? 'مصدقہ پروجیکٹ' : 'QR Verified'}</span>
                    </span>
                  )}
                </div>

                <p className="font-mono text-xs text-[#B67213] dark:text-[#F4A93C] mt-3">
                  {rev.discipline}
                </p>

                <p className="text-sm text-[#14231F] dark:text-[#EDF3F0] leading-relaxed mt-2">
                  “{isUr ? rev.commentUr : rev.comment}”
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-display font-bold text-[#14231F] dark:text-white">
                    {rev.reviewerName}
                  </p>
                  <p className="text-neutral-500 dark:text-neutral-400">{rev.city}</p>
                </div>
                <div className="text-end font-mono text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                  <div>{rev.projectRef}</div>
                  <div>{rev.createdAt}</div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
};
