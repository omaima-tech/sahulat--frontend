import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X
} from "lucide-react";
import { api } from "../lib/api";
import { UI_COPY } from "../lib/i18n";
const QUICK_PROMPTS_EN = [
  "Help me sign in or register an account",
  "How do I upload profile photo & documents to Cloudinary?",
  "Book Home, Health, Bills, or Tutoring service",
  "\u0627\u0631\u062F\u0648 \u0645\u06CC\u06BA \u0628\u062A\u0627\u0626\u06CC\u06BA \u06A9\u06C1 \u0628\u06A9\u0646\u06AF \u0627\u0648\u0631 QR \u0679\u0631\u06CC\u06A9\u0646\u06AF \u06A9\u06CC\u0633\u06D2 \u06A9\u0627\u0645 \u06A9\u0631\u062A\u06CC \u06C1\u06D2\u061F"
];
const QUICK_PROMPTS_UR = [
  "\u0644\u0627\u06AF \u0627\u0646 \u06CC\u0627 \u0646\u06CC\u0627 \u0627\u06A9\u0627\u0624\u0646\u0679 \u0628\u0646\u0627\u0646\u06D2 \u0645\u06CC\u06BA \u0645\u062F\u062F \u06A9\u0631\u06CC\u06BA",
  "\u067E\u0631\u0648\u0641\u0627\u0626\u0644 \u062A\u0635\u0648\u06CC\u0631 \u0627\u0648\u0631 \u062F\u0633\u062A\u0627\u0648\u06CC\u0632\u0627\u062A Cloudinary \u067E\u0631 \u06A9\u06CC\u0633\u06D2 \u0627\u067E \u0644\u0648\u0688 \u06A9\u0631\u06CC\u06BA\u061F",
  "\u06AF\u06BE\u0631\u06CC\u0644\u0648 \u0633\u0631\u0648\u0633\u060C \u0635\u062D\u062A\u060C \u0628\u0644 \u0627\u062F\u0627\u0626\u06CC\u06AF\u06CC \u06CC\u0627 \u0679\u06CC\u0648\u0634\u0646 \u06A9\u06CC\u0633\u06D2 \u0628\u06A9 \u06A9\u0631\u06CC\u06BA\u061F",
  "\u06A9\u06CC\u0648 \u0622\u0631 (QR) \u0631\u0633\u06CC\u062F \u0633\u06D2 \u0679\u0631\u06CC\u06A9\u0646\u06AF \u06A9\u06CC\u0633\u06D2 \u06C1\u0648\u062A\u06CC \u06C1\u06D2\u061F"
];
function AiPersonalAssistant({
  open,
  onOpenChange,
  user,
  language = "en",
  currentRoute,
  queuedPrompt,
  onExecuteAction
}) {
  const copy = UI_COPY[language];
  const isUr = language === "ur";
  const quickPrompts = isUr ? QUICK_PROMPTS_UR : QUICK_PROMPTS_EN;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const lastQueuedIdRef = useRef(null);
  const bottomRef = useRef(null);
  const sendPrompt = useCallback(
    async (rawText) => {
      const trimmed = rawText.trim();
      if (!trimmed || sending) return;
      setError(null);
      const userBubble = {
        id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        content: trimmed
      };
      const historyPayload = messages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content
      }));
      setMessages((prev) => [...prev, userBubble]);
      setInput("");
      setSending(true);
      try {
        const res = await api.askAssistant({
          message: trimmed,
          history: historyPayload,
          currentRoute
        });
        const botBubble = {
          id: `ast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          content: res.reply,
          actions: res.suggestedActions
        };
        setMessages((prev) => [...prev, botBubble]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to reach AI Personal Assistant right now."
        );
      } finally {
        setSending(false);
      }
    },
    [currentRoute, messages, sending]
  );
  useEffect(() => {
    if (!queuedPrompt) return;
    if (lastQueuedIdRef.current === queuedPrompt.id) return;
    lastQueuedIdRef.current = queuedPrompt.id;
    onOpenChange(true);
    void sendPrompt(queuedPrompt.text);
  }, [queuedPrompt, onOpenChange, sendPrompt]);
  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, sending, open]);
  const handleSubmit = (e) => {
    e.preventDefault();
    void sendPrompt(input);
  };
  return <>
      {
    /* Docked Launcher Card with Prominent Greeting */
  }
      {!open && <div className="fixed bottom-5 right-5 z-40">
          <button
    type="button"
    onClick={() => onOpenChange(true)}
    aria-label="Open AI Personal Assistant"
    className="group flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-left shadow-lg transition-all hover:border-teal-700 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
  >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-800 text-white transition-colors group-hover:bg-teal-900">
              <Sparkles className="h-5 w-5" />
            </span>
            <div className="pr-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-800">
                {copy.assistantSubtitle}
              </p>
              <p className="font-display text-sm font-semibold text-slate-900">
                {copy.assistantTitle}
              </p>
            </div>
          </button>
        </div>}

      {
    /* Expanded Assistant Panel */
  }
      {open && <aside
    aria-label="Sahulat AI Personal Assistant"
    className="fixed bottom-4 right-4 z-50 flex h-[min(600px,calc(100vh-2rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
  >
          {
    /* Top Greeting Banner */
  }
          <div className="border-b border-teal-900/20 bg-slate-900 px-5 py-4 text-white">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                    {copy.assistantSubtitle}
                  </p>
                  <h2 className="font-display text-lg font-semibold leading-tight text-white">
                    {copy.assistantTitle}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {user ? `${isUr ? "\u0644\u0627\u06AF \u0627\u0646 \u0635\u0627\u0631\u0641:" : "Signed in as"} ${user.name} (${user.role})` : isUr ? "\u0644\u0627\u06AF \u0627\u0646\u060C \u0627\u06A9\u0627\u0624\u0646\u0679\u060C \u06A9\u0644\u0627\u0624\u0688 \u067E\u0631\u0648\u0641\u0627\u0626\u0644\u060C \u062E\u062F\u0645\u0627\u062A \u0648 \u06A9\u06CC\u0648 \u0622\u0631 \u0679\u0631\u06CC\u06A9\u0646\u06AF" : "Login help, Cloudinary profile docs, booking & QR tracking"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && <button
    type="button"
    onClick={() => {
      setMessages([]);
      setError(null);
    }}
    title="Reset conversation"
    aria-label="Reset assistant conversation"
    className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
  >
                    <RotateCcw className="h-4 w-4" />
                  </button>}
                <button
    type="button"
    onClick={() => onOpenChange(false)}
    aria-label="Close AI Personal Assistant"
    className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
  >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {
    /* Conversation Stream */
  }
          <div className="flex-1 space-y-4 overflow-y-auto bg-[#F8FAFC] p-4">
            {messages.length === 0 ? <div className="space-y-4">
                <div dir={isUr ? "rtl" : "ltr"} className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">
                  <p className="font-semibold text-slate-900">
                    {isUr ? "\u0633\u06C1\u0648\u0644\u062A \u06A9\u06D2 \u0628\u0627\u0631\u06D2 \u0645\u06CC\u06BA \u06A9\u0686\u06BE \u0628\u06BE\u06CC \u067E\u0648\u0686\u06BE\u06CC\u06BA" : "Ask me anything about Sahulat"}
                  </p>
                  <p className="mt-1">{copy.assistantGreeting}</p>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {isUr ? "\u0641\u0648\u0631\u06CC \u0633\u0648\u0627\u0644\u0627\u062A" : "Quick Questions"}
                  </p>
                  <div className="space-y-2">
                    {quickPrompts.map((q) => <button
    key={q}
    type="button"
    disabled={sending}
    onClick={() => void sendPrompt(q)}
    className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left text-xs font-medium text-slate-800 transition-colors hover:border-teal-700 hover:bg-teal-50/40"
  >
                        <span className="flex items-center gap-2">
                          <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-teal-800" />
                          <span>{q}</span>
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </button>)}
                  </div>
                </div>
              </div> : messages.map((msg) => <div
    key={msg.id}
    className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
  >
                  <div
    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${msg.role === "user" ? "bg-teal-800 text-white" : "border border-slate-200 bg-white text-slate-800"}`}
  >
                    {msg.content}
                  </div>

                  {msg.role === "assistant" && msg.actions && msg.actions.length > 0 && <div className="mt-2 flex max-w-[92%] flex-wrap gap-1.5">
                      {msg.actions.map((action, idx) => <button
    key={`${msg.id}-act-${idx}`}
    type="button"
    onClick={() => onExecuteAction(action)}
    className="inline-flex items-center gap-1 rounded-md border border-teal-700 bg-teal-50 px-2.5 py-1.5 text-[11px] font-semibold text-teal-900 transition-colors hover:bg-teal-100"
  >
                          <span>{action.label}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>)}
                    </div>}
                </div>)}

            {sending && <div className="flex items-start">
                <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-500">
                  Thinking...
                </div>
              </div>}

            {error && <div
    role="alert"
    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
  >
                {error}
              </div>}

            <div ref={bottomRef} />
          </div>

          {
    /* Input Composer */
  }
          <form
    onSubmit={handleSubmit}
    className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
  >
            <input
    type="text"
    value={input}
    onChange={(e) => setInput(e.target.value)}
    placeholder={isUr ? "\u0644\u0627\u06AF \u0627\u0646\u060C \u0628\u06A9\u0646\u06AF\u060C \u0628\u0644\u060C \u0679\u06CC\u0648\u0634\u0646 \u06CC\u0627 \u067E\u0631\u0648\u0641\u0627\u0626\u0644 \u06A9\u06D2 \u0628\u0627\u0631\u06D2 \u0645\u06CC\u06BA \u067E\u0648\u0686\u06BE\u06CC\u06BA..." : "Ask in English or Urdu about login, services, Cloudinary..."}
    aria-label="Ask AI Personal Assistant"
    disabled={sending}
    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
  />
            <button
    type="submit"
    disabled={sending || !input.trim()}
    aria-label="Send question to AI Personal Assistant"
    className="inline-flex items-center justify-center rounded-lg bg-teal-800 p-2.5 text-white transition-colors hover:bg-teal-900 disabled:opacity-50"
  >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>}
    </>;
}
export {
  AiPersonalAssistant
};
