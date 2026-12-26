import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { FreeGuideView } from './components/FreeGuideView';
import { Header, type AppView } from './components/Header';
import { LandingView } from './components/LandingView';
import { LegalView } from './components/LegalViews';
import { Offer17View } from './components/Offer17View';
import { WaitlistView } from './components/WaitlistView';
import { captureAttributionParams, initTrackingPixels } from './utils/tracking';

interface LeadSession {
  firstName: string;
  email: string;
  score: number;
  categoryLabel: string;
}

const LEAD_STORAGE_KEY = 'aigrowth_lead_session_v1';

function parseViewFromLocation(pathname: string, search: string): AppView {
  const viewParam = new URLSearchParams(search).get('view')?.trim().toLowerCase();
  if (viewParam === 'offer-17') return 'offer-17';
  if (viewParam === 'free-guide') return 'free-guide';
  if (viewParam === 'waitlist') return 'waitlist';
  if (viewParam === 'privacy') return 'privacy';
  if (viewParam === 'terms') return 'terms';

  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/offer-17') return 'offer-17';
  if (clean === '/free-guide') return 'free-guide';
  if (clean === '/waitlist') return 'waitlist';
  if (clean === '/privacy') return 'privacy';
  if (clean === '/terms') return 'terms';
  return 'landing';
}

function viewToPath(view: AppView): string {
  switch (view) {
    case 'offer-17':
      return '/offer-17';
    case 'free-guide':
      return '/free-guide';
    case 'waitlist':
      return '/waitlist';
    case 'privacy':
      return '/privacy';
    case 'terms':
      return '/terms';
    default:
      return '/';
  }
}

function loadStoredLead(): LeadSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(LEAD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LeadSession>;
    if (typeof parsed.firstName === 'string' && typeof parsed.email === 'string') {
      return {
        firstName: parsed.firstName,
        email: parsed.email,
        score: typeof parsed.score === 'number' ? parsed.score : 78,
        categoryLabel: typeof parsed.categoryLabel === 'string' ? parsed.categoryLabel : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>(() =>
    typeof window !== 'undefined'
      ? parseViewFromLocation(window.location.pathname, window.location.search)
      : 'landing'
  );
  const [leadSession, setLeadSession] = useState<LeadSession | null>(() => loadStoredLead());

  useEffect(() => {
    captureAttributionParams();
    initTrackingPixels();

    const handlePopState = () => {
      setCurrentView(parseViewFromLocation(window.location.pathname, window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((view: AppView, anchorId?: string) => {
    setCurrentView(view);

    if (typeof window !== 'undefined') {
      const targetPath = viewToPath(view);
      const searchParams = new URLSearchParams(window.location.search);
      searchParams.delete('view');
      const queryString = searchParams.toString();
      const nextUrl = queryString ? `${targetPath}?${queryString}` : targetPath;
      const currentFull = `${window.location.pathname}${window.location.search}`;
      if (currentFull !== nextUrl) {
        window.history.pushState({ view }, '', nextUrl);
      }

      if (anchorId) {
        window.setTimeout(() => {
          const el = document.getElementById(anchorId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  }, []);

  const handleStartQuiz = useCallback(() => {
    navigate('landing', 'readiness-quiz');
  }, [navigate]);

  const handleLeadCaptured = useCallback(
    (payload: {
      firstName: string;
      email: string;
      score: number;
      categoryLabel: string;
      modeUsed: 'form_post' | 'api' | 'demo';
    }) => {
      const nextLead: LeadSession = {
        firstName: payload.firstName,
        email: payload.email,
        score: payload.score,
        categoryLabel: payload.categoryLabel,
      };
      setLeadSession(nextLead);
      try {
        window.sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(nextLead));
      } catch {
        // Ignore session storage errors
      }
      navigate('offer-17');
    },
    [navigate]
  );

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F8FAFC] text-[#0F223D]">
      <Header currentView={currentView} onNavigate={navigate} onStartQuiz={handleStartQuiz} />

      <div className="flex-1">
        {currentView === 'landing' && (
          <LandingView onNavigate={navigate} onLeadCaptured={handleLeadCaptured} />
        )}

        {currentView === 'offer-17' && (
          <Offer17View
            leadFirstName={leadSession?.firstName}
            leadEmail={leadSession?.email}
            onNavigate={navigate}
          />
        )}

        {currentView === 'free-guide' && (
          <FreeGuideView
            leadFirstName={leadSession?.firstName}
            leadEmail={leadSession?.email}
            score={leadSession?.score}
            categoryLabel={leadSession?.categoryLabel}
            onNavigate={navigate}
          />
        )}

        {currentView === 'waitlist' && (
          <WaitlistView leadEmail={leadSession?.email} onNavigate={navigate} />
        )}

        {(currentView === 'privacy' || currentView === 'terms') && (
          <LegalView mode={currentView} onNavigate={navigate} />
        )}
      </div>

      <Footer onNavigate={navigate} />
    </div>
  );
}
