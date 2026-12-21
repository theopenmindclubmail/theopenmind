import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { FUNNEL_CONFIG } from '../config/funnel';
import type { AppView } from './Header';

interface LegalViewProps {
  mode: 'privacy' | 'terms';
  onNavigate: (view: AppView) => void;
}

export const LegalView: React.FC<LegalViewProps> = ({ mode, onNavigate }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [mode]);

  return (
    <main className="bg-[#F8FAFC] py-10 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="cursor-pointer inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#0F223D] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Επιστροφή στο Τεστ Ετοιμότητας</span>
          </button>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className={`cursor-pointer ${mode === 'privacy' ? 'text-[#059669] underline' : 'text-slate-600'}`}
            >
              Πολιτική Απορρήτου
            </button>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className={`cursor-pointer ${mode === 'terms' ? 'text-[#059669] underline' : 'text-slate-600'}`}
            >
              Όροι Χρήσης
            </button>
          </div>
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          {mode === 'privacy' ? (
            <div className="space-y-6 text-sm leading-relaxed text-slate-700">
              <header className="border-b border-slate-200 pb-5">
                <p className="text-xs font-semibold text-[#059669]">Συμμόρφωση GDPR (ΕΕ 2016/679) &amp; EU AI Act</p>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F223D] sm:text-3xl">
                  Πολιτική Απορρήτου &amp; Προστασίας Δεδομένων
                </h1>
                <p className="mt-2 text-xs text-slate-500">
                  Τελευταία ενημέρωση: Δεκέμβριος 2026 · {FUNNEL_CONFIG.BRAND.name}
                </p>
              </header>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#0F223D]">1. Υπεύθυνος Επεξεργασίας</h2>
                <p>
                  Υπεύθυνος επεξεργασίας των προσωπικών δεδομένων που συλλέγονται μέσω του ιστότοπου{' '}
                  <strong>{FUNNEL_CONFIG.BRAND.website}</strong> είναι η πρωτοβουλία{' '}
                  <strong>{FUNNEL_CONFIG.BRAND.name}</strong>, με ηλεκτρονικό ταχυδρομείο επικοινωνίας{' '}
                  <strong>{FUNNEL_CONFIG.BRAND.contactEmail}</strong>. {FUNNEL_CONFIG.BRAND.disclaimer}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#0F223D]">
                  2. Ποια δεδομένα συλλέγουμε και για ποιο σκοπό
                </h2>
                <p>Κατά τη συμπλήρωση της φόρμας λήψης του «ChatGPT Ads Blueprint | Free Edition», συλλέγουμε αποκλειστικά:</p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>Το μικρό σας όνομα (first_name) και τη διεύθυνση email σας.</li>
                  <li>Τις απαντήσεις σας στο ανώνυμο εργαλείο ετοιμότητας για εξατομίκευση του εκπαιδευτικού οδηγού.</li>
                  <li>Τεχνικές παραμέτρους απόδοσης διαφήμισης (π.χ. __oppref, UTM) για στατιστική μέτρηση καμπανιών.</li>
                </ul>
                <p>
                  Νομική βάση επεξεργασίας αποτελεί η ρητή συγκατάθεσή σας (Άρθρο 6 παρ. 1α GDPR), την οποία παρέχετε
                  μέσω του υποχρεωτικού πεδίου επιλογής πριν την υποβολή.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#0F223D]">
                  3. Εκτελούντες την Επεξεργασία &amp; Tracking Pixels
                </h2>
                <p>
                  Για την ασφαλή αποστολή των email και των ψηφιακών οδηγών χρησιμοποιούμε την πλατφόρμα{' '}
                  <strong>Systeme.io</strong> (συμβατή με GDPR). Όταν έχετε ενεργοποιημένη τη μέτρηση, ενδέχεται να
                  χρησιμοποιούνται pixels απόδοσης (Meta Pixel, OpenAI Pixel `oaiq`) αποκλειστικά για μέτρηση
                  μετατροπών, χωρίς πώληση ή διαμοιρασμό προσωπικών δεδομένων σε τρίτους.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#0F223D]">
                  4. Δικαιώματα Υποκειμένων &amp; Διαγραφή με 1 κλικ
                </h2>
                <p>
                  Έχετε δικαίωμα πρόσβασης, διόρθωσης, φορητότητας, περιορισμού και οριστικής διαγραφής των δεδομένων
                  σας ανά πάσα στιγμή. Κάθε email μας περιλαμβάνει σύνδεσμο <strong>διαγραφής με 1 κλικ</strong>, ή
                  μπορείτε να επικοινωνήσετε απευθείας στο{' '}
                  <a href={`mailto:${FUNNEL_CONFIG.BRAND.contactEmail}`} className="font-semibold text-[#059669] underline">
                    {FUNNEL_CONFIG.BRAND.contactEmail}
                  </a>
                  .
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-6 text-sm leading-relaxed text-slate-700">
              <header className="border-b border-slate-200 pb-5">
                <p className="text-xs font-semibold text-[#059669]">Όροι &amp; Προϋποθέσεις</p>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F223D] sm:text-3xl">
                  Όροι Χρήσης &amp; Πληροφορίες Ψηφιακών Προϊόντων
                </h1>
                <p className="mt-2 text-xs text-slate-500">
                  Τελευταία ενημέρωση: Δεκέμβριος 2026 · {FUNNEL_CONFIG.BRAND.name}
                </p>
              </header>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#0F223D]">1. Περιεχόμενο &amp; Εκπαιδευτικός Χαρακτήρας</h2>
                <p>
                  Ο ιστότοπος <strong>{FUNNEL_CONFIG.BRAND.website}</strong> παρέχει ένα δωρεάν διαγνωστικό τεστ
                  ετοιμότητας, το δωρεάν ψηφιακό βιβλίο «ChatGPT Ads Blueprint | Free Edition — Η Νέα Εποχή της
                  Διαφήμισης» (9 σελ.) και το προαιρετικό πακέτο «ChatGPT Ads Blueprint PRO Edition — CHATGPT ADS
                  &amp; BUSINESS AGENTS BLUEPRINT» (18 σελ. + 4 Video QR Walkthroughs) αξίας 17€. Όλο το υλικό έχει
                  εκπαιδευτικό χαρακτήρα και δεν αποτελεί νομική, φορολογική ή ιατρική συμβουλή.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#0F223D]">2. Ανεξαρτησία από την OpenAI</h2>
                <p>
                  <strong>{FUNNEL_CONFIG.BRAND.disclaimer}</strong> Το {FUNNEL_CONFIG.BRAND.name} δεν συνδέεται επίσης
                  εμπορικά με τη Meta Platforms, Inc. ή τη Google LLC. Οι εμπορικές ονομασίες αναφέρονται αποκλειστικά
                  για εκπαιδευτική αναφορά και περιγραφή συμβατότητας.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#0F223D]">
                  3. Πολιτική Πληρωμών &amp; Εγγύηση 14 Ημερών
                </h2>
                <p>
                  Η αγορά του Pro Edition (17€) διεκπεραιώνεται μέσω ασφαλούς σελίδας checkout στο Systeme.io.
                  Παρέχεται εμπορική εγγύηση ικανοποίησης 14 ημερών από την ημερομηνία αγοράς: αρκεί ένα email στο{' '}
                  <a href={`mailto:${FUNNEL_CONFIG.BRAND.contactEmail}`} className="font-semibold text-[#059669] underline">
                    {FUNNEL_CONFIG.BRAND.contactEmail}
                  </a>{' '}
                  με τα στοιχεία παραγγελίας για πλήρη επιστροφή χρημάτων.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#0F223D]">4. Πνευματική Ιδιοκτησία &amp; Εφαρμοστέο Δίκαιο</h2>
                <p>
                  Τα κείμενα, τα prompts, τα templates και τα βίντεο προορίζονται για εσωτερική χρήση από την
                  επιχείρηση του αγοραστή και απαγορεύεται η μεταπώληση ή δημόσια αναδιανομή τους. Οι παρόντες όροι
                  διέπονται από το Ελληνικό και Ενωσιακό Δίκαιο.
                </p>
              </section>
            </div>
          )}
        </article>
      </div>
    </main>
  );
};
