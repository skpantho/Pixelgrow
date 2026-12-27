import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  MessageSquare,
  Receipt,
  FolderKanban,
} from 'lucide-react';
import { Navbar } from './Navbar';
import { SafeImage } from './SafeImage';
import { PortfolioLightbox } from './PortfolioLightbox';
import { ProjectIntakeForm } from './ProjectIntakeForm';
import { fetchPublishedPortfolio } from '../lib/firestoreService';
import {
  CAPABILITIES,
  HERO_IMAGE_URL,
  PORTFOLIO_IMAGE_PRESETS,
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

const CAPABILITY_META: {
  image: string;
  timeline: string;
  outcome: string;
  service: ProjectService;
}[] = [
  {
    image: PORTFOLIO_IMAGE_PRESETS[0].url,
    timeline: '4–6 weeks typical sprint',
    outcome: 'Unified brand book, print-ready packaging, and social templates.',
    service: 'Brand Identity',
  },
  {
    image: PORTFOLIO_IMAGE_PRESETS[1].url,
    timeline: 'Ongoing monthly growth sprint',
    outcome: 'Full-funnel paid acquisition, technical SEO, and ROAS reporting.',
    service: 'Digital Marketing',
  },
  {
    image: PORTFOLIO_IMAGE_PRESETS[2].url,
    timeline: '5–8 weeks design to launch',
    outcome: 'Editorial storefront, design system, and high-converting checkout.',
    service: 'Web Design',
  },
  {
    image: PORTFOLIO_IMAGE_PRESETS[4].url,
    timeline: 'Weekly creative delivery',
    outcome: 'Art-directed campaign visuals, pitch decks, and launch motion kits.',
    service: 'Graphic Design',
  },
];

const MARQUEE_WORDS = [
  'Brand Identity',
  'Graphic Design',
  'Packaging Systems',
  'Performance Marketing',
  'Web Design',
  'Campaign Creative',
  'Real-Time Client Portal',
  'Invoice Tracking',
];

type PreviewTab = 'tracker' | 'chat' | 'invoices';

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenPortal,
  onRequireAuth,
}) => {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'All Work' | PortfolioCategory>('All Work');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [activeCapIdx, setActiveCapIdx] = useState(0);
  const [previewTab, setPreviewTab] = useState<PreviewTab>('tracker');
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

  const activeCap = CAPABILITIES[activeCapIdx];
  const activeCapMeta = CAPABILITY_META[activeCapIdx];

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#111113] flex flex-col">
      <Navbar
        onNavigateSection={scrollToSection}
        onOpenPortal={() => onOpenPortal('overview')}
        onStartProject={() => scrollToSection('start-project')}
      />

      <main className="flex-1">
        {/* Dramatic Obsidian Studio Hero */}
        <section className="relative bg-[#0C0C0E] text-[#F5F4F0] studio-grid-dark overflow-hidden">
          <div className="max-w-[1280px] mx-auto px-6 pt-12 pb-12 lg:pt-16 lg:pb-16">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div>
                  <p className="text-xs font-mono text-[#A1A1AA] tracking-wide mb-6">
                    PixelGrow Studio · Brand Design &amp; Digital Marketing
                  </p>
                  <h1 className="font-display text-[clamp(2.65rem,5vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[#F5F4F0] mb-7">
                    Design that earns attention. Growth you can trace.
                  </h1>
                  <p className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-[46ch] mb-10">
                    An independent creative and performance agency pairing sharp visual craft with a private client portal for briefs, live file-sharing chat, milestones, and invoices.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => scrollToSection('start-project')}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Start a Project
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPortal('overview')}
                    className="text-sm font-medium text-[#F5F4F0] hover:text-[#60A5FA] underline underline-offset-4 decoration-white/30 hover:decoration-[#60A5FA] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Enter Client Portal
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <div className="relative rounded-lg overflow-hidden bg-[#18181B] border border-white/12 aspect-[16/11] lg:aspect-auto lg:flex-1 min-h-[320px]">
                  <SafeImage
                    src={HERO_IMAGE_URL}
                    alt="PixelGrow architectural creative design studio"
                    fallbackTitle="PixelGrow Studio"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-white/75">Featured Studio Practice</p>
                      <p className="font-display text-lg font-semibold text-white mt-0.5">
                        Brand Systems · Paid Growth · Web
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToSection('work')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-white border border-white/30 hover:border-white bg-black/35 backdrop-blur-xs px-3.5 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      View Plates
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-width Architectural Proof Strip */}
            <div className="mt-14 pt-8 border-t border-white/12 grid grid-cols-2 lg:grid-cols-4 gap-8">
              {PROOF_METRICS.map((metric, i) => (
                <div
                  key={metric.label}
                  className={i > 0 ? 'lg:border-l lg:border-white/10 lg:pl-8' : ''}
                >
                  <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F4F0] tabular-nums">
                    {metric.value}
                  </p>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1.5">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Kinetic Studio Ribbon */}
        <div className="bg-[#1D4ED8] text-white py-3.5 overflow-hidden border-b border-black/10" aria-hidden="true">
          <div className="animate-marquee text-xs sm:text-sm font-medium tracking-wide">
            {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, idx) => (
              <span key={`${word}-${idx}`} className="mx-6 whitespace-nowrap opacity-95">
                {word}
                <span className="ml-6 opacity-45">·</span>
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Swiss Capabilities Index */}
        <section id="services" className="bg-[#F5F4F0] studio-grid-light border-b border-[#D8D6CE]">
          <div className="max-w-[1280px] mx-auto px-6 py-20 lg:py-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-xs font-mono text-[#5A5A62] mb-2">01 · Capabilities Index</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111113]">
                  Select a discipline to inspect our process.
                </h2>
              </div>
              <p className="text-sm text-[#5A5A62] max-w-xs">
                Every scope runs on visible weekly milestones with direct creative-lead access.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-10 items-start">
              {/* Left: Clickable Editorial Ledger */}
              <div className="lg:col-span-7 border-t border-[#D8D6CE]">
                {CAPABILITIES.map((cap, idx) => {
                  const active = idx === activeCapIdx;
                  const meta = CAPABILITY_META[idx];
                  return (
                    <div
                      key={cap.index}
                      className="border-b border-[#D8D6CE] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveCapIdx(idx)}
                        className="w-full py-6 text-left flex items-start justify-between gap-6 group cursor-pointer"
                      >
                        <div className="flex items-baseline gap-5 min-w-0">
                          <span
                            className={`font-mono text-xs shrink-0 transition-colors ${
                              active ? 'text-[#1D4ED8] font-semibold' : 'text-[#5A5A62]'
                            }`}
                          >
                            {cap.index}
                          </span>
                          <div>
                            <h3
                              className={`font-display text-xl sm:text-2xl font-semibold tracking-tight transition-colors ${
                                active
                                  ? 'text-[#111113]'
                                  : 'text-[#5A5A62] group-hover:text-[#111113]'
                              }`}
                            >
                              {cap.title}
                            </h3>
                            {active && (
                              <div className="mt-3 space-y-3 max-w-[54ch]">
                                <p className="text-sm sm:text-base text-[#111113]/80 leading-relaxed">
                                  {cap.description}
                                </p>
                                <p className="text-xs text-[#5A5A62]">{cap.deliverables}</p>
                                <p className="text-xs font-mono text-[#1D4ED8]">
                                  {meta.timeline}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        <ArrowUpRight
                          className={`w-5 h-5 shrink-0 mt-1 transition-transform ${
                            active
                              ? 'text-[#1D4ED8] rotate-45'
                              : 'text-[#A1A1AA] group-hover:text-[#111113]'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Right: Live Discipline Preview Frame */}
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <div className="bg-white border border-[#D8D6CE] rounded-lg overflow-hidden">
                  <div className="aspect-[4/3] bg-[#ECEBE4] overflow-hidden">
                    <SafeImage
                      src={activeCapMeta.image}
                      alt={activeCap.title}
                      fallbackTitle={activeCap.title}
                      className="w-full h-full object-cover transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-mono text-[#5A5A62] mb-1">
                      Discipline {activeCap.index} · {activeCapMeta.timeline}
                    </p>
                    <p className="text-sm text-[#111113] leading-relaxed mb-5">
                      {activeCapMeta.outcome}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPreselectedService(activeCapMeta.service);
                        scrollToSection('start-project');
                      }}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                    >
                      Start a {activeCapMeta.service} Brief
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dark Monograph Portfolio Gallery */}
        <section id="work" className="bg-[#0C0C0E] text-[#F5F4F0]">
          <div className="max-w-[1280px] mx-auto px-6 py-20 lg:py-24">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs font-mono text-[#A1A1AA] mb-2">02 · Selected Portfolio</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F4F0]">
                  Client work &amp; measured outcomes
                </h2>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/8 rounded-lg self-start border border-white/10">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveCategory(tab)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeCategory === tab
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#A1A1AA] hover:text-white'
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
                  <div key={n} className="bg-[#141418] border border-white/10 rounded-lg overflow-hidden animate-pulse">
                    <div className="aspect-[4/3] bg-white/5" />
                    <div className="p-6 space-y-3">
                      <div className="h-3 w-1/3 bg-white/10 rounded" />
                      <div className="h-5 w-2/3 bg-white/10 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-[#141418] border border-white/10 rounded-lg p-12 text-center">
                <p className="text-sm text-[#A1A1AA] mb-4">
                  No published case studies in this category yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategory('All Work')}
                  className="text-sm font-medium text-[#60A5FA] hover:underline cursor-pointer"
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
                      } group text-left bg-[#141418] border border-white/10 rounded-lg overflow-hidden hover:border-white/30 transition-colors flex flex-col cursor-pointer`}
                    >
                      <div className="relative aspect-[4/3] bg-[#1D1D22] overflow-hidden w-full">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
                        <span className="absolute top-3.5 left-3.5 font-mono text-[11px] text-white/90 bg-black/55 backdrop-blur-xs px-2.5 py-1 rounded">
                          Plate {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between w-full">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#A1A1AA] mb-2">
                            <span>{item.client}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{item.year}</span>
                          </div>
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-display text-xl font-semibold tracking-tight text-[#F5F4F0] group-hover:text-[#60A5FA] transition-colors">
                              {item.title}
                            </h3>
                            <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#60A5FA] shrink-0 mt-1" />
                          </div>
                          <p className="text-sm text-[#A1A1AA] mt-2 leading-relaxed line-clamp-2">
                            {item.summary}
                          </p>
                        </div>
                        <p className="font-mono text-xs font-medium text-[#60A5FA] pt-4 mt-5 border-t border-white/10">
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

        {/* Interactive Client Portal Experience Preview */}
        <section id="portal-preview" className="bg-[#F5F4F0] border-b border-[#D8D6CE]">
          <div className="max-w-[1280px] mx-auto px-6 py-20 lg:py-24">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-mono text-[#5A5A62] mb-2">03 · Client Portal</p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111113] mb-3">
                    Built to replace messy email threads.
                  </h2>
                  <p className="text-sm sm:text-base text-[#5A5A62] leading-relaxed">
                    Every client receives a private workspace connected in real time to our design and marketing team.
                  </p>
                </div>

                <div className="space-y-2">
                  {[
                    {
                      id: 'tracker' as PreviewTab,
                      icon: <FolderKanban className="w-4 h-4" />,
                      title: 'Project & Milestone Tracking',
                      desc: 'Check live completion progress, deadlines, and deliverable checklists.',
                    },
                    {
                      id: 'chat' as PreviewTab,
                      icon: <MessageSquare className="w-4 h-4" />,
                      title: 'Real-Time Chat & File Sharing',
                      desc: 'Discuss revisions live and keep PDFs, proofs, and briefs inside one vault.',
                    },
                    {
                      id: 'invoices' as PreviewTab,
                      icon: <Receipt className="w-4 h-4" />,
                      title: 'Invoices & Payment Records',
                      desc: 'Inspect itemized invoices, print receipts, and confirm payments online.',
                    },
                  ].map((tab) => {
                    const active = previewTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPreviewTab(tab.id)}
                        className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-white border-[#1D4ED8]/40'
                            : 'bg-transparent border-transparent hover:bg-white/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#111113]">
                          <span className={active ? 'text-[#1D4ED8]' : 'text-[#5A5A62]'}>
                            {tab.icon}
                          </span>
                          {tab.title}
                        </div>
                        <p className="text-xs text-[#5A5A62] mt-1 pl-6 leading-relaxed">
                          {tab.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPortal('overview')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#111113] hover:bg-[#27272A] rounded-md transition-colors cursor-pointer"
                >
                  Open Live Portal
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="lg:col-span-7">
                <div className="bg-[#0C0C0E] text-[#F5F4F0] rounded-xl border border-[#27272A] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between text-xs font-mono text-[#A1A1AA]">
                    <span>PixelGrow Workspace · Preview</span>
                    <span>
                      {previewTab === 'tracker'
                        ? 'Milestones'
                        : previewTab === 'chat'
                        ? 'Messages'
                        : 'Billing'}
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 min-h-[300px] flex flex-col justify-between">
                    {previewTab === 'tracker' && (
                      <div className="space-y-5">
                        <div className="flex items-end justify-between border-b border-white/10 pb-4">
                          <div>
                            <p className="text-xs text-[#A1A1AA]">Brand Identity · Retainer</p>
                            <h3 className="font-display text-xl font-semibold mt-0.5">
                              Autumn Packaging Launch
                            </h3>
                          </div>
                          <span className="font-mono text-2xl font-semibold text-[#60A5FA] tabular-nums">
                            60%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="w-[60%] h-full bg-[#2563EB]" />
                        </div>
                        <ul className="space-y-3 text-sm pt-1">
                          {[
                            { t: 'Discovery & Brief Alignment', done: true },
                            { t: 'Concept Direction & Packaging Grid', done: true },
                            { t: 'Production Artwork & Dielines', done: true },
                            { t: 'Client Proof Review & Revisions', done: false },
                          ].map((row) => (
                            <li key={row.t} className="flex items-center justify-between gap-4">
                              <span className={`flex items-center gap-2.5 ${row.done ? 'text-[#A1A1AA] line-through' : 'text-white'}`}>
                                <CheckCircle2
                                  className={`w-4 h-4 ${row.done ? 'text-[#22C55E]' : 'text-white/25'}`}
                                />
                                {row.t}
                              </span>
                              <span className="text-xs font-mono text-[#A1A1AA]">
                                {row.done ? 'Done' : 'Active'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {previewTab === 'chat' && (
                      <div className="space-y-4">
                        <div className="max-w-[82%] bg-white/8 border border-white/10 rounded-lg p-3.5 text-sm">
                          <p className="text-[11px] font-mono text-[#A1A1AA] mb-1">
                            Agency Lead · 10:14 AM
                          </p>
                          <p className="text-white/95">
                            Uploaded the revised matte carton proofs with blind-emboss specs for your team review.
                          </p>
                          <div className="mt-2.5 inline-flex items-center gap-2 text-xs text-[#60A5FA] bg-[#2563EB]/15 px-3 py-1.5 rounded">
                            <FileText className="w-3.5 h-3.5" />
                            carton_proofs_v2.pdf · 4.2 MB
                          </div>
                        </div>
                        <div className="max-w-[78%] ml-auto bg-[#2563EB] text-white rounded-lg p-3.5 text-sm">
                          <p className="text-[11px] font-mono text-white/75 mb-1">
                            Client · 10:22 AM
                          </p>
                          <p>
                            Typography balance looks sharp. Ready to move into final press files this week.
                          </p>
                        </div>
                      </div>
                    )}

                    {previewTab === 'invoices' && (
                      <div className="space-y-5">
                        <div className="flex items-end justify-between border-b border-white/10 pb-4">
                          <div>
                            <p className="font-mono text-xs text-[#A1A1AA]">INV-2026-4108</p>
                            <h3 className="font-display text-xl font-semibold mt-0.5">
                              Brand Identity Milestone 2
                            </h3>
                          </div>
                          <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                            $4,250
                          </span>
                        </div>
                        <div className="space-y-2.5 text-xs font-mono">
                          <div className="flex justify-between text-[#A1A1AA]">
                            <span>Packaging Dieline Architecture</span>
                            <span>$2,800</span>
                          </div>
                          <div className="flex justify-between text-[#A1A1AA]">
                            <span>Art Direction &amp; Print Proofs</span>
                            <span>$1,450</span>
                          </div>
                          <div className="flex justify-between text-[#22C55E] pt-3 border-t border-white/10">
                            <span>Status</span>
                            <span>Ready for Payment / Printable</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-white border-b border-[#D8D6CE]">
          <div className="max-w-[1280px] mx-auto px-6 py-20">
            <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
              {TESTIMONIALS.map((t, idx) => (
                <blockquote
                  key={t.name}
                  className={idx === 1 ? 'md:border-l md:border-[#D8D6CE] md:pl-12 lg:pl-16 flex flex-col justify-between' : 'flex flex-col justify-between'}
                >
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

        {/* Project Intake Studio */}
        <section id="start-project" className="bg-[#F5F4F0] studio-grid-light">
          <div className="max-w-[1280px] mx-auto px-6 py-20 lg:py-24">
            <div className="grid lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-4 bg-[#0C0C0E] text-[#F5F4F0] rounded-xl p-8">
                <p className="text-xs font-mono text-[#A1A1AA] mb-3">04 · Start a Project</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight mb-4">
                  Send your brief in two minutes.
                </h2>
                <p className="text-sm text-[#A1A1AA] leading-relaxed mb-8">
                  Submitting creates your private project channel with milestones, live file-sharing chat, and transparent invoicing right away.
                </p>

                <div className="space-y-4 text-sm border-t border-white/12 pt-6">
                  <div>
                    <p className="font-medium text-white">Direct Creative Leads</p>
                    <p className="text-xs text-[#A1A1AA] mt-1">
                      Work directly with senior designers and growth strategists.
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-white">One-Day Kickoff Response</p>
                    <p className="text-xs text-[#A1A1AA] mt-1">
                      Timeline confirmation and kickoff call within one business day.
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

      {/* Quiet Obsidian Footer */}
      <footer className="bg-[#0C0C0E] text-[#F5F4F0] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-bold tracking-tight">PixelGrow</p>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Digital marketing, brand identity, and graphic design studio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#A1A1AA]">
            <button type="button" onClick={() => scrollToSection('work')} className="hover:text-white cursor-pointer">
              Work
            </button>
            <button type="button" onClick={() => scrollToSection('services')} className="hover:text-white cursor-pointer">
              Capabilities
            </button>
            <button type="button" onClick={() => scrollToSection('start-project')} className="hover:text-white cursor-pointer">
              Submit Brief
            </button>
            <button type="button" onClick={() => onOpenPortal('overview')} className="hover:text-white cursor-pointer">
              Client Portal
            </button>
            <span className="font-mono">© {new Date().getFullYear()} PixelGrow</span>
          </div>
        </div>
      </footer>

      <PortfolioLightbox
        item={selectedItem}
        allItems={filteredItems}
        onSelect={setSelectedItem}
        onClose={() => setSelectedItem(null)}
        onStartSimilar={(category) => {
          setPreselectedService(category as ProjectService);
          scrollToSection('start-project');
        }}
      />
    </div>
  );
};
