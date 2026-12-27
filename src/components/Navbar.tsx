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
    <header className="sticky top-0 z-40 bg-[#0C0C0E]/92 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-display text-xl font-bold tracking-tight text-[#F5F4F0] whitespace-nowrap shrink-0 cursor-pointer"
        >
          PixelGrow
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#A1A1AA]">
          <button
            type="button"
            onClick={() => onNavigateSection('work')}
            className="hover:text-[#F5F4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('services')}
            className="hover:text-[#F5F4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Capabilities
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('portal-preview')}
            className="hover:text-[#F5F4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Experience
          </button>
          <button
            type="button"
            onClick={onOpenPortal}
            className="hover:text-[#F5F4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Client Portal
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={user ? onOpenPortal : onStartProject}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? 'Open Portal' : 'Start a Project'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 text-[#F5F4F0] rounded-md hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0C0C0E] px-6 py-4 space-y-1">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateSection('work');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#F5F4F0] cursor-pointer"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateSection('services');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#F5F4F0] cursor-pointer"
          >
            Capabilities
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateSection('portal-preview');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#F5F4F0] cursor-pointer"
          >
            Experience
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenPortal();
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#60A5FA] cursor-pointer"
          >
            Client Portal
          </button>
        </div>
      )}
    </header>
  );
};
