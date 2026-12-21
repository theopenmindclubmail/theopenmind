import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { FUNNEL_CONFIG, GOOGLE_WAITLIST_WEBHOOK_URL } from '../config/funnel';
import type { AppView } from './Header';

interface WaitlistViewProps {
  leadEmail?: string;
  onNavigate: (view: AppView) => void;
}

const INDUSTRY_OPTIONS = [
  'E-shop / Retail',
  'Online Υπηρεσίες / Εκπαίδευση',
  'B2B / Συμβουλευτική / Μεσιτικό',
  'Τουρισμός / Καταλύματα',
  'Υγεία / Νομικά / Άλλο',
] as const;

const SERVICE_OPTIONS = [
  'ChatGPT Business Hub & Business Agent',
  'Διαφημίσεις ChatGPT Ads + Landing Page & Pixel',
  'Meta Click-to-WhatsApp / IG AI Agent',
  'Πλήρες Funnel & Αυτοματισμοί',
] as const;

const TIMELINE_OPTIONS = [
  'Άμεσα (εντός 30 ημερών)',
  'Σε 1–3 μήνες',
  'Απλώς διερευνητικά',
] as const;

export const WaitlistView: React.FC<WaitlistViewProps> = ({ leadEmail, onNavigate }) => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>(() => leadEmail ?? '');
  const [company, setCompany] = useState<string>('');
  const [industry, setIndustry] = useState<string>(INDUSTRY_OPTIONS[0]);
  const [service, setService] = useState<string>(SERVICE_OPTIONS[0]);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[0]);
  const [honeypot, setHoneypot] = useState<string>('');
  const [gdprAccepted, setGdprAccepted] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedCompany = company.trim();

    if (trimmedName.length < 2) {
      setError('Παρακαλούμε συμπλήρωσε το ονοματεπώνυμό σου (τουλάχιστον 2 χαρακτήρες).');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Παρακαλούμε έλεγξε ότι το επαγγελματικό σου email είναι έγκυρο.');
      return;
    }

    if (!gdprAccepted) {
      setError('Απαιτείται η αποδοχή της Πολιτικής Απορρήτου για την καταχώριση στη Λίστα Αναμονής.');
      return;
    }

    setIsSubmitting(true);

    try {
      await fetch(GOOGLE_WAITLIST_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          company: trimmedCompany,
          industry,
          service,
          timeline,
          _hp: honeypot,
        }),
      });

      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setError(
        `Παρουσιάστηκε σφάλμα δικτύου κατά την αποστολή${detail}. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="bg-[#F8FAFC] py-10 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        {submitted ? (
          /* CONFIRMATION STATE */
          <section className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-10">
            <div className="flex items-start gap-3 text-[#059669]">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
              <p className="text-base font-bold leading-relaxed text-[#0F223D] sm:text-lg">
                ✓ Η θέση σου στη Λίστα Αναμονής καταχωρήθηκε! Θα ειδοποιηθείς κατά προτεραιότητα στο email σου μόλις
                ανοίξουν νέες θέσεις.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <p>
                Εν τω μεταξύ, μπορείς να μελετήσεις το{' '}
                <strong className="text-[#0F223D]">ChatGPT Ads Blueprint | Free Edition</strong> ή να επιστρέψεις στην
                αρχική σελίδα.
              </p>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onNavigate('landing')}
                className="cursor-pointer inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F223D] px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Επιστροφή στην Αρχική</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('free-guide')}
                className="cursor-pointer inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-[#059669] bg-white px-5 py-3 text-sm font-bold text-[#059669] hover:bg-emerald-50 transition-colors"
              >
                <span>Δωρεάν Blueprint (PDF)</span>
              </button>
            </div>
          </section>
        ) : (
          /* WAITLIST FORM CARD */
          <div>
            <div className="mb-8 text-center">
              <p className="text-xs font-bold tracking-wide text-[#D97706]">
                ΛΙΣΤΑ ΑΝΑΜΟΝΗΣ ΠΡΟΤΕΡΑΙΟΤΗΤΑΣ • ΠΕΡΙΟΡΙΣΜΕΝΕΣ ΘΕΣΕΙΣ
              </p>
              <h1 className="mt-3 font-display text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold leading-[1.15] tracking-tight text-[#0F223D] text-balance">
                Θέλεις να Στήσουμε το AI &amp; ChatGPT Σύστημα για την Επιχείρησή σου;
              </h1>
              <p className="mt-3.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                Αυτή την περίοδο εστιάζουμε στην εκπαίδευση της κοινότητάς μας. Άφησε τα στοιχεία σου παρακάτω χωρίς
                καμία δέσμευση, για να είσαι από τους πρώτους που θα ενημερωθούν μόλις ανοίξουν οι πρώτες θέσεις
                ολοκληρωμένης υλοποίησης.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="relative space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
            >
              {/* 7. Off-screen anti-spam honeypot field */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              >
                <label htmlFor="waitlist-hp">Μην συμπληρώσετε αυτό το πεδίο</label>
                <input
                  id="waitlist-hp"
                  name="_hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* 1 & 2: Name + Professional Email */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="waitlist-name" className="block text-xs font-semibold text-[#0F223D]">
                    Ονοματεπώνυμο *
                  </label>
                  <input
                    id="waitlist-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="π.χ. Γιώργος Παπαδόπουλος"
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F223D] placeholder:text-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                  />
                </div>

                <div>
                  <label htmlFor="waitlist-email" className="block text-xs font-semibold text-[#0F223D]">
                    Επαγγελματικό Email *
                  </label>
                  <input
                    id="waitlist-email"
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

              {/* 3. Company or Website */}
              <div>
                <label htmlFor="waitlist-company" className="block text-xs font-semibold text-[#0F223D]">
                  Επωνυμία Επιχείρησης ή Website
                </label>
                <input
                  id="waitlist-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="π.χ. epixeirisi.gr"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F223D] placeholder:text-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                />
              </div>

              {/* 4. Industry */}
              <div>
                <label htmlFor="waitlist-industry" className="block text-xs font-semibold text-[#0F223D]">
                  Κλάδος Επιχείρησης
                </label>
                <select
                  id="waitlist-industry"
                  name="industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F223D] focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                >
                  {INDUSTRY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* 5. Service */}
              <div>
                <label htmlFor="waitlist-service" className="block text-xs font-semibold text-[#0F223D]">
                  Τι θα ήθελες να υλοποιήσουμε;
                </label>
                <select
                  id="waitlist-service"
                  name="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F223D] focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* 6. Timeline */}
              <div>
                <label htmlFor="waitlist-timeline" className="block text-xs font-semibold text-[#0F223D]">
                  Πότε σκοπεύεις να ξεκινήσεις;
                </label>
                <select
                  id="waitlist-timeline"
                  name="timeline"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F223D] focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                >
                  {TIMELINE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* 8. Mandatory GDPR Consent Checkbox */}
              <div className="flex items-start gap-3 rounded-xl bg-[#F8FAFC] p-3.5">
                <input
                  id="waitlist-gdpr"
                  type="checkbox"
                  checked={gdprAccepted}
                  onChange={(e) => setGdprAccepted(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 text-[#059669] focus:ring-[#059669]"
                />
                <label htmlFor="waitlist-gdpr" className="cursor-pointer text-xs leading-relaxed text-slate-700">
                  Συμφωνώ στην καταχώριση των στοιχείων μου στη Λίστα Αναμονής του The Open Mind Club (σύμφωνα με την{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('privacy')}
                    className="font-semibold text-[#0F223D] underline underline-offset-2 hover:text-[#059669]"
                  >
                    Πολιτική Απορρήτου
                  </button>
                  ) για ενημέρωση διαθεσιμότητας. Διαγραφή οποτεδήποτε στο{' '}
                  <span className="font-medium text-[#0F223D]">{FUNNEL_CONFIG.BRAND.contactEmail}</span>.
                </label>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer flex min-h-[54px] w-full items-center justify-center rounded-xl bg-[#059669] px-6 py-3.5 text-sm sm:text-base font-extrabold text-white hover:bg-[#047857] disabled:cursor-not-allowed disabled:opacity-65 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
              >
                {isSubmitting ? 'Καταχώριση στη Λίστα...' : 'ΜΠΕΣ ΣΤΗ ΛΙΣΤΑ ΑΝΑΜΟΝΗΣ →'}
              </button>

              <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                <span>Χωρίς καμία δέσμευση • Ασφαλής διαχείριση δεδομένων</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
};
