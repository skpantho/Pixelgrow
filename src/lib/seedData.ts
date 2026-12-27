import { PortfolioItem } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_agency_studio_1798364706867.jpg';

export const DEFAULT_PORTFOLIO_ITEMS: Omit<PortfolioItem, 'id' | 'authorId' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Aurora Botanical Skincare',
    client: 'Aurora Labs',
    category: 'Brand Identity',
    year: '2026',
    summary:
      'Complete visual identity, blind-embossed carton system, and apothecary dropper label architecture for a direct-to-consumer botanical skincare launch.',
    challenge:
      'Aurora entered a saturated clean-beauty market where competitors relied on loud gradients and overcrowded ingredient claims. The brand needed quiet tactile credibility across retail shelves and paid social.',
    outcome:
      'We crafted a minimalist typographic system paired with uncoated ivory stocks and subtle blind embossing, then rolled out art-directed product stills across Meta and Pinterest campaigns.',
    metric: '+186% DTC Launch Conversion in 90 Days',
    imageUrl: '/src/assets/images/portfolio_solis_brand_1798364705716.jpg',
    deliverables: ['Visual Identity', 'Packaging System', 'Typography Guide', 'Art Direction'],
    liveUrl: 'https://pixelgrow.studio/work/aurora',
    featured: true,
    published: true,
  },
  {
    title: 'FORM: ARC Campaign Series',
    client: 'ARC Architecture',
    category: 'Digital Marketing',
    year: '2026',
    summary:
      'Multi-channel print and paid digital awareness campaign structured around bold Swiss-inspired geometric posters and targeted LinkedIn demand generation.',
    challenge:
      'ARC needed to reposition from a boutique local practice to a commercial partner competing for enterprise institutional commissions across three regions.',
    outcome:
      'A disciplined cobalt-and-monochrome poster framework unified out-of-home placements, landing pages, and executive outreach sequences, lifting qualified RFP inquiries sharply.',
    metric: '+140% Qualified Inbound Leads in 6 Months',
    imageUrl: '/src/assets/images/portfolio_kinetik_campaign_1798364707328.jpg',
    deliverables: ['Campaign Strategy', 'OOH Poster Series', 'Paid Social Funnel', 'Landing Pages'],
    liveUrl: 'https://pixelgrow.studio/work/form-arc',
    featured: true,
    published: true,
  },
  {
    title: 'Meridian Commerce Platform',
    client: 'Meridian Studio',
    category: 'Web Design',
    year: '2025',
    summary:
      'High-speed editorial storefront and B2B client ordering workflow engineered to shorten product discovery and boost average order value.',
    challenge:
      'Legacy templates caused sluggish mobile load times and a high drop-off rate between product specification sheets and quote requests.',
    outcome:
      'We redesigned the information architecture, built a reusable design system, and introduced streamlined checkout and self-serve account dashboards.',
    metric: '4.6× Paid Return on Ad Spend',
    imageUrl: '/src/assets/images/portfolio_meridian_web_1798364707395.jpg',
    deliverables: ['UX Research', 'Design System', 'Storefront UI', 'CRO Testing'],
    liveUrl: 'https://pixelgrow.studio/work/meridian',
    featured: false,
    published: true,
  },
  {
    title: 'Lund & Co. Coffee Roasters',
    client: 'Lund & Co.',
    category: 'Graphic Design',
    year: '2025',
    summary:
      'Single-origin packaging collection uniting matte charcoal tins and tactile off-white kraft bags with clear roast notes and origin provenance.',
    challenge:
      'Specialty grocery buyers needed instant shelf legibility across six rotating origins without costly custom bag runs for every seasonal harvest.',
    outcome:
      'A modular label grid allowed rapid seasonal printing while elevating shelf contrast across 85 independent stockists.',
    metric: '+68% Retail Wholesale Accounts in 4 Months',
    imageUrl: '/src/assets/images/portfolio_nordic_packaging_1798364707866.jpg',
    deliverables: ['Packaging Design', 'Modular Label Grid', 'Print Production', 'Lookbook'],
    liveUrl: 'https://pixelgrow.studio/work/lund-roasters',
    featured: false,
    published: true,
  },
  {
    title: 'Cobalt Glass Identity Study',
    client: 'Vanguard Acoustics',
    category: 'Brand Identity',
    year: '2026',
    summary:
      'Sculptural visual language, sonic launch art direction, and motion guidelines built for an architectural audio hardware company.',
    challenge:
      'Vanguard required a distinctive visual motif that communicated acoustic clarity and precision material craft across trade shows and digital film.',
    outcome:
      'Translucent layered glass photography established an unmistakable visual anchor used across keynote decks, web heroes, and print monographs.',
    metric: '$2.4M Pre-Order Pipeline Generated',
    imageUrl: '/src/assets/images/portfolio_vanguard_motion_1798364707349.jpg',
    deliverables: ['Art Direction', 'Motion Language', 'Keynote System', 'Launch Kit'],
    liveUrl: 'https://pixelgrow.studio/work/vanguard',
    featured: false,
    published: true,
  },
];

export const CAPABILITIES = [
  {
    index: '01',
    title: 'Brand Identity & Graphic Design',
    description:
      'Cohesive visual systems, typography hierarchies, packaging structures, and print guidelines crafted so your company looks unmistakable on shelf and screen.',
    deliverables: 'Logotypes · Brand Books · Packaging · Print Collateral',
    span: 'lg:col-span-7',
  },
  {
    index: '02',
    title: 'Performance Marketing & SEO',
    description:
      'Paid search, Meta and LinkedIn acquisition, technical SEO, and attribution dashboards focused on qualified pipeline rather than vanity impressions.',
    deliverables: 'Paid Acquisition · SEO Architecture · Analytics · Funnels',
    span: 'lg:col-span-5',
  },
  {
    index: '03',
    title: 'Web Design & Conversion Systems',
    description:
      'Fast editorial websites, landing pages, and commerce experiences engineered to turn first-time visitors into booked calls and paid orders.',
    deliverables: 'UI/UX Design · Design Systems · CRO · CMS Setup',
    span: 'lg:col-span-5',
  },
  {
    index: '04',
    title: 'Campaign Creative & Motion',
    description:
      'Art-directed photography, ad variation suites, launch decks, and social storytelling delivered on predictable weekly sprint schedules.',
    deliverables: 'Ad Creative · Art Direction · Pitch Decks · Social Kits',
    span: 'lg:col-span-7',
  },
];

export const PROOF_METRICS = [
  { value: '$18.4M+', label: 'Client revenue tracked (2023–2026)' },
  { value: '142', label: 'Brand, design, and web launches' },
  { value: '4.8×', label: 'Average paid acquisition ROAS' },
  { value: '96%', label: 'Annual client retention rate' },
];

export const TESTIMONIALS = [
  {
    quote:
      'Before PixelGrow, our packaging felt invisible in retail buyers’ meetings. After the rebrand and launch ads, wholesale accounts jumped 68% within four months.',
    name: 'Henrik Lindholm',
    role: 'Founder',
    company: 'Lund & Co. Coffee Roasters',
  },
  {
    quote:
      'Having one portal where our team can drop briefs, review proofs in real-time chat, and settle invoices cut weekly agency email threads down to almost zero.',
    name: 'Camille Moreau',
    role: 'VP of Marketing',
    company: 'Aurora Botanical Labs',
  },
];

export const DEFAULT_MILESTONES = [
  'Discovery & Creative Brief Alignment',
  'Concept Direction & Moodboard Review',
  'Primary Design & Campaign Execution',
  'Client Feedback & Final Revisions',
  'Asset Handoff & Launch QA',
];

export const BUDGET_OPTIONS = [
  '$2,500 – $5,000',
  '$5,000 – $12,000',
  '$12,000 – $25,000',
  '$25,000+',
] as const;

export const PORTFOLIO_IMAGE_PRESETS = [
  { label: 'Skincare Packaging', url: '/src/assets/images/portfolio_solis_brand_1798364705716.jpg' },
  { label: 'Campaign Posters', url: '/src/assets/images/portfolio_kinetik_campaign_1798364707328.jpg' },
  { label: 'Web Platform', url: '/src/assets/images/portfolio_meridian_web_1798364707395.jpg' },
  { label: 'Coffee Packaging', url: '/src/assets/images/portfolio_nordic_packaging_1798364707866.jpg' },
  { label: 'Cobalt Glass Study', url: '/src/assets/images/portfolio_vanguard_motion_1798364707349.jpg' },
  { label: 'Creative Studio', url: '/src/assets/images/hero_agency_studio_1798364706867.jpg' },
];
