import React, { useEffect, useRef, useState } from 'react';
import { Send, Loader2, Sparkles, X, MessageSquare, AlertCircle, CalendarCheck } from 'lucide-react';

const QUICK_PROMPTS = [
  'Scope an 8 kW hybrid solar & battery panel',
  'Why is my inverter AC cooling unevenly across rooms?',
  'Explain pressurized copper manifold benefits',
  'Estimate an annual preventive maintenance audit',
];

export const useSahulatAiChat = () => {
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      role: 'model',
      text: 'Welcome to Sahulat Technical Advisory. Describe your electrical, HVAC, plumbing, or architectural requirement and I will outline diagnostic steps, safety specifications, and realistic timelines.',
    },
  ]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    setError(null);
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const modelMsgId = `m-${Date.now() + 1}`;
    const nextHistory = [...messages, userMsg];

    setMessages([...nextHistory, { id: modelMsgId, role: 'model', text: '' }]);
    setIsStreaming(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          propertyContext: {
            propertyType: 'Residential & Studio',
            city: 'Pakistan Metro Regions',
          },
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed with status ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming response body unavailable.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const chunk of parts) {
          const line = chunk.trim();
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) continue;
          const parsed = JSON.parse(payloadStr);
          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.text) {
            accumulated += parsed.text;
            setMessages((prev) =>
              prev.map((m) => (m.id === modelMsgId ? { ...m, text: accumulated } : m))
            );
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI advisor.';
      setError(msg);
      setMessages((prev) => prev.filter((m) => !(m.id === modelMsgId && m.text === '')));
    } finally {
      setIsStreaming(false);
    }
  };

  return { messages, isStreaming, error, sendMessage };
};

export const AiConciergeSection = ({
  externalPrompt,
  onConsumeExternalPrompt,
  onBookInspection,
  chatState,
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);
  const { messages, isStreaming, error, sendMessage } = chatState;

  useEffect(() => {
    if (externalPrompt) {
      sendMessage(externalPrompt);
      onConsumeExternalPrompt();
    }
  }, [externalPrompt]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-4 rounded-2xl p-6 bg-[#14231F] dark:bg-[#131F1B] text-white border border-neutral-800 flex flex-col justify-between">
        <div>
          <span className="font-mono text-xs text-[#F4A93C]">
            Live Engineering Concierge
          </span>
          <h3 className="font-display text-2xl font-bold mt-2 leading-snug">
            Instant Technical Guidance & Scope Estimation
          </h3>
          <p className="text-sm text-white/75 mt-3 leading-relaxed">
            Consult the Sahulat Technical Advisor for load calculations, fault diagnostics, material specifications, or preventive maintenance scheduling in English or Urdu.
          </p>

          <div className="mt-6 space-y-2">
            <p className="text-xs font-medium text-white/60">Suggested Diagnostics</p>
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={isStreaming}
                onClick={() => sendMessage(qp)}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium bg-white/6 hover:bg-white/12 border border-white/10 text-white/90 transition-colors cursor-pointer disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-white/10">
          <button
            type="button"
            onClick={() => onBookInspection('General Engineering Inspection')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4A93C] text-[#14231F] hover:bg-[#e59828] text-xs font-bold transition-colors cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            <span>Schedule On-Site Engineer</span>
          </button>
        </div>
      </div>

      <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 flex flex-col h-[520px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
            <div>
              <span className="font-display font-bold text-sm text-[#1E312B] dark:text-[#EDF3F0] block leading-tight">
                How can I help you?
              </span>
              <span className="text-[11px] text-slate-500 dark:text-neutral-400">
                Sahulat Technical Advisor · English &amp; Urdu
              </span>
            </div>
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            MEP · Climate · Interiors
          </span>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#0E6B53] text-white'
                    : 'bg-[#F5F7F4] dark:bg-[#0D1714] text-[#14231F] dark:text-[#EDF3F0] border border-neutral-200/80 dark:border-neutral-800'
                }`}
              >
                {msg.text || (isStreaming ? 'Evaluating specifications...' : '')}
              </div>
            </div>
          ))}

          {error && (
            <div className="rounded-xl p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-800 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-3.5 border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about solar sizing, HVAC balancing, plumbing pressure, or cost estimates..."
            className="flex-1 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-4 py-2.5 text-sm text-[#14231F] dark:text-[#EDF3F0] placeholder:text-neutral-400 focus:outline-none focus:border-[#0E6B53]"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export const FloatingAiDrawer = ({ chatState, open, onToggle }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);
  const { messages, isStreaming, error, sendMessage } = chatState;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-1.5">
      {!open ? (
        <>
          <button
            type="button"
            onClick={() => onToggle(true)}
            className="px-3 py-1 rounded-lg bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-700 shadow-sm text-[11px] font-semibold text-[#1E312B] dark:text-[#EDF3F0] hover:border-[#0E6B53] transition-colors cursor-pointer"
          >
            How can I help you?
          </button>
          <button
            type="button"
            onClick={() => onToggle(true)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] text-white shadow-xl border border-white/10 text-xs sm:text-sm font-semibold transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#F4A93C]" aria-hidden="true" />
            <span>AI Advisor</span>
          </button>
        </>
      ) : (
        <div className="w-[min(390px,calc(100vw-2.5rem))] h-[480px] rounded-2xl bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-700 shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-[#14231F] text-white flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-mono text-[#5FD1B0]">
                How can I help you?
              </span>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F4A93C]" aria-hidden="true" />
                <span className="font-display font-bold text-sm">Sahulat AI Advisor</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close AI chat drawer"
              className="p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#0E6B53] text-white'
                      : 'bg-[#F5F7F4] dark:bg-[#0D1714] text-[#14231F] dark:text-[#EDF3F0] border border-neutral-200 dark:border-neutral-800'
                  }`}
                >
                  {m.text || (isStreaming ? 'Analyzing...' : '')}
                </div>
              </div>
            ))}
            {error && (
              <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 p-2.5 rounded-lg">
                {error}
              </p>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Sahulat AI..."
              className="flex-1 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-xs sm:text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
            />
            <button
              type="submit"
              disabled={isStreaming || !input.trim()}
              aria-label="Send message"
              className="p-2 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-50 text-white cursor-pointer"
            >
              {isStreaming ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
