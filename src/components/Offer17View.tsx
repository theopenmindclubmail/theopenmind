import React, { useEffect, useState } from 'react';
import { Check, Clock, ShieldCheck } from 'lucide-react';
import { FUNNEL_CONFIG } from '../config/funnel';
import { appendAttributionParams, trackOfferView } from '../utils/tracking';
import type { AppView } from './Header';

interface Offer17ViewProps {
  leadFirstName?: string;
  leadEmail?: string;
  onNavigate: (view: AppView) => void;
}

const TIMER_STORAGE_KEY = 'aigrowth_offer17_deadline_v1';
const OFFER_DURATION_MS = 15 * 60 * 1000;

const PRO_OFFER_BULLETS = [
  'Βήμα-βήμα στήσιμο Ads Manager Beta στην Ελλάδα & χρέωσης (χωρίς να κάψεις το €15/ημέρα minimum).',
  'Πλήρης οδηγός ChatGPT Business Hub & Business Agents («Ask a question») με copy-paste ελληνικά Guidelines.',
  'Έτοιμος κώδικας robots.txt & JSON-LD Schema + προδιαγραφές Product Feed (για WooCommerce / Shopify).',
  'Στρατηγική GEO (AI Visibility) για να σε προτείνει το ChatGPT ΚΑΙ στους συνδρομητές Plus/Pro που δεν βλέπουν διαφημίσεις.',
  'Οδηγός OpenAI Pixel (oaiq) & διατήρησης του __oppref cookie — ώστε να μη χάνεται η μέτρηση μετατροπών.',
  '15+ Έτοιμα Ελληνικά Prompts, 5 Ελληνικά Σενάρια Κλάδων, 4 Video QR Walkthroughs & Checklist GDPR / EU AI Act.',
];

function getInitialRemainingSeconds(): number {
  if (typeof window === 'undefined') return 15 * 60;
  try {
    const raw = window.sessionStorage.getItem(TIMER_STORAGE_KEY);
    const now = Date.now();
    if (raw) {
      const deadline = Number(raw);
      if (Number.isFinite(deadline) && deadline > now) {
        return Math.max(0, Math.floor((deadline - now) / 1000));
      }
      if (Number.isFinite(deadline) && deadline <= now) {
        return 0;
      }
    }
    const nextDeadline = now + OFFER_DURATION_MS;
    window.sessionStorage.setItem(TIMER_STORAGE_KEY, String(nextDeadline));
    return 15 * 60;
  } catch {
    return 15 * 60;
  }
}

export const Offer17View: React.FC<Offer17ViewProps> = ({ leadFirstName, leadEmail, onNavigate }) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => getInitialRemainingSeconds());

  useEffect(() => {
    trackOfferView();
    window.scrollTo({ top: 0, behavior: 'auto' });

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const checkoutHref = appendAttributionParams(FUNNEL_CONFIG.SYSTEME_CHECKOUT_17_URL);

  return (
    <main className="bg-[#F8FAFC] pb-16">
      {/* 1. Top Confirmation Banner */}
      <div className="border-b border-emerald-200 bg-emerald-50">
        <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-3 text-center text-xs font-semibold text-[#0F223D] sm:text-sm">
          <span>
            ✓ Έτοιμο{leadFirstName ? `, ${leadFirstName}` : ''}! Το «ChatGPT Ads Blueprint | Free Edition» στάλθηκε στο
            email σου{leadEmail ? ` (${leadEmail})` : ''}. (Έλεγξε και τα Προσφορές/Spam).
          </span>
        </div>
      </div>

      {/* 2. 15-Minute Session Countdown Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs text-slate-700 sm:px-6">
          <span className="font-medium">
            Ειδική προσφορά γνωριμίας Pro Edition για νέα μέλη (17€ αντί 47€)
          </span>
          <div className="flex items-center gap-2 font-mono font-semibold text-[#0F223D] tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
            <span>
              Λήξη προσφοράς συνεδρίας: {minutes}:{seconds}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Pain-Point Bridge Offer Section */}
      <section className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 sm:pt-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-10">
          <div className="text-center">
            <p className="text-xs font-bold tracking-wide text-[#D97706]">
              CHATGPT ADS BLUEPRINT PRO EDITION • 18 ΣΕΛΙΔΕΣ + 4 VIDEO QR WALKTHROUGHS
            </p>
            <h1 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(1.65rem,3.6vw,2.6rem)] font-extrabold leading-[1.14] tracking-tight text-[#0F223D] text-balance">
              Μην μείνεις στο 33% που κολλάει στις «δοκιμές» — Πέρασε απόψε στο 1,7% που μετράει πραγματικό ROI.
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-slate-700 sm:text-base">
              Ο δωρεάν οδηγός σού δείχνει τι αλλάζει. Το{' '}
              <strong className="text-[#0F223D]">
                ChatGPT Ads Blueprint PRO Edition — CHATGPT ADS &amp; BUSINESS AGENTS BLUEPRINT (17€)
              </strong>{' '}
              σου δίνει όλο το πρακτικό σύστημα (18 σελίδες + 4 Video QR Walkthroughs) για να το στήσεις μόνος σου σε
              1 απόγευμα, χωρίς να πετάξεις budget σε λάθος tracking ή απορριφθείσες καμπάνιες.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: 3D Mockup Cover (Dark Navy + Gold Pro Edition) */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-[340px]">
                <div
                  aria-hidden="true"
                  className="absolute inset-y-2 -right-2.5 left-3 rounded-r-2xl border border-slate-300 bg-white shadow-md"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-y-1 -right-1 left-1.5 rounded-r-2xl border border-slate-200 bg-slate-100"
                />

                <div className="relative flex min-h-[400px] flex-col justify-between overflow-hidden rounded-2xl border border-amber-500/40 bg-[#0F223D] p-7 text-white shadow-[0_24px_48px_-16px_rgba(15,34,61,0.5)]">
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 to-transparent"
                  />

                  <div className="relative z-10 flex items-center justify-between border-b border-slate-700/80 pb-4">
                    <span className="text-[11px] font-bold tracking-wider text-[#D97706]">
                      PRO EDITION
                    </span>
                    <span className="text-[11px] font-medium text-slate-300">18 σελίδες • Δεκ. 2026</span>
                  </div>

                  <div className="relative z-10 my-5">
                    <svg
                      width="44"
                      height="44"
                      viewBox="0 0 44 44"
                      fill="none"
                      aria-hidden="true"
                      className="mb-5"
                    >
                      <rect width="44" height="44" rx="10" fill="#D97706" fillOpacity="0.18" />
                      <rect x="0.5" y="0.5" width="43" height="43" rx="9.5" stroke="#D97706" strokeOpacity="0.55" />
                      <path
                        d="M14 28L22 14L30 28H14Z"
                        stroke="#FBBF24"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <circle cx="22" cy="23.5" r="2.2" fill="#FBBF24" />
                    </svg>

                    <p className="text-xs font-bold tracking-wide text-[#D97706]">
                      ΠΛΗΡΗΣ ΟΔΗΓΟΣ ΕΦΑΡΜΟΓΗΣ 2026–2027
                    </p>
                    <h2 className="mt-2 font-display text-xl font-extrabold leading-tight tracking-tight text-white">
                      CHATGPT ADS &amp; BUSINESS AGENTS BLUEPRINT | PRO EDITION
                    </h2>
                    <p className="mt-3 text-xs leading-relaxed text-slate-300">
                      4 Video QR Walkthroughs · Templates · JSON-LD &amp; robots.txt · Pixel (__oppref)
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-slate-700/80 pt-4">
                    <span className="text-xs font-semibold text-white">{FUNNEL_CONFIG.BRAND.name}</span>
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-xs text-slate-400 line-through">47€</span>
                      <span className="font-display text-xl font-extrabold text-[#D97706]">17€</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 14-Day Money-Back Guarantee */}
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-[#0F223D]">Εγγύηση Επιστροφής Χρημάτων 14 Ημερών</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    Αν δεν μείνεις 100% ικανοποιημένος από την πρακτική αξία του Pro Edition, στείλε email στο{' '}
                    <span className="font-semibold text-[#0F223D]">{FUNNEL_CONFIG.BRAND.contactEmail}</span> εντός 14
                    ημερών για πλήρη επιστροφή χρημάτων.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Price Anchor + 6 Value Bullets + Primary CTA */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-baseline gap-3 border-b border-slate-200 pb-5">
                  <span className="text-lg font-semibold text-slate-400 line-through tabular-nums">47€</span>
                  <span className="font-display text-4xl font-extrabold tracking-tight text-[#0F223D] tabular-nums">
                    17€
                  </span>
                  <span className="text-sm font-bold text-[#D97706]">
                    Μόνο τώρα · Άμεση πρόσβαση εφάπαξ
                  </span>
                </div>

                <p className="mt-5 text-sm font-bold text-[#0F223D]">
                  Τι παίρνεις μέσα στο 18-σέλιδο Pro Edition Blueprint:
                </p>

                <ul className="mt-4 space-y-3.5">
                  {PRO_OFFER_BULLETS.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#059669] text-white">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm leading-relaxed text-slate-700">{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-4 border-t border-slate-200 pt-6">
                <a
                  href={checkoutHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[56px] w-full items-center justify-center rounded-xl bg-[#059669] px-6 py-4 text-center text-sm sm:text-base font-extrabold text-white hover:bg-[#047857] active:scale-[0.99] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
                >
                  ΑΠΟΚΤΗΣΕ ΤΟ PRO EDITION BLUEPRINT ΤΩΡΑ (17€) →
                </a>

                <p className="text-center text-xs text-slate-500">
                  Ασφαλής πληρωμή με κάρτα / Apple Pay / Google Pay · Άμεση παράδοση στο email σου
                </p>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => onNavigate('free-guide')}
                    className="cursor-pointer min-h-[44px] px-2 text-xs font-medium text-slate-600 underline underline-offset-4 hover:text-[#0F223D] sm:text-sm"
                  >
                    Όχι ευχαριστώ, θα ξεκινήσω μόνο με το Free Edition PDF →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
