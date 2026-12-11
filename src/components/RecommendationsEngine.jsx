import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Box, Loader2, Sparkles, AlertCircle } from 'lucide-react';

export function RecommendationsEngine({
  onInspect3D,
  onDiscussInAi,
  onBookPackage,
}) {
  const [propertyType, setPropertyType] = useState('Modern Residence / Villa');
  const [areaSqFt, setAreaSqFt] = useState('2,500 – 4,500 sq ft');
  const [city, setCity] = useState('Lahore');
  const [primaryGoal, setPrimaryGoal] = useState('Lower Monthly Electricity & Cooling Load');
  const [budgetTier, setBudgetTier] = useState('Balanced Professional');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dossier, setDossier] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyType,
          areaSqFt,
          city,
          primaryGoal,
          budgetTier,
          occupants: '4–6 residents',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate personalized recommendations.');
      }
      setDossier(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI recommendation service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Property Profiler Form */}
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 rounded-2xl p-6 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 space-y-4"
      >
        <div>
          <span className="font-mono text-xs text-[#0E6B53] dark:text-[#5FD1B0]">
            AI Property Profiler
          </span>
          <h3 className="font-display text-xl font-bold text-[#14231F] dark:text-[#EDF3F0] mt-1">
            Configure Your Property Parameters
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Receive an engineering-grade maintenance and upgrade plan calibrated to your structure and climate.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div>
            <label
              htmlFor="rec-property"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              Property Type
            </label>
            <select
              id="rec-property"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
            >
              <option>Modern Residence / Villa</option>
              <option>Apartment / Penthouse</option>
              <option>Design Studio / Clinic</option>
              <option>Corporate Office Floor</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="rec-city"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              City / Climate Zone
            </label>
            <select
              id="rec-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
            >
              <option>Lahore</option>
              <option>Islamabad</option>
              <option>Karachi</option>
              <option>Rawalpindi</option>
              <option>Faisalabad</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="rec-area"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              Covered Area
            </label>
            <select
              id="rec-area"
              value={areaSqFt}
              onChange={(e) => setAreaSqFt(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
            >
              <option>1,000 – 2,200 sq ft</option>
              <option>2,500 – 4,500 sq ft</option>
              <option>5,000 – 9,000 sq ft</option>
              <option>10,000+ sq ft Commercial</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="rec-tier"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              Investment Scope
            </label>
            <select
              id="rec-tier"
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
            >
              <option>Essential Optimization</option>
              <option>Balanced Professional</option>
              <option>Comprehensive Retrofit</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="rec-goal"
            className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
          >
            Primary Engineering Objective
          </label>
          <select
            id="rec-goal"
            value={primaryGoal}
            onChange={(e) => setPrimaryGoal(e.target.value)}
            className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
          >
            <option>Lower Monthly Electricity & Cooling Load</option>
            <option>Uninterrupted Hybrid Solar & Battery Backup</option>
            <option>Preventive Plumbing, Pressure & Water Quality</option>
            <option>Acoustic Insulation & Interior Joinery Upgrade</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#0E6B53] text-white hover:bg-[#0A4D3C] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Analyzing Property Profile...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Generate Personalized Plan</span>
            </>
          )}
        </button>
      </form>

      {/* Personalized Recommendation Output Column */}
      <div className="lg:col-span-7 space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-2xl p-5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-red-900 dark:text-red-200">
                Recommendation Service Notice
              </p>
              <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 mt-1">{error}</p>
            </div>
          </div>
        )}

        {!dossier && !loading && !error && (
          <div className="rounded-2xl p-8 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800">
            <p className="font-mono text-xs text-[#0E6B53] dark:text-[#5FD1B0]">
              Ready for Assessment
            </p>
            <h4 className="font-display text-lg sm:text-xl font-bold text-[#14231F] dark:text-[#EDF3F0] mt-1">
              Your Custom Engineering Dossier Appears Here
            </h4>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2 leading-relaxed max-w-xl">
              Select your property type, climate zone, and operational objective on the left, then generate a prioritized three-part technical plan complete with timelines, estimated savings, and linked 3D assemblies.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800 text-xs">
              <div>
                <span className="text-neutral-500 dark:text-neutral-400 block">Output Format</span>
                <span className="font-semibold text-[#14231F] dark:text-[#EDF3F0] mt-0.5 block">
                  3 Ranked Interventions
                </span>
              </div>
              <div>
                <span className="text-neutral-500 dark:text-neutral-400 block">Cost Clarity</span>
                <span className="font-semibold text-[#14231F] dark:text-[#EDF3F0] mt-0.5 block">
                  PKR Estimates & Savings
                </span>
              </div>
              <div>
                <span className="text-neutral-500 dark:text-neutral-400 block">3D Linkage</span>
                <span className="font-semibold text-[#14231F] dark:text-[#EDF3F0] mt-0.5 block">
                  Direct System Inspection
                </span>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="rounded-2xl p-8 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="h-4 w-40 bg-neutral-200 dark:bg-neutral-800 rounded animate-pulse" />
            <div className="h-6 w-3/4 bg-neutral-200 dark:bg-neutral-800 rounded animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="h-32 bg-neutral-100 dark:bg-neutral-800/60 rounded-xl animate-pulse" />
              <div className="h-32 bg-neutral-100 dark:bg-neutral-800/60 rounded-xl animate-pulse" />
            </div>
          </div>
        )}

        {dossier && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {/* Executive Summary Strip */}
            <div className="rounded-2xl p-6 bg-[#14231F] dark:bg-[#162722] text-white border border-neutral-800">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <span className="font-mono text-xs text-[#F4A93C]">
                    Tailored Dossier · {city}
                  </span>
                  <p className="text-sm text-white/90 mt-1 leading-relaxed max-w-2xl">
                    {dossier.executiveSummary}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <div>
                  <span className="text-xs text-white/65 block">Projected Annual Utility Savings</span>
                  <span className="font-display text-lg font-bold text-[#5FD1B0] tabular-nums">
                    {dossier.projectedAnnualSavings}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-white/65 block">Recommended Audit Cadence</span>
                  <span className="font-display text-lg font-bold text-white">
                    {dossier.recommendedCadence}
                  </span>
                </div>
              </div>
            </div>

            {/* Recommendation Cards with kinetic hover shift */}
            <div className="space-y-3">
              {dossier.recommendations.map((rec, idx) => (
                <div
                  key={`${rec.serviceCode}-${idx}`}
                  className="group rounded-2xl p-5 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 hover:border-[#0E6B53] dark:hover:border-[#5FD1B0] transition-colors duration-200"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                        {rec.serviceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.category}</span>
                    </div>
                    <span className="font-mono font-semibold text-[#B67213] dark:text-[#F4A93C] tabular-nums">
                      {rec.impactMetric}
                    </span>
                  </div>

                  <h4 className="font-display text-lg font-bold text-[#14231F] dark:text-[#EDF3F0] mt-1.5 transition-transform duration-200 group-hover:translate-x-0.5">
                    {rec.title}
                  </h4>

                  <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
                    {rec.rationale}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3.5 border-t border-neutral-100 dark:border-neutral-800">
                    <div className="flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
                      <span>
                        Timeline: <strong className="text-[#14231F] dark:text-[#EDF3F0]">{rec.estimatedTimeline}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Budget: <strong className="text-[#14231F] dark:text-[#EDF3F0]">{rec.estimatedInvestment}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspect3D(rec.modelId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 text-[#14231F] dark:text-[#EDF3F0] hover:border-[#0E6B53] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Box className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                        <span>3D View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDiscussInAi(`Discuss recommendation: ${rec.title} (${rec.category})`)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 text-[#14231F] dark:text-[#EDF3F0] hover:border-[#0E6B53] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Ask AI</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookPackage(rec.title)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0E6B53] text-white hover:bg-[#0A4D3C] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Book</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
