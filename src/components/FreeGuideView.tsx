import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Layers,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { FUNNEL_CONFIG } from '../config/funnel';
import type { AppView } from './Header';

interface FreeGuideViewProps {
  leadFirstName?: string;
  leadEmail?: string;
  score?: number;
  categoryLabel?: string;
  onNavigate: (view: AppView) => void;
}

const PDF_DOWNLOAD_FILENAME = 'ChatGPT-Ads-Blueprint-Free-Edition.pdf';

export const FreeGuideView: React.FC<FreeGuideViewProps> = ({
  leadFirstName,
  leadEmail,
  score,
  categoryLabel,
  onNavigate,
}) => {
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const pdfHref = FUNNEL_CONFIG.FREE_PDF_DOWNLOAD_URL;
  const systemeAffiliateHref = FUNNEL_CONFIG.SYSTEME_AFFILIATE_URL;

  const handleDownloadPdf = async () => {
    setDownloadError(null);
    setDownloadStatus(null);
    setIsDownloading(true);

    try {
      const response = await fetch(pdfHref);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = PDF_DOWNLOAD_FILENAME;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      setDownloadStatus('Η λήψη του δωρεάν PDF ξεκίνησε.');
    } catch {
      setDownloadError('Δεν ήταν δυνατή η αυτόματη λήψη αυτή τη στιγμή. Δοκίμασε ξανά σε λίγο.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <main className="bg-[#F8FAFC] py-10 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6">
        {/* 1. Header & Download Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <div className="flex items-center gap-2 text-[#059669]">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold tracking-tight sm:text-sm">
              {FUNNEL_CONFIG.BRAND.name} · Άμεση Πρόσβαση στο Δωρεάν PDF
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F223D] sm:text-3xl">
            {leadFirstName ? `${leadFirstName}, ο ` : 'Ο '}Δωρεάν Οδηγός σου είναι έτοιμος
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
            Στείλαμε το <strong>«ChatGPT Ads Blueprint | Free Edition — Η Νέα Εποχή της Διαφήμισης»</strong> (14
            σελίδες, Δεκ. 2026) στο email σου{leadEmail ? ` (${leadEmail})` : ''}. Αν δεν το δεις στα εισερχόμενα σε 2
            λεπτά, έλεγξε τους φακέλους <strong>Προσφορές</strong> ή <strong>Spam</strong>.
          </p>

          {typeof score === 'number' && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div>
                <p className="text-xs font-semibold text-slate-600">Αποτέλεσμα Ελέγχου Ετοιμότητας</p>
                <p className="mt-0.5 text-sm font-bold text-[#0F223D]">
                  {categoryLabel || 'Επιχείρηση στην Ελλάδα'}
                </p>
              </div>
              <span className="font-mono text-2xl font-bold text-[#059669] tabular-nums">{score}%</span>
            </div>
          )}

          <div className="mt-7">
            <button
              type="button"
              disabled={isDownloading}
              onClick={handleDownloadPdf}
              className="cursor-pointer flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-6 py-3.5 text-center text-sm sm:text-base font-extrabold text-white hover:bg-[#047857] disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
            >
              {isDownloading ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isDownloading ? 'Λήψη PDF...' : 'Λήψη PDF (14 σελίδες)'}</span>
            </button>
          </div>

          <p className="mt-3 text-center text-xs text-slate-500">
            ChatGPT Ads Blueprint · Free Edition
          </p>

          {downloadStatus && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-center text-xs font-medium text-emerald-900">
              {downloadStatus}
            </div>
          )}

          {downloadError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{downloadError}</span>
            </div>
          )}
        </section>

        {/* 2. Subtle Waiting List Card */}
        <section className="rounded-2xl border border-slate-200 bg-[#0F223D] p-6 text-white sm:p-8">
          <div className="flex items-center gap-2 text-[#D97706]">
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold tracking-tight">Περιορισμένες Θέσεις Προσεχώς</span>
          </div>

          <p className="mt-3 text-base font-bold leading-snug text-white sm:text-lg">
            Περιορισμένες Θέσεις Προσεχώς: Θέλεις να μπεις στη Λίστα Αναμονής Προτεραιότητας αν ανοίξουμε θέσεις
            υλοποίησης για επιλεγμένες ελληνικές επιχειρήσεις;
          </p>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            Αυτή την περίοδο εστιάζουμε αποκλειστικά στην εκπαίδευση και τα εργαλεία της κοινότητας. Η εγγραφή στη
            λίστα δεν έχει καμία δέσμευση.
          </p>

          <div className="mt-5">
            <button
              type="button"
              onClick={() => onNavigate('waitlist')}
              className="cursor-pointer inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0F223D] hover:bg-slate-100 transition-colors"
            >
              <span>Είσοδος στη Λίστα Αναμονής Προτεραιότητας</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* 3. Funnel Toolkit Note */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Layers className="mt-0.5 h-5 w-5 shrink-0 text-[#0F223D]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-500">Εργαλείο Κοινότητας</p>
                <a
                  href={systemeAffiliateHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 block text-sm font-bold text-[#0F223D] hover:text-[#059669] hover:underline underline-offset-4 transition-colors"
                >
                  Το δωρεάν εργαλείο που χρησιμοποιούμε στο The Open Mind Club για Landing Pages, Checkout &amp; Email
                  Funnels →
                </a>
              </div>
            </div>

            <a
              href={systemeAffiliateHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-[#0F223D] hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <span>Άνοιγμα Systeme.io</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Subtle return links */}
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => onNavigate('offer-17')}
            className="cursor-pointer min-h-[40px] text-left text-xs font-semibold text-[#0F223D] underline underline-offset-4 hover:text-[#059669]"
          >
            Επιστροφή στο ChatGPT Ads Blueprint PRO Edition (17€)
          </button>
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="cursor-pointer inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0F223D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Αρχική σελίδα</span>
          </button>
        </div>
      </div>
    </main>
  );
};
