import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Lock,
  AlertTriangle,
  X,
} from 'lucide-react';
import { FUNNEL_CONFIG } from '../config/funnel';
import { QUIZ_STEPS, evaluateReadiness, type QuizAnswers } from '../data/quizData';
import { getStoredOppref, trackLeadConversion } from '../utils/tracking';
import type { AppView } from './Header';

interface LandingViewProps {
  onNavigate: (view: AppView, anchorId?: string) => void;
  onLeadCaptured: (payload: {
    firstName: string;
    email: string;
    score: number;
    categoryLabel: string;
    modeUsed: 'form_post' | 'api' | 'demo';
  }) => void;
}

const PARADOX_STATS = [
  {
    metric: '18,4%',
    label: 'Χρήση AI στην Ελλάδα',
    source: 'Eurostat, Δεκέμβριος 2026',
    description:
      'των ελληνικών επιχειρήσεων (10+ εργαζομένων) χρησιμοποιεί AI σήμερα — έναντι 32,5% στην ΕΕ (Eurostat, Δεκέμβριος 2026). Πάνω από 8 στις 10 μένουν ακόμη έξω.',
    tone: 'navy' as const,
  },
  {
    metric: '33% σε «δοκιμές»',
    label: 'Κολλημένες στο Πιλοτικό',
    source: 'Grant Thornton – ΟΠΑ 2026',
    description:
      'Ενώ το 53% πειραματίζεται με Generative AI, το 33% έχει κολλήσει στο πιλοτικό στάδιο και μόλις το 12% το αξιοποιεί παραγωγικά (Grant Thornton – ΟΠΑ 2026).',
    tone: 'gold' as const,
  },
  {
    metric: 'Μόλις 1,7%',
    label: 'Μετρήσιμο ROI',
    source: 'Έλλειψη δεικτών KPI (63%)',
    description: 'καταγράφει μετρήσιμο αποτέλεσμα (ROI), επειδή το 63% δεν έχει ορίσει κανέναν δείκτη KPI.',
    tone: 'emerald' as const,
  },
];

const FREE_GUIDE_BULLETS = [
  'ChatGPT Ads vs ChatGPT Copywriting: Η κρίσιμη διαφορά ανάμεσα στη νέα διαφημιστική πλατφόρμα της OpenAI (ads.openai.com) και στην απλή συγγραφή κειμένων.',
  'Τα 5 «Μυστικά» που δεν λέει κανείς: Γιατί οι διαφημίσεις φαίνονται μόνο σε Free/Go χρήστες, πώς στοχεύει η συνάφεια της συζήτησης (χωρίς keywords!) και ποιο είναι το πραγματικό ελάχιστο budget στην Ευρώπη.',
  'Επιλεξιμότητα στην Ελλάδα & Χάρτης Κλάδων: Πού επιτρέπονται οι διαφημίσεις (E-shops, Online Υπηρεσίες, B2B) και ποιοι κλάδοι έχουν περιορισμούς στην ΕΕ — ώστε να μην πετάξεις budget σε απορριφθείσες καμπάνιες.',
  'Τι είναι οι Sponsored Business Agents («Ask a question»): Πώς οι επιχειρήσεις απαντούν μέσα στο ChatGPT πριν φέρουν τον πελάτη στη σελίδα τους.',
  'Έτοιμο Prompt + 10-Point Checklist Εκκίνησης: Όλα όσα πρέπει να έχεις ετοιμάσει στη landing page, στη μέτρηση και στα νομικά (GDPR) πριν πατήσεις «Launch».',
];

const FOR_YOU_ITEMS = [
  'Έχεις E-shop, online υπηρεσία, B2B επιχείρηση ή επαγγελματικό γραφείο και θέλεις να προλάβεις το νέο κύμα προβολής.',
  'Θέλεις να καταλάβεις πώς αξιοποιείς γρήγορα την τεχνολογία AI με μετρήσιμο ROI (όχι αόριστη θεωρία).',
  'Προτιμάς ξεκάθαρη, ρεαλιστική ενημέρωση χωρίς ψεύτικες υποσχέσεις.',
];

const NOT_FOR_YOU_ITEMS = [
  'Ψάχνεις «μαγικό κουμπί» για πλουτισμό χωρίς δουλειά ή προσφορά.',
  'Δεν σκοπεύεις να αξιολογήσεις ή να βελτιώσεις τη σελίδα και το μήνυμά σου.',
];

const FAQ_ITEMS = [
  {
    q: 'Είναι όντως δωρεάν ο οδηγός;',
    a: 'Ναι, 100% δωρεάν. Θα λάβεις το PDF αμέσως στο email σου (έλεγξε και τον φάκελο Προσφορές/Spam αν δεν το δεις σε 2 λεπτά).',
  },
  {
    q: 'Χρειάζεται να ξέρω προγραμματισμό ή να έχω δαπανήσει χρήματα σε διαφημίσεις;',
    a: 'Όχι. Ο οδηγός εξηγεί με απλά ελληνικά πώς λειτουργεί το νέο περιβάλλον και τι προετοιμασία χρειάζεται πριν επενδύσεις ούτε 1€.',
  },
  {
    q: 'Ισχύει το ChatGPT Ads στην Ελλάδα;',
    a: 'Ναι, η Ελλάδα περιλαμβάνεται επίσημα στις χώρες με self-service πρόσβαση στο ads.openai.com (υπό τους κανόνες και τις κατηγορίες πολιτικής της OpenAI).',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate, onLeadCaptured }) => {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [skippedToForm, setSkippedToForm] = useState<boolean>(false);

  // Lead form state
  const [firstName, setFirstName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [gdprAccepted, setGdprAccepted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Hidden iframe form for client-safe Systeme.io Free Plan direct POST (no tags attached)
  const hiddenFormRef = useRef<HTMLFormElement | null>(null);

  const currentStep = QUIZ_STEPS[stepIndex];
  const evaluation = useMemo(() => evaluateReadiness(answers), [answers]);
  const progressPercent =
    quizCompleted || skippedToForm ? 100 : Math.round(((stepIndex + 1) / QUIZ_STEPS.length) * 100);

  const scrollToQuiz = () => {
    const el = document.getElementById('readiness-quiz');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSkipToForm = () => {
    setSkippedToForm(true);
    setFormError(null);
    window.setTimeout(() => {
      const formEl = document.getElementById('optin-form-card');
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const inputEl = document.getElementById('lead-first-name');
      if (inputEl instanceof HTMLInputElement) {
        inputEl.focus({ preventScroll: true });
      }
    }, 60);
  };

  const handleSelectOption = (value: string) => {
    const step = QUIZ_STEPS[stepIndex];
    const updated: QuizAnswers = {
      ...answers,
      [step.id]: value,
    };
    setAnswers(updated);

    if (stepIndex < QUIZ_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      setQuizCompleted(true);
      setSkippedToForm(false);
    }
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setStepIndex(0);
    setQuizCompleted(false);
    setSkippedToForm(false);
    setFormError(null);
  };

  const shouldUseFormPost =
    (FUNNEL_CONFIG.SYSTEME_MODE === 'form_post' || FUNNEL_CONFIG.SYSTEME_MODE === 'auto') &&
    FUNNEL_CONFIG.SYSTEME_FORM_ACTION_URL.trim().startsWith('https://');

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = firstName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setFormError('Συμπλήρωσε το μικρό σου όνομα (τουλάχιστον 2 χαρακτήρες).');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setFormError('Παρακαλούμε έλεγξε ότι το email σου είναι έγκυρο.');
      return;
    }

    if (!gdprAccepted) {
      setFormError('Απαιτείται η αποδοχή της Πολιτικής Απορρήτου για να σου στείλουμε το PDF.');
      return;
    }

    setIsSubmitting(true);

    try {
      let modeUsed: 'form_post' | 'api' | 'demo' = 'demo';

      if (shouldUseFormPost && hiddenFormRef.current) {
        hiddenFormRef.current.submit();
        modeUsed = 'form_post';
        await new Promise((resolve) => setTimeout(resolve, 450));
      } else {
        try {
          const response = await fetch('/api/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              first_name: trimmedName,
              email: trimmedEmail,
              gdpr_consent: gdprAccepted,
              oppref: getStoredOppref(),
            }),
          });

          const data = (await response.json().catch(() => ({}))) as {
            ok?: boolean;
            mode?: 'api' | 'demo';
            error?: string;
          };

          if (response.ok && data.ok) {
            modeUsed = data.mode === 'api' ? 'api' : 'demo';
          } else if (response.status === 400 && data.error) {
            throw new Error(data.error);
          } else {
            modeUsed = 'demo';
          }
        } catch (fetchErr) {
          if (fetchErr instanceof Error && fetchErr.message.includes('Παρακαλούμε')) {
            throw fetchErr;
          }
          modeUsed = 'demo';
        }
      }

      const finalScore = quizCompleted ? evaluation.score : 78;
      const finalCategory = quizCompleted ? evaluation.categoryLabel : 'Ελληνική Επιχείρηση';

      trackLeadConversion({
        category: finalCategory,
        score: finalScore,
      });

      onLeadCaptured({
        firstName: trimmedName,
        email: trimmedEmail,
        score: finalScore,
        categoryLabel: finalCategory,
        modeUsed,
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Αδυναμία σύνδεσης. Παρακαλούμε δοκίμασε ξανά σε λίγο.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const showOptInForm = quizCompleted || skippedToForm;

  return (
    <main>
      {/* ΕΝΟΤΗΤΑ 1: Above The Fold (Hero Section) */}
      <section className="overflow-x-clip border-b border-slate-200/80 bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-wide text-[#059669]">
                ΔΩΡΕΑΝ ΟΔΗΓΟΣ ΕΛΛΗΝΙΚΗΣ ΑΓΟΡΑΣ • ΕΝΗΜΕΡΩΣΗ ΔΕΚΕΜΒΡΙΟΣ 2026
              </p>

              <h1 className="mt-4 font-display text-[clamp(1.85rem,3.8vw,3.05rem)] font-extrabold leading-[1.12] tracking-tight text-[#0F223D] text-balance">
                Οι Διαφημίσεις ΜΕΣΑ στο ChatGPT Είναι Τώρα Ανοιχτές στην Ελλάδα. Πώς Αξιοποιείς το Νέο Κύμα Προβολής
                Πριν Γεμίσει η Αγορά;
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
                Κατέβασε δωρεάν τον πρακτικό ελληνικό οδηγό «ChatGPT Ads Blueprint: Η Νέα Εποχή της Διαφήμισης» (+ το
                προαιρετικό τεστ ετοιμότητας 30&apos;&apos;) και μάθε τι ισχύει στ&apos; αλήθεια, ποιοι κλάδοι
                επιτρέπονται στην Ελλάδα και πώς στήνεις μετρήσιμο προβάδισμα μέσα σε λίγες ημέρες — όχι σε μήνες.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={scrollToQuiz}
                  className="cursor-pointer inline-flex min-h-[54px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#059669] px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-[#047857] active:scale-[0.99] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
                >
                  <span>ΚΑΝΕ ΤΟ ΤΕΣΤ 30&apos;&apos; &amp; ΠΑΡΕ ΤΟ ΔΩΡΕΑΝ PDF →</span>
                </button>
                <p className="mt-3 text-xs font-medium text-slate-600">
                  100% Δωρεάν • Άμεση παράδοση στο email σου • Χωρίς τεχνικές γνώσεις ή κώδικα
                </p>
              </div>
            </div>

            {/* Right Uploaded 3D Book Mockup + Inner Checklist Preview Teaser */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="relative w-full max-w-[420px] sm:pb-16">
                <img
                  src="/assets/aistudio/Generated_Image_December_26__2026_-_2_48PM_125d7d4d.png"
                  alt="ChatGPT Ads Blueprint | Free Edition — Η Νέα Εποχή της Διαφήμισης (The Open Mind Club)"
                  referrerPolicy="no-referrer"
                  className="relative z-10 block h-auto w-full rounded-2xl shadow-[0_20px_48px_-24px_rgba(15,34,61,0.2)]"
                />

                {/* Tilted inner-page teaser card (Checklist preview) */}
                <div
                  aria-label="Προεπισκόπηση εσωτερικής σελίδας: 10-Point Checklist Εκκίνησης"
                  className="relative z-20 mx-auto -mt-12 w-[88%] rotate-1 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_-16px_rgba(15,34,61,0.22)] sm:absolute sm:bottom-0 sm:right-2 sm:mx-0 sm:mt-0 sm:w-[270px] sm:rotate-2"
                >
                  <p className="text-[10px] font-bold tracking-wider text-[#059669]">
                    ΜΕΣΑ ΣΤΟΝ ΟΔΗΓΟ • ΠΡΟΕΠΙΣΚΟΠΗΣΗ
                  </p>
                  <p className="mt-1 font-display text-sm font-extrabold text-[#0F223D]">
                    10-Point Checklist Εκκίνησης
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs font-medium text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" aria-hidden="true" />
                      <span>Landing Page &amp; Καθαρή Προσφορά</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" aria-hidden="true" />
                      <span>Tracking (oaiq) &amp; KPIs</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" aria-hidden="true" />
                      <span>GDPR &amp; Νομική Ετοιμότητα</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" aria-hidden="true" />
                      <span>Επιλεξιμότητα Κλάδου (Ελλάδα)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ΕΝΟΤΗΤΑ 2: Το «Ελληνικό Παράδοξο» (Pain-Point Hook Section) */}
      <section id="greek-paradox" className="scroll-mt-20 border-b border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-wide text-[#D97706]">
              ΤΟ «ΕΛΛΗΝΙΚΟ ΠΑΡΑΔΟΞΟ» • ΔΕΚΕΜΒΡΙΟΣ 2026
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F223D] sm:text-3xl text-balance">
              Γιατί αυτή είναι η πιο καθαρή ευκαιρία προβαδίσματος για το 2026–2027
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              Σήμερα δεν κερδίζει η μεγαλύτερη επιχείρηση — κερδίζει η πιο γρήγορη. Οι απαιτήσεις των πελατών αλλάζουν
              και όλο και περισσότεροι αναζητούν λύσεις, προϊόντα και παρόχους ρωτώντας απευθείας το ChatGPT. Κι όμως,
              δες τι συμβαίνει αυτή τη στιγμή στην Ελλάδα:
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PARADOX_STATS.map((card) => (
              <article
                key={card.metric}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{card.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{card.source}</span>
                  </div>
                  <p
                    className={`mt-3 font-display text-3xl font-extrabold tracking-tight tabular-nums ${
                      card.tone === 'gold'
                        ? 'text-[#D97706]'
                        : card.tone === 'emerald'
                          ? 'text-[#059669]'
                          : 'text-[#0F223D]'
                    }`}
                  >
                    {card.metric}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{card.description}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Bottom Takeaway Box */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-[#0F223D] p-5 text-white sm:p-6">
            <p className="text-sm leading-relaxed text-slate-100 sm:text-base">
              Η διαφορά ανάμεσα στο να χάνεις χρόνο σε «δοκιμές» και στο να φέρνεις πελάτες είναι ένα καθαρό σύστημα.
              Αυτός ο οδηγός φτιάχτηκε για να σε βάλει γρήγορα μπροστά από την αγορά, με ειλικρίνεια και μετρήσιμα
              βήματα.
            </p>
          </div>
        </div>
      </section>

      {/* ΕΝΟΤΗΤΑ 3: Τι θα ανακαλύψεις μέσα στο Δωρεάν PDF */}
      <section id="guide-contents" className="scroll-mt-20 border-b border-slate-200 bg-[#F8FAFC] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-bold tracking-wide text-[#059669]">
              ΜΕΣΑ ΣΤΙΣ 9 ΣΕΛΙΔΕΣ ΤΟΥ FREE EDITION
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F223D] sm:text-3xl text-balance">
              Τι περιλαμβάνει ο Δωρεάν Οδηγός (ChatGPT Ads Blueprint | Free Edition)
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
            <ul className="space-y-4">
              {FREE_GUIDE_BULLETS.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#059669]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm leading-relaxed text-slate-700 sm:text-base">{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ΕΝΟΤΗΤΑ 4: Σε ποιον απευθύνεται (Φίλτρο Ποιότητας — 2 Columns) */}
      <section className="border-b border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold tracking-wide text-[#0F223D]">ΦΙΛΤΡΟ ΠΟΙΟΤΗΤΑΣ</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F223D] sm:text-3xl">
              Σε ποιον απευθύνεται αυτός ο οδηγός
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Left Card: For you */}
            <div className="rounded-2xl border border-emerald-200 bg-[#F8FAFC] p-6 sm:p-7">
              <h3 className="font-display text-lg font-extrabold text-[#0F223D]">
                ✓ Αυτός ο οδηγός είναι για σένα αν:
              </h3>
              <ul className="mt-4 space-y-3">
                {FOR_YOU_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Card: Not for you */}
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7">
              <h3 className="font-display text-lg font-extrabold text-[#0F223D]">
                ✕ Μην τον κατεβάσεις αν:
              </h3>
              <ul className="mt-4 space-y-3">
                {NOT_FOR_YOU_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ΕΝΟΤΗΤΑ 5: Διαδραστικό Τεστ Ετοιμότητας (30'') + Φόρμα Λήψης (Systeme.io) */}
      <section id="readiness-quiz" className="scroll-mt-20 border-b border-slate-200 bg-[#F8FAFC] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold tracking-wide text-[#059669]">
              ΒΗΜΑ ΠΡΟΣ ΒΗΜΑ • ΠΡΟΑΙΡΕΤΙΚΟ ΤΕΣΤ 30&apos;&apos; + ΔΩΡΕΑΝ PDF
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F223D] sm:text-3xl text-balance">
              Έλεγχος Ετοιμότητας ChatGPT Ads — 30&apos;&apos;
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Δες αμέσως τι ισχύει για τον δικό σου κλάδο στην Ελλάδα (Δεκέμβριος 2026) και κατέβασε το Free Edition
              PDF.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
            {/* Progress & Quick Skip Bar */}
            <div className="mb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
                <span>
                  {showOptInForm
                    ? quizCompleted
                      ? 'Ολοκλήρωση Ελέγχου — Αποτέλεσμα & Λήψη PDF'
                      : 'Άμεση Λήψη Δωρεάν Οδηγού PDF'
                    : `Βήμα ${currentStep.stepNumber} από ${QUIZ_STEPS.length}`}
                </span>
                <div className="flex items-center gap-3">
                  {!showOptInForm && (
                    <button
                      type="button"
                      onClick={handleSkipToForm}
                      className="cursor-pointer inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:text-[#047857] underline underline-offset-4"
                    >
                      <span>Ή πήγαινε απευθείας στη φόρμα λήψης</span>
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <span className="font-mono tabular-nums text-[#0F223D]">{progressPercent}%</span>
                </div>
              </div>

              <div
                className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full origin-left rounded-full bg-[#059669] transition-transform duration-200 ease-out"
                  style={{ transform: `scaleX(${progressPercent / 100})` }}
                />
              </div>
            </div>

            {!showOptInForm ? (
              /* 4-STEP DIAGNOSTIC QUIZ */
              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-[#0F223D] sm:text-2xl">
                  {currentStep.question}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{currentStep.subtitle}</p>

                <div className="mt-6 grid grid-cols-1 gap-3">
                  {currentStep.options.map((option) => {
                    const isSelected = answers[currentStep.id] === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleSelectOption(option.value)}
                        className={`cursor-pointer group flex min-h-[60px] w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] ${
                          isSelected
                            ? 'border-[#059669] bg-emerald-50/60'
                            : 'border-slate-200 bg-white hover:border-[#0F223D]/40 hover:bg-slate-50/80'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="block text-sm font-semibold text-[#0F223D] sm:text-base">
                            {option.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-slate-600">{option.hint}</span>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-slate-400 group-hover:translate-x-0.5 group-hover:text-[#059669] transition-transform"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                {stepIndex > 0 && (
                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                      className="cursor-pointer inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F223D]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Προηγούμενη ερώτηση</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="cursor-pointer text-xs font-medium text-slate-500 hover:text-[#0F223D]"
                    >
                      Επαναφορά
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* DIAGNOSTIC SCORE (IF QUIZ COMPLETED) + EXACT OPT-IN FORM CARD */
              <div className="space-y-6">
                {quizCompleted ? (
                  <div className="space-y-4 border-b border-slate-200 pb-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                          <span>{evaluation.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>Δεκέμβριος 2026</span>
                        </div>
                        <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F223D]">
                          Το Προσωπικό σου Αποτέλεσμα Ετοιμότητας
                        </h3>
                      </div>

                      <div className="flex items-baseline gap-2 rounded-xl bg-[#0F223D] px-5 py-3 text-white shrink-0">
                        <span className="font-mono text-3xl font-semibold tabular-nums text-emerald-400">
                          {evaluation.score}%
                        </span>
                        <span className="text-xs text-slate-300">Ετοιμότητα</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                      {evaluation.eligibilityTone === 'restricted' ? (
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" aria-hidden="true" />
                      )}
                      <div>
                        <p className="text-xs font-bold text-[#0F223D]">{evaluation.eligibilityBadge}</p>
                        <p className="mt-1 text-sm font-semibold text-[#0F223D]">{evaluation.headline}</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{evaluation.summary}</p>
                        <p className="mt-2 text-xs font-medium text-slate-600">{evaluation.policyNote}</p>
                      </div>
                    </div>

                    {/* Blurred full 3-step roadmap */}
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="select-none blur-[5px] opacity-60 pointer-events-none" aria-hidden="true">
                        <p className="font-display text-sm font-bold text-[#0F223D]">
                          Εξατομικευμένα Βήματα Εφαρμογής:
                        </p>
                        <ul className="mt-2 space-y-1 text-sm text-slate-700">
                          {evaluation.immediateFocus.map((item, i) => (
                            <li key={i}>
                              0{i + 1}. {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="mt-3 text-xs font-semibold text-[#059669]">
                        ✓ Συμπλήρωσε τη φόρμα παρακάτω για να λάβεις το «ChatGPT Ads Blueprint | Free Edition» PDF.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                    <span className="text-xs font-medium text-slate-600">
                      ChatGPT Ads Blueprint | Free Edition (9 σελ., Δεκέμβριος 2026)
                    </span>
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="cursor-pointer text-xs font-semibold text-[#059669] hover:underline underline-offset-4"
                    >
                      ← Κάνε προαιρετικά το τεστ 30&apos;&apos; (4 ερωτήσεις)
                    </button>
                  </div>
                )}

                {/* EXACT OPT-IN FORM CARD */}
                <form id="optin-form-card" onSubmit={handleLeadSubmit} noValidate className="space-y-4">
                  <h3 className="font-display text-xl font-extrabold text-[#0F223D] sm:text-2xl">
                    Κατέβασε Δωρεάν τον Οδηγό Τώρα
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="lead-first-name" className="block text-xs font-semibold text-[#0F223D]">
                        Το μικρό σου όνομα *
                      </label>
                      <input
                        id="lead-first-name"
                        name="first_name"
                        type="text"
                        autoComplete="given-name"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="π.χ. Γιώργος"
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F223D] placeholder:text-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="lead-email" className="block text-xs font-semibold text-[#0F223D]">
                        Το καλύτερό σου Email *
                      </label>
                      <input
                        id="lead-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="onoma@epixeirisi.gr"
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F223D] placeholder:text-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl bg-[#F8FAFC] p-3.5">
                    <input
                      id="gdpr-consent"
                      type="checkbox"
                      checked={gdprAccepted}
                      onChange={(e) => setGdprAccepted(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 text-[#059669] focus:ring-[#059669]"
                    />
                    <label htmlFor="gdpr-consent" className="cursor-pointer text-xs leading-relaxed text-slate-700">
                      Συμφωνώ να μου στείλετε τον δωρεάν οδηγό PDF και σχετικές πρακτικές ενημερώσεις από το The Open
                      Mind Club (σύμφωνα με την{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('privacy')}
                        className="font-semibold text-[#0F223D] underline underline-offset-2 hover:text-[#059669]"
                      >
                        Πολιτική Απορρήτου
                      </button>
                      ). Μπορώ να διαγραφώ οποτεδήποτε με 1 κλικ.
                    </label>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="cursor-pointer flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-6 py-3.5 text-sm sm:text-base font-extrabold text-white hover:bg-[#047857] disabled:cursor-not-allowed disabled:opacity-65 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
                  >
                    <span>
                      {isSubmitting ? 'Αποστολή του Δωρεάν PDF...' : 'ΣΤΕΙΛΤΕ ΜΟΥ ΤΟ ΔΩΡΕΑΝ PDF →'}
                    </span>
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      <span>100% σεβασμός στα δεδομένα σου. Καμία αποστολή spam.</span>
                    </span>
                    {quizCompleted && (
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="cursor-pointer font-medium text-slate-600 hover:text-[#0F223D] underline underline-offset-2"
                      >
                        Επανάληψη τεστ
                      </button>
                    )}
                  </div>
                </form>

                {/* Primary Client-Safe Systeme.io Free Plan Hidden Form POST (no tags) */}
                {shouldUseFormPost && (
                  <>
                    <iframe
                      name="systeme_hidden_iframe"
                      title="Systeme.io subscription frame"
                      className="hidden"
                    />
                    <form
                      ref={hiddenFormRef}
                      action={FUNNEL_CONFIG.SYSTEME_FORM_ACTION_URL}
                      method="POST"
                      target="systeme_hidden_iframe"
                      className="hidden"
                    >
                      <input type="hidden" name="first_name" value={firstName.trim()} />
                      <input type="hidden" name="email" value={email.trim()} />
                    </form>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ΕΝΟΤΗΤΑ 6: Ποιοι Είμαστε + FAQ */}
      <section id="faq" className="scroll-mt-20 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* About Box */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7">
                <p className="text-xs font-bold tracking-wide text-[#059669]">ΠΟΙΟΙ ΕΙΜΑΣΤΕ</p>
                <h2 className="mt-2 font-display text-xl font-extrabold text-[#0F223D]">
                  Από το The Open Mind Club
                </h2>

                {/* Author Row with Full Uncropped Logo */}
                <div className="mt-4 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
                  <img
                    src="/assets/aistudio/Bildschirmfoto_2025-12-14_um_13.55.44_5597a37e.png"
                    alt="theopenmind.club mailcast — Εμμανουήλ Μιχαλίτσης"
                    referrerPolicy="no-referrer"
                    className="h-24 w-auto shrink-0 object-contain mix-blend-multiply sm:h-28"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-sm font-extrabold text-[#0F223D] sm:text-base">
                      Εμμανουήλ Μιχαλίτσης
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-600">
                      Δημιουργός, The Open Mind Club
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  Στόχος μας είναι να μεταφράζουμε τις ταχύτατες εξελίξεις της Τεχνητής Νοημοσύνης σε απλά, εφαρμόσιμα
                  βήματα για ελληνικές επιχειρήσεις και επαγγελματίες — ώστε να κερδίζεις χρόνο και προβάδισμα χωρίς
                  τεχνικό πονοκέφαλο.
                </p>
                <div className="mt-5 border-t border-slate-200 pt-4 text-xs font-semibold text-[#0F223D]">
                  Επικοινωνία:{' '}
                  <a
                    href={`mailto:${FUNNEL_CONFIG.BRAND.contactEmail}`}
                    className="text-[#059669] hover:underline"
                  >
                    {FUNNEL_CONFIG.BRAND.contactEmail}
                  </a>
                </div>
              </div>
            </div>

            {/* 3 Exact FAQ Items */}
            <div className="lg:col-span-7">
              <div className="mb-6">
                <p className="text-xs font-bold tracking-wide text-[#059669]">ΣΥΧΝΕΣ ΕΡΩΤΗΣΕΙΣ</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F223D]">
                  Απαντήσεις σε όσα ρωτούν πιο συχνά
                </h2>
              </div>

              <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={item.q} className="p-5 sm:p-6">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="cursor-pointer flex w-full min-h-[44px] items-center justify-between gap-4 text-left"
                      >
                        <span className="font-display text-base font-bold text-[#0F223D]">{item.q}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#059669]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-sm leading-relaxed text-slate-700">{item.a}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
