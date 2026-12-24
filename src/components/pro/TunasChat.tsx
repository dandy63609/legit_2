"use client";

import React, { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useApp } from "@/context/AppContext";
import {
  askTunas,
  DAILY_QUESTION_LIMIT,
  loadChat,
  MAX_QUESTION_LENGTH,
  proErrorText,
  type ChatMessage,
} from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

const STARTERS: BilingualText[] = [
  {
    id: "Apa langkah pertamaku semester ini?",
    en: "What should I do first this semester?",
  },
  {
    id: "Portofolio seperti apa yang perlu kusiapkan?",
    en: "What kind of portfolio should I prepare?",
  },
  {
    id: "Bagaimana cara mencari tempat magang yang pas?",
    en: "How do I find the right internship?",
  },
];

export function TunasChat({
  userId,
  fill = false,
}: {
  userId: string;
  /** Fill the parent (the dashboard drawer) instead of being a card of its own. */
  fill?: boolean;
}) {
  const { locale } = useApp();
  const isId = locale === "id";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<BilingualText | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    loadChat(userId)
      .then((history) => active && setMessages((now) => [...history, ...now]))
      .catch((e) => active && setError(proErrorText(e)));
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    const log = logRef.current;
    log?.scrollTo({ top: log.scrollHeight });
  }, [messages, busy]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    setBusy(true);
    setError(null);
    setDraft("");
    setMessages((m) => [...m, { role: "user", content: question }]);
    try {
      const reply = await askTunas(question);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (e) {
      // Put the question back so it can be sent again
      setMessages((m) => m.slice(0, -1));
      setDraft(question);
      setError(proErrorText(e));
    }
    setBusy(false);
  };

  return (
    <section
      aria-labelledby="tanya-tunas"
      className={`flex flex-col overflow-hidden bg-light-surface ${
        fill ? "min-h-0 flex-1" : "h-[600px] max-h-[80vh] rounded-2xl border border-light-outline-variant"
      }`}
    >
      <div className="flex items-center gap-3 border-b border-light-outline-variant px-5 py-4">
        <img
          src="/images/tunas-avatar.png"
          alt=""
          className="h-10 w-10 rounded-full bg-tunas-cream object-contain p-0.5"
        />
        <div>
          <h2 id="tanya-tunas" className="font-headline text-title-lg text-light-on-surface">
            {isId ? "Tanya Tunas" : "Ask Tunas"}
          </h2>
          <p className="text-label-sm text-light-on-surface-variant">
            {isId
              ? `Chatbot AI, ${DAILY_QUESTION_LIMIT} pertanyaan per hari`
              : `AI chatbot, ${DAILY_QUESTION_LIMIT} questions a day`}
          </p>
        </div>
      </div>

      <div
        ref={logRef}
        role="log"
        tabIndex={0}
        aria-label={isId ? "Percakapan" : "Conversation"}
        className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 py-4"
      >
        {messages.length === 0 && !busy && (
          <div className="flex flex-col items-start gap-2">
            <p className="text-body-sm text-light-on-surface-variant">
              {isId ? "Mulai dari salah satu ini:" : "Start with one of these:"}
            </p>
            {STARTERS.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => send(q[locale])}
                className="rounded-2xl border border-light-outline-variant px-4 py-2 text-left text-body-sm text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low"
              >
                {q[locale]}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <p
            key={i}
            className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-body-sm ${
              m.role === "user"
                ? "self-end bg-light-primary text-light-on-primary"
                : "self-start bg-light-surface-container-low text-light-on-surface"
            }`}
          >
            {m.content}
          </p>
        ))}
        {busy && (
          <p className="self-start text-body-sm text-light-on-surface-variant">
            {isId ? "Tunas sedang mengetik..." : "Tunas is typing..."}
          </p>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(draft);
        }}
        className="flex flex-col gap-2 border-t border-light-outline-variant p-4"
      >
        {error && (
          <p role="alert" className="text-body-sm text-red-700">
            {error[locale]}
          </p>
        )}
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={MAX_QUESTION_LENGTH}
            aria-label={isId ? "Pertanyaanmu" : "Your question"}
            placeholder={isId ? "Tulis pertanyaanmu" : "Type your question"}
            className="min-w-0 flex-1 rounded-full border border-light-outline-variant bg-light-background px-4 py-2.5 text-base text-light-on-surface sm:text-sm"
          />
          <button
            type="submit"
            disabled={busy || !draft.trim()}
            aria-label={isId ? "Kirim" : "Send"}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container disabled:opacity-40"
          >
            <Icon name="arrow_upward" size={18} />
          </button>
        </div>
        <p className="text-label-sm text-light-on-surface-variant">
          {isId
            ? "Pertanyaanmu diproses layanan AI pihak ketiga. Jangan tulis data pribadi atau rincian kasus nyata."
            : "Your questions are processed by a third-party AI service. Don't share personal data or real case details."}
        </p>
      </form>
    </section>
  );
}
