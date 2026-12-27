import React from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  onNavigateSection: (id: string) => void;
  onOpenPortal: () => void;
  onStartProject: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigateSection,
  onOpenPortal,
  onStartProject,
}) => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F8F8F6]/92 backdrop-blur-sm border-b border-[#E4E4E0]">
      <div className="max-w-[1240px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-display text-xl font-bold tracking-tight text-[#111113] whitespace-nowrap shrink-0 cursor-pointer"
        >
          PixelGrow
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A5A62]">
          <button
            type="button"
            onClick={() => onNavigateSection('work')}
            className="hover:text-[#111113] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('services')}
            className="hover:text-[#111113] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('start-project')}
            className="hover:text-[#111113] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Submit Brief
          </button>
          <button
            type="button"
            onClick={onOpenPortal}
            className="hover:text-[#111113] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Client Portal
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={user ? onOpenPortal : onStartProject}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? 'Open Portal' : 'Start a Project'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 text-[#111113] rounded-lg hover:bg-[#ECECE7] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E4E0] bg-[#F8F8F6] px-6 py-4 space-y-2">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateSection('work');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#111113] cursor-pointer"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateSection('services');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#111113] cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateSection('start-project');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#111113] cursor-pointer"
          >
            Submit Brief
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenPortal();
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#1D4ED8] cursor-pointer"
          >
            Client Portal
          </button>
        </div>
      )}
    </header>
  );
};
