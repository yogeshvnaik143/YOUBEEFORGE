import type {
  AnimationEffectId,
  BudgetRangeId,
  ClientRequestDraft,
  ColorPaletteId,
  CornerStyleId,
  DeliveryTimelineId,
  FontStyleId,
  FooterStyleVariant,
  HeaderStyleVariant,
  HeroStyleVariant,
  HomeSectionBlockId,
  IndustryAdaptiveProfile,
  MustHaveFeatureId,
  PreferredContactMethod,
  TargetCustomerScope,
  VisualStyleId,
  WebsiteCategoryId,
  WebsiteLanguageId,
  WebsiteLayoutConfig,
  WebsitePageId,
  WebsiteStyleConfig,
  WebsiteThemePreference,
  WizardStepNumber,
} from '../types/portal';

export const YOUBEEFORGE_INFO = {
  studioName: 'YouBeeForge',
  ownerName: 'Yashwant',
  phone: '+91 8088577045',
  whatsappDigits: '918088577045',
  email: 'youbeeforge@gmail.com',
  location: 'Gokarna / Uttara Kannada, Karnataka, India',
  portalUrl: 'https://youbeeforge.vercel.app/',
  tagline: 'Web Engineering & Digital Architecture',
};

export interface WizardStepMeta {
  step: WizardStepNumber;
  shortLabel: string;
  title: string;
  description: string;
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  {
    step: 1,
    shortLabel: 'Profile',
    title: 'Client & Organization Profile',
    description: 'Identity, contact validation & assets',
  },
  {
    step: 2,
    shortLabel: 'Scope',
    title: 'Domain & Functional Scope',
    description: 'Industry category, modules & delivery',
  },
  {
    step: 3,
    shortLabel: 'Visual System',
    title: 'Theme, Palette & Typography',
    description: 'Color system, font stack & geometry',
  },
  {
    step: 4,
    shortLabel: 'Architecture',
    title: 'Pages, Sections & Motion',
    description: 'Sitemap, layout sequence & choreography',
  },
  {
    step: 5,
    shortLabel: 'Blueprint',
    title: 'Project Specification Document',
    description: 'Technical Blueprint verification & submission',
  },
];

export const PREFERRED_CONTACT_OPTIONS: Array<{
  id: PreferredContactMethod;
  label: string;
}> = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'call', label: 'Voice Call' },
  { id: 'email', label: 'Email' },
];

export const WEBSITE_CATEGORY_OPTIONS: Array<{
  id: WebsiteCategoryId;
  label: string;
  shortDesc: string;
}> = [
  {
    id: 'local_shop',
    label: 'Local Retail & Commerce',
    shortDesc: 'Storefront, showroom, distributor or retail catalog',
  },
  {
    id: 'online_store',
    label: 'E-Commerce Platform',
    shortDesc: 'Direct-to-consumer storefront with cart & UPI checkout',
  },
  {
    id: 'clinic_hospital',
    label: 'Healthcare & Clinical',
    shortDesc: 'Hospital, clinic, pharmacy or diagnostic center',
  },
  {
    id: 'travel_hotel',
    label: 'Hospitality & Mobility',
    shortDesc: 'Hotels, homestays, fleet operators & tour desks',
  },
  {
    id: 'restaurant_cafe',
    label: 'Food & Hospitality',
    shortDesc: 'Restaurants, cafes, cloud kitchens & bakeries',
  },
  {
    id: 'school_college',
    label: 'Education & EdTech',
    shortDesc: 'Institutes, academies, coaching & admissions portals',
  },
  {
    id: 'real_estate',
    label: 'Real Estate & Construction',
    shortDesc: 'Property listings, builders, architects & interiors',
  },
  {
    id: 'portfolio_agency',
    label: 'Corporate Agency & Consulting',
    shortDesc: 'B2B firms, legal, finance, studios & consultants',
  },
  {
    id: 'digital_service',
    label: 'Digital Services & E-Governance',
    shortDesc: 'CSC portals, insurance, fintech & online facilitation',
  },
  {
    id: 'agriculture_farm',
    label: 'Agri-Tech & Farm Direct',
    shortDesc: 'Organic estates, spice producers & B2B agri supply',
  },
  {
    id: 'other',
    label: 'Custom Enterprise Solution',
    shortDesc: 'Bespoke web application or specialized vertical',
  },
];

export const TARGET_CUSTOMER_OPTIONS: Array<{
  id: TargetCustomerScope;
  label: string;
  hint: string;
}> = [
  { id: 'local_town', label: 'Local / Hyperlocal', hint: 'City & surrounding radius' },
  { id: 'district_state', label: 'Regional / State', hint: 'Multi-district footprint' },
  { id: 'all_india', label: 'Pan-India', hint: 'Nationwide service & logistics' },
  { id: 'international', label: 'Global / Export', hint: 'International enterprise reach' },
];

export const WEBSITE_LANGUAGE_OPTIONS: Array<{
  id: WebsiteLanguageId;
  label: string;
}> = [
  { id: 'english', label: 'English' },
  { id: 'kannada', label: 'Kannada (ಕನ್ನಡ)' },
  { id: 'hindi', label: 'Hindi (हिन्दी)' },
  { id: 'marathi', label: 'Marathi (मराठी)' },
  { id: 'konkani', label: 'Konkani' },
  { id: 'other', label: 'Other' },
];

export const MUST_HAVE_FEATURE_OPTIONS: Array<{
  id: MustHaveFeatureId;
  label: string;
  hint: string;
}> = [
  {
    id: 'whatsapp_chat_order',
    label: 'WhatsApp Lead & Order Integration',
    hint: 'Direct pre-filled WhatsApp inquiry triggers',
  },
  {
    id: 'inquiry_callback_form',
    label: 'Structured Lead Capture Form',
    hint: 'Validated inquiry & callback routing',
  },
  {
    id: 'appointment_booking',
    label: 'Slot & Appointment Scheduler',
    hint: 'Date/time reservation & booking workflow',
  },
  {
    id: 'price_list',
    label: 'Dynamic Catalog & Rate Matrix',
    hint: 'Structured service tiers, SKUs & pricing',
  },
  {
    id: 'upi_online_payment',
    label: 'UPI & Payment Gateway Checkout',
    hint: 'Razorpay, PhonePe, GPay & invoice links',
  },
  {
    id: 'photo_video_gallery',
    label: 'Media & Portfolio Showcase',
    hint: 'Optimized image grids & video embeds',
  },
  {
    id: 'google_map_box',
    label: 'Interactive Location & Directions',
    hint: 'Embedded map viewport & route triggers',
  },
  {
    id: 'customer_reviews',
    label: 'Verified Testimonials Module',
    hint: 'Client ratings & Google review highlights',
  },
  {
    id: 'pdf_brochure_download',
    label: 'Document & Brochure Downloads',
    hint: 'One-click PDF catalogs, menus & specs',
  },
  {
    id: 'self_edit_admin',
    label: 'Content Management Dashboard',
    hint: 'Self-service CMS for pricing & inventory updates',
  },
];

export const DELIVERY_TIMELINE_OPTIONS: Array<{
  id: DeliveryTimelineId;
  label: string;
  hint: string;
}> = [
  { id: 'urgent_1_week', label: 'Expedited (5–7 Days)', hint: 'Priority delivery sprint' },
  { id: 'standard_2_3_weeks', label: 'Standard (2–3 Weeks)', hint: 'Full QA & staging review' },
  { id: 'flexible_1_month', label: 'Extended (4+ Weeks)', hint: 'Multi-phase rollout' },
];

export const BUDGET_RANGE_OPTIONS: Array<{
  id: BudgetRangeId;
  label: string;
  hint: string;
}> = [
  { id: 'under_10k', label: 'Under ₹10,000', hint: 'Essential launch tier' },
  { id: '10k_20k', label: '₹10,000 – ₹20,000', hint: 'Standard multi-page architecture' },
  { id: '20k_40k', label: '₹20,000 – ₹40,000', hint: 'Custom UI + interactive modules' },
  { id: '40k_plus', label: '₹40,000+', hint: 'Enterprise / commerce platform' },
  { id: 'not_sure', label: 'Request Engineering Estimate', hint: 'Scope-based proposal' },
];

// ============================================================================
// STEP 3: VISUAL DESIGN SYSTEM CATALOGS
// ============================================================================

export const WEBSITE_THEME_OPTIONS: Array<{
  id: WebsiteThemePreference;
  label: string;
  tagline: string;
  bestFor: string;
}> = [
  {
    id: 'dark',
    label: 'OLED Dark Mode',
    tagline: 'True-black surfaces with luminous accents',
    bestFor: 'Tech, Luxury, Automotive, Agencies',
  },
  {
    id: 'light',
    label: 'Crisp Light Mode',
    tagline: 'High-contrast daylight surfaces & clarity',
    bestFor: 'Healthcare, Education, Corporate, Retail',
  },
  {
    id: 'both',
    label: 'Dual Mode (Dark + Light Toggle)',
    tagline: 'Independent Dark & Light palette systems',
    bestFor: 'Enterprise SaaS, Hospitality, Commerce',
  },
];

export interface ColorPaletteOption {
  id: ColorPaletteId;
  name: string;
  vibe: string;
  primary: string;
  accent: string;
  darkBg: string;
  lightBg: string;
  bestFor: string;
}

export const COLOR_PALETTE_OPTIONS: ColorPaletteOption[] = [
  {
    id: 'royal_gold_black',
    name: 'Obsidian & Amber Gold',
    vibe: 'Executive · High Contrast',
    primary: '#F59E0B',
    accent: '#10B981',
    darkBg: '#09090B',
    lightBg: '#FFFDF7',
    bestFor: 'Agencies, Luxury, Corporate',
  },
  {
    id: 'trust_blue_white',
    name: 'Enterprise Cobalt',
    vibe: 'Clinical · Authoritative',
    primary: '#2563EB',
    accent: '#0EA5E9',
    darkBg: '#071021',
    lightBg: '#F8FAFC',
    bestFor: 'Healthcare, Education, FinTech',
  },
  {
    id: 'ocean_teal',
    name: 'Coastal Deep Teal',
    vibe: 'Hospitality · Calm',
    primary: '#0D9488',
    accent: '#F59E0B',
    darkBg: '#041717',
    lightBg: '#F0FDFA',
    bestFor: 'Travel, Hotels, Clinics',
  },
  {
    id: 'fresh_leaf_green',
    name: 'Botanical Emerald',
    vibe: 'Organic · Sustainable',
    primary: '#16A34A',
    accent: '#84CC16',
    darkBg: '#06150C',
    lightBg: '#F7FEE7',
    bestFor: 'Agri-Tech, Wellness, Organics',
  },
  {
    id: 'cyber_slate_cyan',
    name: 'Precision Slate & Cyan',
    vibe: 'SaaS · Technical',
    primary: '#06B6D4',
    accent: '#6366F1',
    darkBg: '#030712',
    lightBg: '#F8FAFC',
    bestFor: 'IT Services, Digital Portals, SaaS',
  },
  {
    id: 'modern_monochrome',
    name: 'Architectural Graphite',
    vibe: 'Minimal · Swiss Grid',
    primary: '#18181B',
    accent: '#F59E0B',
    darkBg: '#000000',
    lightBg: '#FFFFFF',
    bestFor: 'Real Estate, Architects, Studios',
  },
  {
    id: 'deep_purple_indigo',
    name: 'Electric Indigo',
    vibe: 'Digital · Product-Led',
    primary: '#6366F1',
    accent: '#A855F7',
    darkBg: '#09071A',
    lightBg: '#F5F3FF',
    bestFor: 'EdTech, Agencies, Digital Hubs',
  },
  {
    id: 'warm_saffron_cream',
    name: 'Heritage Saffron',
    vibe: 'Culinary · Warm',
    primary: '#EA580C',
    accent: '#D97706',
    darkBg: '#170B04',
    lightBg: '#FFF7ED',
    bestFor: 'Restaurants, Local Retail, Catering',
  },
  {
    id: 'emerald_obsidian',
    name: 'Wealth Jade & Onyx',
    vibe: 'Financial · Sovereign',
    primary: '#059669',
    accent: '#FBBF24',
    darkBg: '#050A08',
    lightBg: '#ECFDF5',
    bestFor: 'Insurance, Consulting, Real Estate',
  },
  {
    id: 'luxury_rose_gold',
    name: 'Atelier Rose Bronze',
    vibe: 'Boutique · Refined',
    primary: '#E11D48',
    accent: '#F472B6',
    darkBg: '#16070D',
    lightBg: '#FFF1F2',
    bestFor: 'E-Commerce, Apparel, Salons',
  },
  {
    id: 'sunset_coral',
    name: 'Signal Coral & Navy',
    vibe: 'Conversion · Energetic',
    primary: '#F43F5E',
    accent: '#FB923C',
    darkBg: '#13070C',
    lightBg: '#FFF5F5',
    bestFor: 'D2C Brands, Food Delivery, Retail',
  },
  {
    id: 'earthy_terracotta',
    name: 'Terracotta & Sandstone',
    vibe: 'Artisanal · Architectural',
    primary: '#C2410C',
    accent: '#CA8A04',
    darkBg: '#150C07',
    lightBg: '#FEFCE8',
    bestFor: 'Interiors, Homestays, Craft Commerce',
  },
];

export interface FontStyleOption {
  id: FontStyleId;
  name: string;
  pairingLabel: string;
  tagline: string;
  sampleHeading: string;
  sampleSubtext: string;
  fontFamily: string;
  bodyFontFamily: string;
  headingWeight: number;
}

export const FONT_STYLE_OPTIONS: FontStyleOption[] = [
  {
    id: 'geometric_tech',
    name: 'Geometric Tech',
    pairingLabel: 'Space Grotesk + Inter',
    tagline: 'Precision engineering & modern SaaS',
    sampleHeading: 'Engineered Digital Precision',
    sampleSubtext: 'High-legibility geometric proportions for modern interfaces.',
    fontFamily: '"Space Grotesk", "Inter", sans-serif',
    bodyFontFamily: '"Inter", sans-serif',
    headingWeight: 700,
  },
  {
    id: 'neo_grotesque',
    name: 'Neo-Grotesque',
    pairingLabel: 'Plus Jakarta Sans + Inter',
    tagline: 'Clean product clarity & balanced rhythm',
    sampleHeading: 'Scalable Enterprise Systems',
    sampleSubtext: 'Crisp grotesque geometry tuned for dense UI dashboards.',
    fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
    bodyFontFamily: '"Inter", sans-serif',
    headingWeight: 700,
  },
  {
    id: 'editorial_serif',
    name: 'Editorial Serif',
    pairingLabel: 'Playfair Display + Inter',
    tagline: 'High-contrast authority & hospitality luxury',
    sampleHeading: 'Crafted Architectural Heritage',
    sampleSubtext: 'Refined serif headlines paired with neutral sans body text.',
    fontFamily: '"Playfair Display", Georgia, serif',
    bodyFontFamily: '"Inter", sans-serif',
    headingWeight: 700,
  },
  {
    id: 'humanist_sans',
    name: 'Humanist Sans',
    pairingLabel: 'IBM Plex Sans + Inter',
    tagline: 'Enterprise documentation & clinical trust',
    sampleHeading: 'Reliable Institutional Clarity',
    sampleSubtext: 'Structured humanist letterforms built for effortless scanning.',
    fontFamily: '"IBM Plex Sans", "Inter", sans-serif',
    bodyFontFamily: '"IBM Plex Sans", sans-serif',
    headingWeight: 600,
  },
  {
    id: 'monospace_technical',
    name: 'Monospace Technical',
    pairingLabel: 'JetBrains Mono + Inter',
    tagline: 'Developer-grade telemetry & fintech precision',
    sampleHeading: 'SPEC // BUILD_SYSTEM_01',
    sampleSubtext: 'Fixed-width technical headings for engineering-first brands.',
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
    bodyFontFamily: '"Inter", sans-serif',
    headingWeight: 700,
  },
  {
    id: 'display_bold',
    name: 'Display Bold',
    pairingLabel: 'Syne + DM Sans',
    tagline: 'Architectural studio & campaign impact',
    sampleHeading: 'NEXT-GEN BRAND IDENTITY',
    sampleSubtext: 'Wide expressive headlines balanced by geometric DM Sans.',
    fontFamily: '"Syne", "Space Grotesk", sans-serif',
    bodyFontFamily: '"DM Sans", sans-serif',
    headingWeight: 800,
  },
  {
    id: 'rounded_modern',
    name: 'Rounded Modern',
    pairingLabel: 'Nunito + DM Sans',
    tagline: 'Approachable consumer & edtech friendliness',
    sampleHeading: 'Modern Consumer Experience',
    sampleSubtext: 'Warm, accessible terminals suited for retail and learning.',
    fontFamily: '"Nunito", "Inter", sans-serif',
    bodyFontFamily: '"DM Sans", sans-serif',
    headingWeight: 800,
  },
  {
    id: 'classic_corporate',
    name: 'Classic Corporate',
    pairingLabel: 'Merriweather + IBM Plex Sans',
    tagline: 'Advisory, legal & established enterprises',
    sampleHeading: 'Enduring Commercial Trust',
    sampleSubtext: 'Traditional serif gravitas with crisp modern utility copy.',
    fontFamily: '"Merriweather", Georgia, serif',
    bodyFontFamily: '"IBM Plex Sans", sans-serif',
    headingWeight: 700,
  },
];

export interface VisualStyleOption {
  id: VisualStyleId;
  name: string;
  tagline: string;
}

export const VISUAL_STYLE_OPTIONS: VisualStyleOption[] = [
  {
    id: 'glassmorphism',
    name: 'Glassmorphism',
    tagline: 'Translucent frosted layers with crisp hairline borders',
  },
  {
    id: 'neumorphic_depth',
    name: 'Neumorphic Depth',
    tagline: 'Soft sculpted elevation and tactile surface relief',
  },
  {
    id: 'flat_vector',
    name: 'Flat Vector',
    tagline: 'Zero-clutter geometric iconography and clean planes',
  },
  {
    id: 'isometric_3d',
    name: '3D Isometric',
    tagline: 'Dimensional product blocks and spatial accents',
  },
  {
    id: 'editorial_grid',
    name: 'Editorial Grid',
    tagline: 'Swiss typographic columns and sharp hairline dividers',
  },
  {
    id: 'mesh_gradient',
    name: 'Mesh Gradient',
    tagline: 'Ambient multi-point color fields with depth glow',
  },
  {
    id: 'brutalist_border',
    name: 'Brutalist Border',
    tagline: 'High-contrast solid strokes and offset hard shadows',
  },
  {
    id: 'minimalist_monochrome',
    name: 'Minimalist Monochrome',
    tagline: 'Restrained tonal hierarchy with single-color accents',
  },
];

export interface CornerStyleOption {
  id: CornerStyleId;
  name: string;
  radiusLabel: string;
  tagline: string;
  buttonRadiusPx: number;
  cardRadiusPx: number;
}

export const CORNER_STYLE_OPTIONS: CornerStyleOption[] = [
  {
    id: 'sharp_0',
    name: 'Sharp',
    radiusLabel: '0px',
    tagline: 'Architectural hard edges',
    buttonRadiusPx: 0,
    cardRadiusPx: 0,
  },
  {
    id: 'technical_4',
    name: 'Technical',
    radiusLabel: '4px',
    tagline: 'Precision developer grid',
    buttonRadiusPx: 4,
    cardRadiusPx: 4,
  },
  {
    id: 'standard_8',
    name: 'Standard',
    radiusLabel: '8px',
    tagline: 'Balanced enterprise UI',
    buttonRadiusPx: 8,
    cardRadiusPx: 10,
  },
  {
    id: 'soft_14',
    name: 'Soft',
    radiusLabel: '14px',
    tagline: 'Modern approachable cards',
    buttonRadiusPx: 12,
    cardRadiusPx: 14,
  },
  {
    id: 'pill_999',
    name: 'Pill',
    radiusLabel: '999px',
    tagline: 'Capsule CTAs & fluid surfaces',
    buttonRadiusPx: 999,
    cardRadiusPx: 20,
  },
];

// ============================================================================
// STEP 4: SITE ARCHITECTURE, WIREFRAME & MOTION CHOREOGRAPHY
// ============================================================================

export type AnatomyZoneId =
  | 'top_nav'
  | 'hero_section'
  | 'cards_grid'
  | 'trust_reviews'
  | 'contact_map'
  | 'footer_bar';

export interface AnatomyZoneOption {
  id: AnatomyZoneId;
  stepNum: string;
  name: string;
  plainExplanation: string;
  mapsToBlock: HomeSectionBlockId;
}

export const ANATOMY_ZONE_OPTIONS: AnatomyZoneOption[] = [
  {
    id: 'top_nav',
    stepNum: '01',
    name: 'Navigation Header',
    plainExplanation: 'Brand mark, primary route links, and direct action trigger.',
    mapsToBlock: 'header_nav',
  },
  {
    id: 'hero_section',
    stepNum: '02',
    name: 'Above-the-Fold Hero',
    plainExplanation: 'Core value proposition, visual focal point, and primary CTA.',
    mapsToBlock: 'hero_banner',
  },
  {
    id: 'cards_grid',
    stepNum: '03',
    name: 'Offerings Grid',
    plainExplanation: 'Structured matrix of services, SKUs, or solution tiers.',
    mapsToBlock: 'services_products_grid',
  },
  {
    id: 'trust_reviews',
    stepNum: '04',
    name: 'Social Proof & Metrics',
    plainExplanation: 'Verified ratings, delivery telemetry, and client endorsements.',
    mapsToBlock: 'reviews_carousel',
  },
  {
    id: 'contact_map',
    stepNum: '05',
    name: 'Conversion & Location',
    plainExplanation: 'Embedded geolocation viewport, contact channels, and inquiry form.',
    mapsToBlock: 'contact_map_form',
  },
  {
    id: 'footer_bar',
    stepNum: '06',
    name: 'Global Footer',
    plainExplanation: 'Sitemap anchors, operating hours, legal disclosures, and socials.',
    mapsToBlock: 'footer_section',
  },
];

export interface WebsitePageOption {
  id: WebsitePageId;
  label: string;
  hint: string;
  locked?: boolean;
}

export const WEBSITE_PAGE_OPTIONS: WebsitePageOption[] = [
  { id: 'home', label: 'Home', hint: 'Primary landing architecture', locked: true },
  { id: 'about', label: 'About / Organization', hint: 'Leadership, credentials & mission' },
  { id: 'services_products', label: 'Services / Catalog', hint: 'Structured offerings & specs' },
  { id: 'pricing_packages', label: 'Pricing / Packages', hint: 'Tiered plans & fare matrix' },
  { id: 'gallery', label: 'Media Gallery', hint: 'Portfolio, facilities & work showcase' },
  { id: 'reviews', label: 'Client Reviews', hint: 'Case studies & verified feedback' },
  { id: 'faq', label: 'FAQ / Knowledge Base', hint: 'Structured client Q&A' },
  { id: 'blog_updates', label: 'Insights / Updates', hint: 'Articles, releases & announcements' },
  { id: 'contact_map', label: 'Contact & Location', hint: 'Inquiry desk, map & operating hours' },
  { id: 'privacy_terms', label: 'Legal & Compliance', hint: 'Privacy policy, terms & refunds' },
];

export interface HomeSectionBlockMeta {
  id: HomeSectionBlockId;
  label: string;
  shortHint: string;
  defaultEnabled: boolean;
}

export const HOME_SECTION_BLOCK_OPTIONS: HomeSectionBlockMeta[] = [
  {
    id: 'announcement_bar',
    label: 'Announcement Banner',
    shortHint: 'Top status notice or campaign bar',
    defaultEnabled: false,
  },
  {
    id: 'header_nav',
    label: 'Primary Navigation Bar',
    shortHint: 'Brand mark, menu routes & CTA',
    defaultEnabled: true,
  },
  {
    id: 'hero_banner',
    label: 'Hero Section',
    shortHint: 'Headline, value proposition & primary CTA',
    defaultEnabled: true,
  },
  {
    id: 'trust_numbers',
    label: 'Key Metric Strip',
    shortHint: 'Quantified experience, clients & SLA stats',
    defaultEnabled: true,
  },
  {
    id: 'services_products_grid',
    label: 'Offerings & Catalog Grid',
    shortHint: 'Structured multi-column capability cards',
    defaultEnabled: true,
  },
  {
    id: 'about_story_split',
    label: 'Organization Overview Split',
    shortHint: 'Two-column profile media + executive narrative',
    defaultEnabled: true,
  },
  {
    id: 'pricing_offers_table',
    label: 'Pricing & Package Matrix',
    shortHint: 'Comparative rate cards & tiers',
    defaultEnabled: false,
  },
  {
    id: 'photo_gallery_grid',
    label: 'Visual Showcase Grid',
    shortHint: 'High-resolution media gallery strip',
    defaultEnabled: false,
  },
  {
    id: 'reviews_carousel',
    label: 'Client Testimonials',
    shortHint: 'Verified ratings & review cards',
    defaultEnabled: true,
  },
  {
    id: 'faq_accordion',
    label: 'FAQ Accordion',
    shortHint: 'Expandable technical & service answers',
    defaultEnabled: false,
  },
  {
    id: 'contact_map_form',
    label: 'Contact & Geolocation Block',
    shortHint: 'Interactive map paired with inquiry form',
    defaultEnabled: true,
  },
  {
    id: 'footer_section',
    label: 'Global Footer',
    shortHint: 'Navigation links, address & copyright',
    defaultEnabled: true,
  },
  {
    id: 'floating_whatsapp_call',
    label: 'Persistent WhatsApp / Call Trigger',
    shortHint: 'Fixed bottom-right direct communication action',
    defaultEnabled: true,
  },
];

export const HEADER_STYLE_OPTIONS: Array<{
  id: HeaderStyleVariant;
  label: string;
  hint: string;
}> = [
  { id: 'classic_top', label: 'Standard Left-Aligned', hint: 'Brand left, routes & CTA right' },
  { id: 'centered_logo', label: 'Centered Brand', hint: 'Symmetrical editorial navigation' },
  { id: 'sticky_floating', label: 'Floating Glass Bar', hint: 'Detached sticky container' },
];

export const HERO_STYLE_OPTIONS: Array<{
  id: HeroStyleVariant;
  label: string;
  hint: string;
}> = [
  { id: 'split_text_image', label: 'Asymmetric Split', hint: 'Copy + CTA left, visual media right' },
  { id: 'big_photo', label: 'Full-Bleed Backdrop', hint: 'Edge-to-edge hero media with overlay' },
  { id: 'video_slider', label: 'Interactive Media Reel', hint: 'Multi-slide showcase or motion reel' },
];

export const FOOTER_STYLE_OPTIONS: Array<{
  id: FooterStyleVariant;
  label: string;
  hint: string;
}> = [
  { id: 'simple_one_row', label: 'Compact Single-Row', hint: 'Streamlined links & legal line' },
  { id: 'detailed_multi_column', label: 'Enterprise Multi-Column', hint: 'Directory, contact & hours grid' },
];

export interface AnimationEffectOption {
  id: AnimationEffectId;
  name: string;
  tagline: string;
  speedImpact: 'Fast' | 'Balanced' | 'Rich';
}

export const ANIMATION_EFFECT_OPTIONS: AnimationEffectOption[] = [
  {
    id: 'fade_slide_in',
    name: 'Scroll-Reveal Stagger',
    tagline: 'Sequenced vertical entrance on viewport intersection',
    speedImpact: 'Fast',
  },
  {
    id: 'card_hover_tilt_3d',
    name: '3D Perspective Tilt',
    tagline: 'Pointer-responsive spatial card inclination',
    speedImpact: 'Balanced',
  },
  {
    id: 'parallax_depth',
    name: 'Parallax Depth Layering',
    tagline: 'Multi-plane scroll velocity differential',
    speedImpact: 'Rich',
  },
  {
    id: 'glassmorphism',
    name: 'Frosted Glass Backdrop',
    tagline: 'Hardware-accelerated backdrop-filter blur surfaces',
    speedImpact: 'Balanced',
  },
  {
    id: 'magnetic_glow',
    name: 'Ambient Magnetic Cursor / Glow',
    tagline: 'Subtle pointer-tracked luminance & magnetic pull',
    speedImpact: 'Balanced',
  },
  {
    id: 'typing_headline',
    name: 'Typewriter Hero Text',
    tagline: 'Cadenced character reveal for primary propositions',
    speedImpact: 'Fast',
  },
  {
    id: 'number_counters',
    name: 'Dynamic Metric Counters',
    tagline: 'Eased tabular numeral count-up on visibility',
    speedImpact: 'Fast',
  },
  {
    id: 'shimmer_buttons',
    name: 'Button Specular Shimmer',
    tagline: 'Periodic light sweep across primary CTA controls',
    speedImpact: 'Fast',
  },
  {
    id: 'gradient_wave',
    name: 'Fluid Mesh Gradient',
    tagline: 'Slow ambient chromatic drift across hero canvas',
    speedImpact: 'Rich',
  },
  {
    id: 'section_crossfade',
    name: 'Smooth Section Crossfade',
    tagline: 'Opacity-blended state & view transitions',
    speedImpact: 'Fast',
  },
  {
    id: 'accordion_kinetic',
    name: 'Accordion Kinetic Expand',
    tagline: 'Spring-damped height expansion for FAQ & specs',
    speedImpact: 'Fast',
  },
  {
    id: 'ultra_fast_no_heavy',
    name: 'Zero-Motion Performance Mode',
    tagline: 'Instant static paint prioritized for low-latency devices',
    speedImpact: 'Fast',
  },
];

// ============================================================================
// INDUSTRY-ADAPTIVE RECOMMENDATION ENGINE (Steps 02, 03, 04)
// ============================================================================

export const INDUSTRY_ADAPTIVE_PROFILES: Record<
  WebsiteCategoryId,
  IndustryAdaptiveProfile
> = {
  local_shop: {
    recommendedFeatures: [
      'whatsapp_chat_order',
      'price_list',
      'google_map_box',
      'photo_video_gallery',
      'customer_reviews',
    ],
    recommendedPalettes: [
      'royal_gold_black',
      'warm_saffron_cream',
      'trust_blue_white',
      'fresh_leaf_green',
    ],
    recommendedPages: ['home', 'about', 'services_products', 'gallery', 'contact_map'],
    recommendedSections: [
      'header_nav',
      'hero_banner',
      'services_products_grid',
      'trust_numbers',
      'reviews_carousel',
      'contact_map_form',
      'footer_section',
      'floating_whatsapp_call',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'shimmer_buttons',
      'number_counters',
      'ultra_fast_no_heavy',
    ],
  },
  online_store: {
    recommendedFeatures: [
      'upi_online_payment',
      'price_list',
      'whatsapp_chat_order',
      'self_edit_admin',
      'customer_reviews',
    ],
    recommendedPalettes: [
      'modern_monochrome',
      'luxury_rose_gold',
      'sunset_coral',
      'royal_gold_black',
    ],
    recommendedPages: [
      'home',
      'services_products',
      'pricing_packages',
      'reviews',
      'faq',
      'privacy_terms',
    ],
    recommendedSections: [
      'announcement_bar',
      'header_nav',
      'hero_banner',
      'services_products_grid',
      'pricing_offers_table',
      'reviews_carousel',
      'faq_accordion',
      'footer_section',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'card_hover_tilt_3d',
      'shimmer_buttons',
      'section_crossfade',
      'accordion_kinetic',
    ],
  },
  clinic_hospital: {
    recommendedFeatures: [
      'appointment_booking',
      'whatsapp_chat_order',
      'google_map_box',
      'inquiry_callback_form',
      'customer_reviews',
    ],
    recommendedPalettes: [
      'trust_blue_white',
      'ocean_teal',
      'emerald_obsidian',
      'cyber_slate_cyan',
    ],
    recommendedPages: [
      'home',
      'about',
      'services_products',
      'faq',
      'reviews',
      'contact_map',
    ],
    recommendedSections: [
      'header_nav',
      'hero_banner',
      'trust_numbers',
      'services_products_grid',
      'about_story_split',
      'reviews_carousel',
      'faq_accordion',
      'contact_map_form',
      'footer_section',
      'floating_whatsapp_call',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'accordion_kinetic',
      'number_counters',
      'ultra_fast_no_heavy',
    ],
  },
  travel_hotel: {
    recommendedFeatures: [
      'appointment_booking',
      'whatsapp_chat_order',
      'price_list',
      'photo_video_gallery',
      'google_map_box',
    ],
    recommendedPalettes: [
      'ocean_teal',
      'earthy_terracotta',
      'royal_gold_black',
      'trust_blue_white',
    ],
    recommendedPages: [
      'home',
      'services_products',
      'pricing_packages',
      'gallery',
      'reviews',
      'contact_map',
    ],
    recommendedSections: [
      'header_nav',
      'hero_banner',
      'services_products_grid',
      'pricing_offers_table',
      'photo_gallery_grid',
      'reviews_carousel',
      'contact_map_form',
      'footer_section',
      'floating_whatsapp_call',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'parallax_depth',
      'glassmorphism',
      'shimmer_buttons',
      'section_crossfade',
    ],
  },
  restaurant_cafe: {
    recommendedFeatures: [
      'whatsapp_chat_order',
      'price_list',
      'pdf_brochure_download',
      'photo_video_gallery',
      'google_map_box',
    ],
    recommendedPalettes: [
      'warm_saffron_cream',
      'earthy_terracotta',
      'sunset_coral',
      'royal_gold_black',
    ],
    recommendedPages: ['home', 'services_products', 'gallery', 'reviews', 'contact_map'],
    recommendedSections: [
      'announcement_bar',
      'header_nav',
      'hero_banner',
      'services_products_grid',
      'photo_gallery_grid',
      'reviews_carousel',
      'contact_map_form',
      'footer_section',
      'floating_whatsapp_call',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'parallax_depth',
      'card_hover_tilt_3d',
      'shimmer_buttons',
    ],
  },
  school_college: {
    recommendedFeatures: [
      'inquiry_callback_form',
      'pdf_brochure_download',
      'photo_video_gallery',
      'google_map_box',
      'self_edit_admin',
    ],
    recommendedPalettes: [
      'trust_blue_white',
      'deep_purple_indigo',
      'emerald_obsidian',
      'cyber_slate_cyan',
    ],
    recommendedPages: [
      'home',
      'about',
      'services_products',
      'gallery',
      'faq',
      'blog_updates',
      'contact_map',
    ],
    recommendedSections: [
      'announcement_bar',
      'header_nav',
      'hero_banner',
      'trust_numbers',
      'services_products_grid',
      'about_story_split',
      'faq_accordion',
      'contact_map_form',
      'footer_section',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'number_counters',
      'accordion_kinetic',
      'section_crossfade',
      'ultra_fast_no_heavy',
    ],
  },
  real_estate: {
    recommendedFeatures: [
      'photo_video_gallery',
      'pdf_brochure_download',
      'inquiry_callback_form',
      'google_map_box',
      'whatsapp_chat_order',
    ],
    recommendedPalettes: [
      'modern_monochrome',
      'royal_gold_black',
      'emerald_obsidian',
      'earthy_terracotta',
    ],
    recommendedPages: [
      'home',
      'about',
      'services_products',
      'pricing_packages',
      'gallery',
      'contact_map',
    ],
    recommendedSections: [
      'header_nav',
      'hero_banner',
      'trust_numbers',
      'services_products_grid',
      'photo_gallery_grid',
      'about_story_split',
      'contact_map_form',
      'footer_section',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'parallax_depth',
      'glassmorphism',
      'number_counters',
      'section_crossfade',
    ],
  },
  portfolio_agency: {
    recommendedFeatures: [
      'inquiry_callback_form',
      'appointment_booking',
      'photo_video_gallery',
      'customer_reviews',
      'pdf_brochure_download',
    ],
    recommendedPalettes: [
      'royal_gold_black',
      'cyber_slate_cyan',
      'modern_monochrome',
      'deep_purple_indigo',
    ],
    recommendedPages: [
      'home',
      'about',
      'services_products',
      'pricing_packages',
      'reviews',
      'contact_map',
    ],
    recommendedSections: [
      'header_nav',
      'hero_banner',
      'trust_numbers',
      'services_products_grid',
      'about_story_split',
      'reviews_carousel',
      'contact_map_form',
      'footer_section',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'card_hover_tilt_3d',
      'magnetic_glow',
      'typing_headline',
      'gradient_wave',
    ],
  },
  digital_service: {
    recommendedFeatures: [
      'inquiry_callback_form',
      'whatsapp_chat_order',
      'price_list',
      'appointment_booking',
      'google_map_box',
    ],
    recommendedPalettes: [
      'cyber_slate_cyan',
      'trust_blue_white',
      'deep_purple_indigo',
      'emerald_obsidian',
    ],
    recommendedPages: [
      'home',
      'services_products',
      'pricing_packages',
      'faq',
      'contact_map',
      'privacy_terms',
    ],
    recommendedSections: [
      'header_nav',
      'hero_banner',
      'services_products_grid',
      'pricing_offers_table',
      'faq_accordion',
      'contact_map_form',
      'footer_section',
      'floating_whatsapp_call',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'glassmorphism',
      'accordion_kinetic',
      'shimmer_buttons',
      'ultra_fast_no_heavy',
    ],
  },
  agriculture_farm: {
    recommendedFeatures: [
      'whatsapp_chat_order',
      'price_list',
      'upi_online_payment',
      'photo_video_gallery',
      'customer_reviews',
    ],
    recommendedPalettes: [
      'fresh_leaf_green',
      'earthy_terracotta',
      'warm_saffron_cream',
      'emerald_obsidian',
    ],
    recommendedPages: [
      'home',
      'about',
      'services_products',
      'gallery',
      'reviews',
      'contact_map',
    ],
    recommendedSections: [
      'header_nav',
      'hero_banner',
      'services_products_grid',
      'about_story_split',
      'photo_gallery_grid',
      'reviews_carousel',
      'contact_map_form',
      'footer_section',
      'floating_whatsapp_call',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'card_hover_tilt_3d',
      'number_counters',
      'ultra_fast_no_heavy',
    ],
  },
  other: {
    recommendedFeatures: [
      'inquiry_callback_form',
      'whatsapp_chat_order',
      'price_list',
      'self_edit_admin',
      'google_map_box',
    ],
    recommendedPalettes: [
      'royal_gold_black',
      'cyber_slate_cyan',
      'trust_blue_white',
      'modern_monochrome',
    ],
    recommendedPages: [
      'home',
      'about',
      'services_products',
      'faq',
      'contact_map',
    ],
    recommendedSections: [
      'header_nav',
      'hero_banner',
      'trust_numbers',
      'services_products_grid',
      'about_story_split',
      'contact_map_form',
      'footer_section',
    ],
    recommendedAnimations: [
      'fade_slide_in',
      'glassmorphism',
      'magnetic_glow',
      'section_crossfade',
      'ultra_fast_no_heavy',
    ],
  },
};

export function getIndustryAdaptiveProfile(
  category: WebsiteCategoryId
): IndustryAdaptiveProfile {
  return INDUSTRY_ADAPTIVE_PROFILES[category] || INDUSTRY_ADAPTIVE_PROFILES.other;
}

export function createDefaultStyleConfig(): WebsiteStyleConfig {
  return {
    themePreference: 'dark',
    paletteId: 'royal_gold_black',
    useCustomColors: false,
    customColors: {
      primary: '#F59E0B',
      accent: '#10B981',
      backgroundTint: '#09090B',
    },
    darkPaletteId: 'royal_gold_black',
    useCustomDarkColors: false,
    customDarkColors: {
      primary: '#F59E0B',
      accent: '#10B981',
      backgroundTint: '#09090B',
    },
    lightPaletteId: 'trust_blue_white',
    useCustomLightColors: false,
    customLightColors: {
      primary: '#2563EB',
      accent: '#0EA5E9',
      backgroundTint: '#F8FAFC',
    },
    fontStyle: 'geometric_tech',
    visualStyles: ['glassmorphism', 'editorial_grid'],
    cornerStyle: 'standard_8',
  };
}

export function createDefaultLayoutConfig(): WebsiteLayoutConfig {
  return {
    selectedPages: ['home', 'about', 'services_products', 'contact_map'],
    sections: HOME_SECTION_BLOCK_OPTIONS.map((item) => ({
      id: item.id,
      enabled: item.defaultEnabled,
    })),
    headerStyle: 'classic_top',
    heroStyle: 'split_text_image',
    footerStyle: 'detailed_multi_column',
    animations: ['fade_slide_in', 'shimmer_buttons'],
  };
}

export function createEmptyClientDraft(): ClientRequestDraft {
  return {
    draftId: `YBF-DRAFT-${Date.now().toString(36).toUpperCase()}`,
    fullName: '',
    mobileWhatsapp: '',
    alternatePhone: '',
    email: '',
    preferredContact: 'whatsapp',
    businessName: '',
    businessPhone: '',
    businessTagline: '',
    cityVillageAddress: '',
    googleMapsLink: '',
    workingDaysTimings: '',
    hasDomain: 'no',
    domainName: '',
    hasLogo: 'no',
    logoDataUrl: null,
    logoFileName: '',
    socialLinks: {
      whatsappBusiness: '',
      instagram: '',
      facebook: '',
      youtube: '',
      linkedin: '',
      twitterX: '',
      googleBusinessProfile: '',
      existingWebsiteOrCatalog: '',
    },
    websiteCategory: 'local_shop',
    websiteCategoryOther: '',
    businessStory: '',
    targetCustomers: 'local_town',
    websiteLanguages: ['english'],
    websiteLanguageOther: '',
    selectedFeatures: ['whatsapp_chat_order', 'google_map_box'],
    designVisionNotes: '',
    referenceLinks: '',
    expectedTimeline: 'standard_2_3_weeks',
    budgetRange: '10k_20k',
    styleConfig: createDefaultStyleConfig(),
    layoutConfig: createDefaultLayoutConfig(),
    executiveScopeSummary: '',
    lastSavedAt: new Date().toISOString(),
  };
}
