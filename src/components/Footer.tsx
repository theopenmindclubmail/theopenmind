import React from 'react';
import { FUNNEL_CONFIG } from '../config/funnel';
import type { AppView } from './Header';

interface FooterProps {
  onNavigate: (view: AppView, anchorId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <p className="text-xs font-semibold text-[#0F223D]">
            © 2027 {FUNNEL_CONFIG.BRAND.name}{' '}
            <span aria-hidden="true" className="mx-1.5 text-slate-300">
              •
            </span>
            <a
              href={FUNNEL_CONFIG.BRAND.website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#059669] hover:underline"
            >
              theopenmind.club
            </a>{' '}
            <span aria-hidden="true" className="mx-1.5 text-slate-300">
              •
            </span>
            <a
              href={`mailto:${FUNNEL_CONFIG.BRAND.contactEmail}`}
              className="hover:text-[#059669] hover:underline"
            >
              {FUNNEL_CONFIG.BRAND.contactEmail}
            </a>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-700">
            <button
              type="button"
              onClick={() => onNavigate('waitlist')}
              className="cursor-pointer hover:text-[#059669] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Λίστα Αναμονής (Πλήρης Οδηγός)
            </button>
            <span aria-hidden="true" className="text-slate-300">
              •
            </span>
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="cursor-pointer hover:text-[#059669] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Πολιτική Απορρήτου (GDPR)
            </button>
            <span aria-hidden="true" className="text-slate-300">
              •
            </span>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="cursor-pointer hover:text-[#059669] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Όροι Χρήσης
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-[11px] leading-relaxed text-slate-500 sm:text-left">
          <p>{FUNNEL_CONFIG.BRAND.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
};
