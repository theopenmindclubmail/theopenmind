import React from 'react';
import { FUNNEL_CONFIG } from '../config/funnel';

export type AppView = 'landing' | 'offer-17' | 'free-guide' | 'waitlist' | 'privacy' | 'terms';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView, anchorId?: string) => void;
  onStartQuiz: () => void;
}

const BLUE_OCEAN_LOGO_SRC = '/assets/aistudio/Blue_Ocean__9__1ec224b7.png';

export const Header: React.FC<HeaderProps> = ({ currentView, onNavigate, onStartQuiz }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[76px] sm:gap-6 sm:px-6">
        {/* Zone 1: Uploaded Blue Ocean Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          aria-label={FUNNEL_CONFIG.BRAND.name}
          className="cursor-pointer flex items-center shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#059669]"
        >
          <img
            src={BLUE_OCEAN_LOGO_SRC}
            alt={FUNNEL_CONFIG.BRAND.name}
            referrerPolicy="no-referrer"
            className="h-14 w-auto object-contain mix-blend-multiply sm:h-[68px]"
          />
        </button>

        {/* Zone 2: Concise single-line navigation links (desktop) */}
        <nav
          aria-label="Κύρια πλοήγηση"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {currentView !== 'waitlist' && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('landing', 'greek-paradox')}
                className="cursor-pointer hover:text-[#0F223D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Παράδοξο
              </button>
              <button
                type="button"
                onClick={() => onNavigate('landing', 'guide-contents')}
                className="cursor-pointer hover:text-[#0F223D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Περιεχόμενα
              </button>
              <button
                type="button"
                onClick={() => onNavigate('landing', 'readiness-quiz')}
                className="cursor-pointer hover:text-[#0F223D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Τεστ &amp; PDF
              </button>
              <button
                type="button"
                onClick={() => onNavigate('landing', 'faq')}
                className="cursor-pointer hover:text-[#0F223D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Ερωτήσεις
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Single clear primary CTA in sticky header */}
        <div className="flex items-center shrink-0">
          {currentView === 'waitlist' ? (
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="cursor-pointer min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F223D] hover:bg-slate-50 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
            >
              ← Επιστροφή
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartQuiz}
              className="cursor-pointer min-h-[40px] rounded-lg bg-[#059669] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#047857] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
            >
              Δωρεάν Τεστ (30&apos;&apos;)
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
