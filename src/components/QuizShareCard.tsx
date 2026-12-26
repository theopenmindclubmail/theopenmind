import React, { useEffect, useRef, useState } from 'react';

interface QuizShareCardProps {
  score?: number;
  categoryLabel?: string;
}

const DEFAULT_ORIGIN = 'https://theopenmind.club';

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea fallback
    }
  }

  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.className = 'fixed -left-[9999px] top-0 h-0 w-0 opacity-0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const succeeded = document.execCommand('copy');
      document.body.removeChild(textarea);
      return succeeded;
    } catch {
      return false;
    }
  }

  return false;
}

export const QuizShareCard: React.FC<QuizShareCardProps> = ({ score, categoryLabel }) => {
  const [origin, setOrigin] = useState<string>(DEFAULT_ORIGIN);
  const [copied, setCopied] = useState<boolean>(false);
  const [linkedinHint, setLinkedinHint] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
    }

    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const hasScore = typeof score === 'number' && Number.isFinite(score);
  const shareUrl = `${origin}/?utm_source=share&utm_medium=referral&utm_campaign=quiz_score`;
  const shareMessage = hasScore
    ? `Έκανα το τεστ ετοιμότητας 30'' για ChatGPT Ads στην Ελλάδα και έπιασα ${score}/100! Δες αν επιτρέπεται ο δικός σου κλάδος εδώ: ${shareUrl}`
    : `Έκανα το τεστ ετοιμότητας 30'' για ChatGPT Ads στην Ελλάδα! Δες αν επιτρέπεται ο δικός σου κλάδος εδώ: ${shareUrl}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  const viberHref = `viber://forward?text=${encodeURIComponent(shareMessage)}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(shareMessage);
    if (!ok) return;

    setCopied(true);
    setLinkedinHint(false);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2500);
  };

  const handleLinkedInClick = () => {
    void copyTextToClipboard(shareMessage);
    setLinkedinHint(true);
  };

  return (
    <section
      aria-label="Μοιράσου το αποτέλεσμα του τεστ"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      {/* 1. Social Currency Result Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold tracking-wide text-[#059669]">
            ΜΟΙΡΑΣΟΥ ΤΟ ΑΠΟΤΕΛΕΣΜΑ ΣΟΥ
          </p>
          {hasScore ? (
            <p className="mt-1 font-display text-lg font-extrabold text-[#0E1F38] sm:text-xl">
              {categoryLabel ? `${categoryLabel} · ` : 'Σκορ Ετοιμότητας: '}
              <span className="text-[#059669] tabular-nums">{score}/100</span>
            </p>
          ) : (
            <p className="mt-1 font-display text-base font-extrabold text-[#0E1F38] sm:text-lg">
              Ολοκλήρωσα τον Έλεγχο Ετοιμότητας ChatGPT Ads (Ελλάδα)
            </p>
          )}
        </div>
        {hasScore && (
          <div className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 font-mono text-xl font-bold text-[#059669] tabular-nums">
            {score}/100
          </div>
        )}
      </div>

      {/* 2. Manual Bonus Hook Banner */}
      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
        <p className="font-display text-sm font-extrabold text-[#0E1F38] sm:text-base">
          Θέλεις τα 5 έτοιμα prompts για ChatGPT Ad Copy;
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
          Στείλε το τεστ 30&apos;&apos; σε 1 συνεργάτη ή φίλο εκτός κλάδου και απάντησε στο welcome email με ένα
          &quot;Το έστειλα!&quot; — σου στέλνω το bonus πακέτο αμέσως, δωρεάν.
        </p>
      </div>

      {/* 3. Message Preview Box */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
        <p className="mb-1 text-[11px] font-semibold text-slate-500">Προεπισκόπηση μηνύματος</p>
        <p className="break-words text-xs leading-relaxed text-slate-700 sm:text-sm">
          {shareMessage}
        </p>
      </div>

      {/* 4. 4 Share Buttons (2x2 mobile, 4-col desktop, inline SVGs) */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {/* WhatsApp */}
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[46px] min-w-0 items-center justify-center gap-2 rounded-xl bg-[#059669] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#047857] transition-colors sm:text-sm"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          <span className="truncate">WhatsApp</span>
        </a>

        {/* Viber */}
        <a
          href={viberHref}
          className="flex min-h-[46px] min-w-0 items-center justify-center gap-2 rounded-xl bg-[#0E1F38] px-3 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors sm:text-sm"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          <span className="truncate">Viber</span>
        </a>

        {/* LinkedIn */}
        <a
          href={linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleLinkedInClick}
          className="flex min-h-[46px] min-w-0 items-center justify-center gap-2 rounded-xl border border-[#0E1F38] bg-white px-3 py-2.5 text-xs font-bold text-[#0E1F38] hover:bg-slate-50 transition-colors sm:text-sm"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
          </svg>
          <span className="truncate">LinkedIn</span>
        </a>

        {/* Copy */}
        <button
          type="button"
          onClick={handleCopy}
          className={`cursor-pointer flex min-h-[46px] min-w-0 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
            copied
              ? 'border-[#10B981] bg-emerald-50 text-[#059669]'
              : 'border-slate-300 bg-white text-[#0E1F38] hover:bg-slate-50'
          }`}
        >
          {copied ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
          <span className="truncate">{copied ? 'Αντιγράφηκε ✓' : 'Αντιγραφή'}</span>
        </button>
      </div>

      {/* Subtle LinkedIn helper notice */}
      {linkedinHint && (
        <p
          role="status"
          className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-xs font-medium text-[#0E1F38]"
        >
          Το κείμενο αντιγράφηκε — κάνε επικόλληση (paste) στο post σου στο LinkedIn!
        </p>
      )}
    </section>
  );
};
