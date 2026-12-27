import React, { useEffect, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  LayoutDashboard,
  FolderKanban,
  MessageSquare,
  Receipt,
  Layers,
  Settings,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  AlertCircle,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Invoice, Project } from '../../types';
import { formatCurrency } from '../../lib/validation';
import { PortalProjects } from './PortalProjects';
import { PortalChat } from './PortalChat';
import { PortalInvoices } from './PortalInvoices';
import { PortalCMS } from './PortalCMS';
import { PortalSettings } from './PortalSettings';

export type PortalTab =
  | 'overview'
  | 'projects'
  | 'messages'
  | 'invoices'
  | 'cms'
  | 'settings';

interface PortalLayoutProps {
  initialTab?: PortalTab;
  initialProjectId?: string | null;
  onBackToSite: () => void;
  onRequireAuth: () => void;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  initialTab = 'overview',
  initialProjectId = null,
  onBackToSite,
  onRequireAuth,
}) => {
  const { user, profile, isAdmin, authReady, firestoreWarning, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<PortalTab>(initialTab);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initialProjectId);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingInvoices, setLoadingInvoices] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialProjectId) setSelectedProjectId(initialProjectId);
  }, [initialProjectId]);

  // Real-time Projects subscription
  useEffect(() => {
    if (!authReady || !user) {
      setProjects([]);
      setLoadingProjects(false);
      return;
    }

    setLoadingProjects(true);
    const q = isAdmin
      ? query(collection(db, 'projects'), limit(100))
      : query(collection(db, 'projects'), where('clientId', '==', user.uid), limit(50));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Project, 'id'>),
        }));
        list.sort((a, b) => {
          const at = (a.createdAt as { seconds?: number })?.seconds || 0;
          const bt = (b.createdAt as { seconds?: number })?.seconds || 0;
          return bt - at;
        });
        setProjects(list);
        setLoadingProjects(false);
        setSyncError(null);
      },
      (err) => {
        setLoadingProjects(false);
        if (err.message.includes('permission') || err.message.includes('insufficient')) {
          setSyncError(
            'Firestore rules need to be published in your pixelgrow-digital-agency Firebase Console before projects and invoices can sync.'
          );
        }
      }
    );

    return unsub;
  }, [authReady, user?.uid, isAdmin]);

  // Real-time Invoices subscription
  useEffect(() => {
    if (!authReady || !user) {
      setInvoices([]);
      setLoadingInvoices(false);
      return;
    }

    setLoadingInvoices(true);
    const q = isAdmin
      ? query(collection(db, 'invoices'), limit(100))
      : query(collection(db, 'invoices'), where('clientId', '==', user.uid), limit(50));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Invoice, 'id'>),
        }));
        list.sort((a, b) => {
          const at = (a.createdAt as { seconds?: number })?.seconds || 0;
          const bt = (b.createdAt as { seconds?: number })?.seconds || 0;
          return bt - at;
        });
        setInvoices(list);
        setLoadingInvoices(false);
      },
      () => {
        setLoadingInvoices(false);
      }
    );

    return unsub;
  }, [authReady, user?.uid, isAdmin]);

  const navItems: { id: PortalTab; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'invoices', label: 'Invoices', icon: <Receipt className="w-4 h-4" /> },
    { id: 'cms', label: 'Portfolio CMS', icon: <Layers className="w-4 h-4" />, adminOnly: true },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const visibleNav = navItems.filter((n) => !n.adminOnly || isAdmin);
  const tabTitle = visibleNav.find((n) => n.id === activeTab)?.label || 'Overview';

  const activeProjectsCount = projects.filter((p) => p.status !== 'Completed').length;
  const openInvoices = invoices.filter((i) => i.status !== 'Paid');
  const pendingBalance = openInvoices.reduce((s, i) => s + i.total, 0);
  const paidRevenue = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.total, 0);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center">
        <p className="text-sm text-[#5A5A62]">Loading secure portal...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E4E4E0] rounded-xl p-8 text-center">
          <p className="font-display text-2xl font-bold tracking-tight text-[#111113] mb-2">
            PixelGrow
          </p>
          <p className="text-sm text-[#5A5A62] leading-relaxed mb-6">
            Sign in to view ongoing projects, exchange files in real-time chat, and manage invoices securely.
          </p>
          <div className="space-y-3">
            <button
              type="button"
              onClick={onRequireAuth}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              Sign In to Client Portal
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full py-2.5 px-4 text-sm font-medium text-[#111113] border border-[#E4E4E0] hover:bg-[#F8F8F6] rounded-lg transition-colors cursor-pointer"
            >
              Back to Agency Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 border-b border-[#E4E4E0] flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToSite}
          className="font-display text-xl font-bold tracking-tight text-[#111113] whitespace-nowrap cursor-pointer"
        >
          PixelGrow
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 text-[#5A5A62] hover:text-[#111113] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {visibleNav.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'text-[#5A5A62] hover:text-[#111113] hover:bg-[#F1F1EE]'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E4E4E0] space-y-1">
        <div className="px-3 py-2 mb-1">
          <p className="text-sm font-medium text-[#111113] truncate">
            {profile?.displayName || user.email}
          </p>
          <p className="text-xs text-[#5A5A62] truncate">
            {isAdmin ? 'Agency Admin' : profile?.company || 'Client Account'}
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#5A5A62] hover:text-[#111113] hover:bg-[#F1F1EE] rounded-lg transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Public Website
        </button>
        <button
          type="button"
          onClick={() => {
            signOut().then(onBackToSite);
          }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#5A5A62] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  const bannerMsg = syncError || firestoreWarning;

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 bg-white border-r border-[#E4E4E0] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-[260px] max-w-[80vw] bg-white h-full border-r border-[#E4E4E0]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E0] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 text-[#111113] rounded-lg hover:bg-[#F1F1EE] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-[#5A5A62] hidden sm:inline">Portal</span>
              <span className="text-[#C8C8C2] hidden sm:inline">/</span>
              <span className="font-display font-semibold text-[#111113] truncate">
                {tabTitle}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className="px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAdmin ? 'Manage Projects' : 'Submit Project'}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full mx-auto space-y-6">
          {bannerMsg && (
            <div className="flex items-start gap-2.5 text-xs text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{bannerMsg}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
                  <p className="text-xs text-[#5A5A62]">Active Projects</p>
                  <p className="font-mono text-2xl font-semibold text-[#111113] tabular-nums mt-1">
                    {activeProjectsCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
                  <p className="text-xs text-[#5A5A62]">Open Invoices</p>
                  <p className="font-mono text-2xl font-semibold text-[#111113] tabular-nums mt-1">
                    {openInvoices.length}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
                  <p className="text-xs text-[#5A5A62]">Pending Balance</p>
                  <p className="font-mono text-2xl font-semibold text-[#B45309] tabular-nums mt-1">
                    {formatCurrency(pendingBalance)}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
                  <p className="text-xs text-[#5A5A62]">{isAdmin ? 'Collected Revenue' : 'Total Paid'}</p>
                  <p className="font-mono text-2xl font-semibold text-[#15803D] tabular-nums mt-1">
                    {formatCurrency(paidRevenue)}
                  </p>
                </div>
              </div>

              <div className="grid xl:grid-cols-12 gap-5 items-start">
                <section className="xl:col-span-7 bg-white border border-[#E4E4E0] rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E4E4E0] flex items-center justify-between">
                    <h2 className="font-display text-base font-semibold text-[#111113]">
                      Ongoing Projects
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('projects')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  {projects.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="text-sm text-[#5A5A62] mb-4">
                        No projects yet. Submit a brief to kick off your first engagement.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('projects')}
                        className="px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                      >
                        Create Project Brief
                      </button>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#F1F1EE]">
                      {projects.slice(0, 5).map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProjectId(p.id);
                              setActiveTab('projects');
                            }}
                            className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F8F8F6] transition-colors text-left cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#111113] truncate">
                                {p.title}
                              </p>
                              <p className="text-xs text-[#5A5A62] mt-0.5 truncate">
                                {p.service} · {p.status} · Due {p.deadline}
                              </p>
                            </div>
                            <span className="font-mono text-xs text-[#111113] tabular-nums shrink-0">
                              {p.progress}%
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="xl:col-span-5 bg-white border border-[#E4E4E0] rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E4E4E0] flex items-center justify-between">
                    <h2 className="font-display text-base font-semibold text-[#111113]">
                      Recent Invoices
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('invoices')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  {invoices.length === 0 ? (
                    <p className="p-8 text-center text-sm text-[#5A5A62]">
                      No invoices issued yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#F1F1EE]">
                      {invoices.slice(0, 5).map((inv) => (
                        <li
                          key={inv.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-mono font-medium text-[#111113]">
                              {inv.invoiceNumber}
                            </p>
                            <p className="text-xs text-[#5A5A62] truncate">
                              {inv.projectTitle} · {inv.status}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-medium text-[#111113] tabular-nums shrink-0">
                            {formatCurrency(inv.total)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <PortalProjects
              projects={projects}
              loading={loadingProjects}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              onOpenChat={(id) => {
                setSelectedProjectId(id);
                setActiveTab('messages');
              }}
              onRequireAuth={onRequireAuth}
            />
          )}

          {activeTab === 'messages' && (
            <PortalChat
              projects={projects}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
            />
          )}

          {activeTab === 'invoices' && (
            <PortalInvoices
              invoices={invoices}
              projects={projects}
              loading={loadingInvoices}
            />
          )}

          {activeTab === 'cms' && <PortalCMS />}

          {activeTab === 'settings' && <PortalSettings />}
        </main>
      </div>
    </div>
  );
};
