import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Navbar } from './Navbar';
import { SafeImage } from './SafeImage';
import { PortfolioLightbox } from './PortfolioLightbox';
import { ProjectIntakeForm } from './ProjectIntakeForm';
import { fetchPublishedPortfolio } from '../lib/firestoreService';
import {
  CAPABILITIES,
  HERO_IMAGE_URL,
  PROOF_METRICS,
  TESTIMONIALS,
} from '../lib/seedData';
import { PortfolioCategory, PortfolioItem, ProjectService } from '../types';

interface LandingPageProps {
  onOpenPortal: (initialTab?: string, projectId?: string) => void;
  onRequireAuth: () => void;
}

const FILTER_TABS: ('All Work' | PortfolioCategory)[] = [
  'All Work',
  'Brand Identity',
  'Digital Marketing',
  'Graphic Design',
  'Web Design',
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenPortal,
  onRequireAuth,
}) => {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'All Work' | PortfolioCategory>('All Work');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [preselectedService, setPreselectedService] = useState<ProjectService>('Brand Identity');

  useEffect(() => {
    let active = true;
    fetchPublishedPortfolio().then(({ items }) => {
      if (!active) return;
      setPortfolio(items);
      setLoadingPortfolio(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredItems =
    activeCategory === 'All Work'
      ? portfolio
      : portfolio.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#111113] flex flex-col">
      <Navbar
        onNavigateSection={scrollToSection}
        onOpenPortal={() => onOpenPortal('overview')}
        onStartProject={() => scrollToSection('start-project')}
      />

      <main className="flex-1">
        {/* Split-Screen Editorial Hero */}
        <section className="max-w-[1240px] mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-sm text-[#5A5A62] mb-5">
                  Digital Marketing · Graphic Design · Brand Systems
                </p>
                <h1 className="font-display text-[clamp(2.4rem,4.2vw,3.85rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#111113] mb-6">
                  Design that earns attention. Growth you can track.
                </h1>
                <p className="text-base text-[#5A5A62] leading-relaxed max-w-[46ch] mb-8">
                  We partner with ambitious brands on visual identity, campaign creative, and performance marketing — backed by a private client portal for briefs, live chat, files, and invoicing.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('start-project')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Start a Project
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPortal('overview')}
                  className="text-sm font-medium text-[#111113] hover:text-[#1D4ED8] underline underline-offset-4 decoration-[#D4D4CE] hover:decoration-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open Client Portal
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-xl overflow-hidden bg-[#ECECE7] aspect-[16/10] lg:aspect-auto lg:h-full min-h-[320px]">
                <SafeImage
                  src={HERO_IMAGE_URL}
                  alt="PixelGrow creative design and marketing studio"
                  fallbackTitle="PixelGrow Studio"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-column proof strip */}
          <div className="mt-14 pt-10 border-t border-[#E4E4E0] grid grid-cols-2 lg:grid-cols-4 gap-8">
            {PROOF_METRICS.map((metric) => (
              <div key={metric.label}>
                <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-[#111113] tabular-nums">
                  {metric.value}
                </p>
                <p className="text-sm text-[#5A5A62] mt-1">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Core Capabilities Bento Grid */}
        <section id="services" className="border-t border-[#E4E4E0] bg-white">
          <div className="max-w-[1240px] mx-auto px-6 py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-sm text-[#5A5A62] mb-2">Capabilities</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111113]">
                  One studio for brand craft and measurable acquisition.
                </h2>
              </div>
              <p className="text-sm text-[#5A5A62] max-w-sm">
                Every engagement runs on clear weekly milestones inside your dedicated portal.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {CAPABILITIES.map((cap) => (
                <article
                  key={cap.index}
                  className={`${cap.span} border border-[#E4E4E0] rounded-xl p-7 sm:p-8 flex flex-col justify-between bg-[#F8F8F6]/50 hover:bg-[#F8F8F6] transition-colors`}
                >
                  <div>
                    <p className="font-mono text-xs text-[#5A5A62] mb-4">{cap.index}.</p>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#111113] mb-3">
                      {cap.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#5A5A62] leading-relaxed max-w-[54ch]">
                      {cap.description}
                    </p>
                  </div>
                  <p className="text-xs text-[#5A5A62] pt-6 mt-6 border-t border-[#E4E4E0]">
                    {cap.deliverables}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Portfolio Showcase (CMS-driven) */}
        <section id="work" className="border-t border-[#E4E4E0] bg-[#F8F8F6]">
          <div className="max-w-[1240px] mx-auto px-6 py-20">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-sm text-[#5A5A62] mb-2">Selected Portfolio</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111113]">
                  Recent client work and outcomes
                </h2>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#ECECE7] rounded-lg self-start">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveCategory(tab)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeCategory === tab
                        ? 'bg-white text-[#111113] shadow-xs'
                        : 'text-[#5A5A62] hover:text-[#111113]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {loadingPortfolio ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden animate-pulse">
                    <div className="aspect-[4/3] bg-[#ECECE7]" />
                    <div className="p-6 space-y-3">
                      <div className="h-3 w-1/3 bg-[#ECECE7] rounded" />
                      <div className="h-5 w-2/3 bg-[#ECECE7] rounded" />
                      <div className="h-4 w-full bg-[#ECECE7] rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-white border border-[#E4E4E0] rounded-xl p-12 text-center">
                <p className="text-sm text-[#5A5A62] mb-4">
                  No published case studies in this category yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategory('All Work')}
                  className="text-sm font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Show all work
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-12 gap-6">
                {filteredItems.map((item, idx) => {
                  const isWide = activeCategory === 'All Work' && (idx === 0 || idx === 1);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className={`${
                        isWide ? 'md:col-span-6' : 'md:col-span-4'
                      } group text-left bg-white border border-[#E4E4E0] rounded-xl overflow-hidden hover:border-[#C8C8C2] transition-colors flex flex-col cursor-pointer`}
                    >
                      <div className="aspect-[4/3] bg-[#ECECE7] overflow-hidden w-full">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between w-full">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#5A5A62] mb-2">
                            <span>{item.client}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{item.year}</span>
                          </div>
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-display text-xl font-semibold tracking-tight text-[#111113] group-hover:text-[#1D4ED8] transition-colors">
                              {item.title}
                            </h3>
                            <ArrowUpRight className="w-4 h-4 text-[#5A5A62] group-hover:text-[#1D4ED8] shrink-0 mt-1" />
                          </div>
                          <p className="text-sm text-[#5A5A62] mt-2 leading-relaxed line-clamp-2">
                            {item.summary}
                          </p>
                        </div>
                        <p className="font-mono text-xs font-medium text-[#111113] pt-4 mt-5 border-t border-[#E4E4E0]">
                          {item.metric}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Client Testimonials (adjacent to proof) */}
        <section className="border-t border-[#E4E4E0] bg-white">
          <div className="max-w-[1240px] mx-auto px-6 py-20">
            <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
              {TESTIMONIALS.map((t) => (
                <blockquote key={t.name} className="flex flex-col justify-between">
                  <p className="font-display text-xl sm:text-2xl font-medium leading-snug text-[#111113] mb-6">
                    “{t.quote}”
                  </p>
                  <footer className="text-sm text-[#5A5A62]">
                    <span className="font-semibold text-[#111113]">{t.name}</span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {t.role}, {t.company}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* Easy Project Submission Section */}
        <section id="start-project" className="border-t border-[#E4E4E0] bg-[#F8F8F6]">
          <div className="max-w-[1240px] mx-auto px-6 py-20">
            <div className="grid lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-4">
                <p className="text-sm text-[#5A5A62] mb-2">Start a Project</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#111113] mb-4">
                  Send your brief in two minutes.
                </h2>
                <p className="text-sm text-[#5A5A62] leading-relaxed mb-8">
                  Submitting a brief automatically creates your private project workspace with milestone tracking, direct real-time chat with our creative leads, file sharing, and invoice billing.
                </p>

                <div className="space-y-4 text-sm border-t border-[#E4E4E0] pt-6">
                  <div>
                    <p className="font-medium text-[#111113]">Direct Portal Access</p>
                    <p className="text-[#5A5A62] mt-0.5">
                      Track progress, share Figma or PDF assets, and pay invoices securely.
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-[#111113]">First Response</p>
                    <p className="text-[#5A5A62] mt-0.5">
                      Within one business day with timeline and scope confirmation.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <ProjectIntakeForm
                  preselectedService={preselectedService}
                  onRequireAuth={onRequireAuth}
                  onSubmitted={(projectId) => onOpenPortal('projects', projectId)}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E4E4E0] bg-white">
        <div className="max-w-[1240px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-[#111113]">
              PixelGrow
            </p>
            <p className="text-xs text-[#5A5A62] mt-1">
              Digital marketing, brand identity, and graphic design studio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#5A5A62]">
            <button type="button" onClick={() => scrollToSection('work')} className="hover:text-[#111113] cursor-pointer">
              Work
            </button>
            <button type="button" onClick={() => scrollToSection('services')} className="hover:text-[#111113] cursor-pointer">
              Services
            </button>
            <button type="button" onClick={() => scrollToSection('start-project')} className="hover:text-[#111113] cursor-pointer">
              Submit Brief
            </button>
            <button type="button" onClick={() => onOpenPortal('overview')} className="hover:text-[#111113] cursor-pointer">
              Client Portal
            </button>
            <span className="font-mono">© {new Date().getFullYear()} PixelGrow</span>
          </div>
        </div>
      </footer>

      <PortfolioLightbox
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onStartSimilar={(category) => {
          setPreselectedService(category as ProjectService);
          scrollToSection('start-project');
        }}
      />
    </div>
  );
};
