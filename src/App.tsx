import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { PortalLayout, PortalTab } from './components/portal/PortalLayout';

function AppShell() {
  const { user } = useAuth();
  const [view, setView] = useState<'site' | 'portal'>('site');
  const [portalTab, setPortalTab] = useState<PortalTab>('overview');
  const [portalProjectId, setPortalProjectId] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [openPortalAfterAuth, setOpenPortalAfterAuth] = useState(false);

  const handleOpenPortal = (tab?: string, projectId?: string) => {
    const nextTab = (tab as PortalTab) || 'overview';
    setPortalTab(nextTab);
    if (projectId) setPortalProjectId(projectId);

    if (!user) {
      setOpenPortalAfterAuth(true);
      setAuthOpen(true);
      return;
    }
    setView('portal');
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      {view === 'site' ? (
        <LandingPage
          onOpenPortal={handleOpenPortal}
          onRequireAuth={() => {
            setOpenPortalAfterAuth(false);
            setAuthOpen(true);
          }}
        />
      ) : (
        <PortalLayout
          initialTab={portalTab}
          initialProjectId={portalProjectId}
          onBackToSite={() => {
            setView('site');
            window.scrollTo({ top: 0 });
          }}
          onRequireAuth={() => {
            setOpenPortalAfterAuth(true);
            setAuthOpen(true);
          }}
        />
      )}

      <AuthModal
        open={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setOpenPortalAfterAuth(false);
        }}
        onAuthenticated={() => {
          if (openPortalAfterAuth) {
            setView('portal');
            window.scrollTo({ top: 0 });
          }
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
