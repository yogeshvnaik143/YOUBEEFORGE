import type {
  AnimationEffectId,
  BudgetRangeId,
  ClientRequestDraft,
  CornerStyleId,
  DeliveryTimelineId,
  DriveAssetCategoryId,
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

import { STUDIO_IDENTITY } from '../utils/documentHelpers';
export {
  COLOR_PALETTE_OPTIONS,
  DARK_COLOR_PALETTES,
  DARK_SUB_MODE_OPTIONS,
  getSmartRankedPalettes,
  LIGHT_COLOR_PALETTES,
  LIGHT_SUB_MODE_OPTIONS,
} from './paletteCatalog';
export type {
  ColorPaletteOption,
  DisplaySubModeOption,
  SmartRankedPalettes,
} from './paletteCatalog';

export const YOUBEEFORGE_INFO = {
  studioName: STUDIO_IDENTITY.companyName,
  ownerName: STUDIO_IDENTITY.authorizedSignatory,
  phone: STUDIO_IDENTITY.phone,
  whatsappDigits: STUDIO_IDENTITY.whatsappDigits,
  email: STUDIO_IDENTITY.email,
  location: STUDIO_IDENTITY.location,
  portalUrl: STUDIO_IDENTITY.portalUrl,
  tagline: STUDIO_IDENTITY.tagline,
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
    title: 'Domain, Budget, Schedule & Assets',
    description: 'Industry vertical, timeline, references & Drive links',
  },
  {
    step: 3,
    shortLabel: 'Visual System',
    title: 'Display Modes, Palettes & Aesthetics',
    description: 'Sub-variants, 60-palette engine, type & surfaces',
  },
  {
    step: 4,
    shortLabel: 'Architecture',
    title: 'Pages, Sections & Motion',
    description: 'Sitemap, layout sequence & 20 motion presets',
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
    id: 'ecommerce_retail',
    label: 'E-Commerce & Online Retail',
    shortDesc: 'D2C storefront with catalog, cart & UPI checkout',
  },
  {
    id: 'local_shop',
    label: 'Local Showroom & Retail Store',
    shortDesc: 'Physical store, distributor & regional retail desk',
  },
  {
    id: 'travel_hotel',
    label: 'Hospitality, Hotels & Resorts',
    shortDesc: 'Hotels, homestays, luxury stays & room inquiry',
  },
  {
    id: 'travel_tours_mobility',
    label: 'Travel, Tours & Mobility',
    shortDesc: 'Fleet cabs, tour operators & airport transfer desks',
  },
  {
    id: 'restaurant_cafe',
    label: 'Restaurants, Cafes & Cloud Kitchens',
    shortDesc: 'Dining menus, table reservations & direct orders',
  },
  {
    id: 'clinic_hospital',
    label: 'Healthcare, Clinics & Diagnostics',
    shortDesc: 'Hospitals, specialty clinics, labs & appointments',
  },
  {
    id: 'pharmacy_wellness',
    label: 'Pharmacies & Wellness Studios',
    shortDesc: 'Medical stores, Ayurveda, spas & therapy centers',
  },
  {
    id: 'school_college',
    label: 'Education, Schools & Coaching',
    shortDesc: 'Institutes, academies, courses & admissions',
  },
  {
    id: 'real_estate',
    label: 'Real Estate, Builders & Architects',
    shortDesc: 'Property listings, layouts, villas & developers',
  },
  {
    id: 'construction_interiors',
    label: 'Construction, Hardware & Interiors',
    shortDesc: 'Turnkey interiors, civil contractors & materials',
  },
  {
    id: 'agriculture_farm',
    label: 'Agriculture, Estates & Organic Produce',
    shortDesc: 'Farm-direct estates, spices & B2B agri supply',
  },
  {
    id: 'manufacturing_b2b',
    label: 'Manufacturing & Industrial B2B',
    shortDesc: 'Factories, OEM catalogs, machinery & RFQ desks',
  },
  {
    id: 'portfolio_agency',
    label: 'Corporate Agency & IT Consulting',
    shortDesc: 'Software firms, digital desks, B2B & studios',
  },
  {
    id: 'finance_legal_advisory',
    label: 'Finance, CA, Legal & Tax Advisory',
    shortDesc: 'Chartered accountants, law firms & wealth desks',
  },
  {
    id: 'automotive_garages',
    label: 'Automotive Dealerships & Garages',
    shortDesc: 'Vehicle showrooms, detailing & service bays',
  },
  {
    id: 'fashion_jewellery',
    label: 'Fashion, Boutiques & Jewellery',
    shortDesc: 'Designer apparel, gold/diamond showrooms & lookbooks',
  },
  {
    id: 'fitness_yoga_sports',
    label: 'Fitness Gyms, Yoga & Sports',
    shortDesc: 'Athletic clubs, yoga retreats & membership portals',
  },
  {
    id: 'events_photography_media',
    label: 'Events, Photography & Media Studios',
    shortDesc: 'Wedding planners, film crews & visual production',
  },
  {
    id: 'logistics_warehousing',
    label: 'Logistics, Transport & Warehousing',
    shortDesc: 'Freight networks, fleet tracking & supply chain',
  },
  {
    id: 'personal_brand_creator',
    label: 'Personal Brand, Portfolio & Creator',
    shortDesc: 'Founders, speakers, consultants & digital creators',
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
  {
    id: 'express_7_10_days',
    label: 'Express (7–10 Days)',
    hint: 'Priority engineering sprint',
  },
  {
    id: 'standard_2_3_weeks',
    label: 'Standard (2–3 Weeks)',
    hint: 'Full QA & staging review',
  },
  {
    id: 'comprehensive_4_6_weeks',
    label: 'Comprehensive (4–6 Weeks)',
    hint: 'Multi-module custom architecture',
  },
  {
    id: 'flexible',
    label: 'Flexible',
    hint: 'Aligned to milestone approvals',
  },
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
  {
    id: 'custom_budget',
    label: 'Custom Budget / Request Estimate',
    hint: 'Specify target INR or request scope quote',
  },
];

export const DRIVE_ASSET_CATEGORY_OPTIONS: Array<{
  id: DriveAssetCategoryId;
  label: string;
  placeholder: string;
}> = [
  {
    id: 'photos_media',
    label: 'Photos & Media',
    placeholder: 'https://drive.google.com/drive/folders/... (Store, Team, Product Photos)',
  },
  {
    id: 'videos',
    label: 'Videos',
    placeholder: 'https://drive.google.com/drive/folders/... (Promo Reels, Walkthroughs)',
  },
  {
    id: 'brand_logo',
    label: 'Brand Logo / Guidelines',
    placeholder: 'https://drive.google.com/drive/folders/... (Vector SVG, AI, PDF Kit)',
  },
  {
    id: 'product_catalog',
    label: 'Product Catalog / Price Sheet',
    placeholder: 'https://drive.google.com/file/d/... (Rate Card, Menu, SKU Sheet)',
  },
  {
    id: 'company_docs',
    label: 'Company Documents / Brochures',
    placeholder: 'https://drive.google.com/file/d/... (Profile PDF, Certifications)',
  },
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
    label: 'Dark Mode Only',
    tagline: 'Select from 5 calibrated dark display sub-variants',
    bestFor: 'Tech, Luxury, Automotive, Agencies, Media',
  },
  {
    id: 'light',
    label: 'Light Mode Only',
    tagline: 'Select from 5 calibrated daylight sub-variants',
    bestFor: 'Healthcare, Education, Legal, Retail',
  },
  {
    id: 'both',
    label: 'Dual Mode (Dark + Light Toggle)',
    tagline: 'Independent Dark & Light sub-variants + curated palettes',
    bestFor: 'Enterprise SaaS, Hospitality, E-Commerce',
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
    name: 'Glassmorphism (Frosted Translucent)',
    tagline: 'Translucent frosted layers with crisp hairline borders',
  },
  {
    id: 'matte_3d_tactile',
    name: 'Matte 3D Tactile Depth',
    tagline: 'Micro-textured beveled panels with physical shadow depth',
  },
  {
    id: 'neumorphic_depth',
    name: 'Neumorphic Soft Extrusion',
    tagline: 'Soft sculpted elevation and recessed surface relief',
  },
  {
    id: 'bento_modular_grid',
    name: 'Bento Modular Grid',
    tagline: 'Asymmetric architectural tiles tuned for rapid scanning',
  },
  {
    id: 'editorial_grid',
    name: 'Editorial Swiss Grid',
    tagline: 'High-contrast typographic columns and ruled dividers',
  },
  {
    id: 'technical_blueprint',
    name: 'Technical Blueprint / Wireframe',
    tagline: 'CAD-precision crosshair grids and structural coordinates',
  },
  {
    id: 'mesh_gradient',
    name: 'Liquid Mesh Gradient',
    tagline: 'Ambient multi-point chromatic fields with soft bloom',
  },
  {
    id: 'clay_soft_3d',
    name: 'Clay / Soft 3D Sculpted',
    tagline: 'Plush pillowed geometry with smooth inner highlights',
  },
  {
    id: 'minimalist_monochrome',
    name: 'Minimalist Monochrome',
    tagline: 'Restrained tonal hierarchy with single-color accents',
  },
  {
    id: 'luxury_metallic_foil',
    name: 'Luxury Metallic & Foil Accent',
    tagline: 'Brushed champagne-gold trim and satin obsidian sheen',
  },
  {
    id: 'organic_paper_grain',
    name: 'Organic Paper & Natural Grain',
    tagline: 'Warm archival paper texture with subtle tactile noise',
  },
  {
    id: 'brutalist_border',
    name: 'Neo-Brutalist High Contrast',
    tagline: 'Bold solid strokes and crisp offset hard shadows',
  },
  {
    id: 'isometric_3d',
    name: 'Isometric Tech / SaaS Clean',
    tagline: 'Dimensional isometric product blocks and spatial planes',
  },
  {
    id: 'darkroom_cinematic',
    name: 'Darkroom Cinematic Spotlight',
    tagline: 'Studio vignette lighting focused on hero visuals',
  },
  {
    id: 'high_chroma_startup',
    name: 'High-Chroma Modern Startup',
    tagline: 'Vibrant saturated gradients and kinetic conversion blocks',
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
// STEP 4: SITE ARCHITECTURE, WIREFRAME & 20 MOTION CHOREOGRAPHY OPTIONS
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
    tagline: 'Sequenced entrance as blocks enter view',
    speedImpact: 'Fast',
  },
  {
    id: 'card_hover_tilt_3d',
    name: '3D Perspective Card Tilt',
    tagline: 'Pointer-responsive spatial card tilt',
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
    name: 'Frosted Glass Dynamic Blur',
    tagline: 'Hardware-accelerated backdrop blur planes',
    speedImpact: 'Balanced',
  },
  {
    id: 'magnetic_glow',
    name: 'Magnetic Cursor & Button Pull',
    tagline: 'Subtle pointer-tracked attraction & glow',
    speedImpact: 'Balanced',
  },
  {
    id: 'typing_headline',
    name: 'Typewriter Kinetic Headline',
    tagline: 'Cadenced character reveal for hero copy',
    speedImpact: 'Fast',
  },
  {
    id: 'number_counters',
    name: 'Dynamic Metric Counters',
    tagline: 'Eased tabular numeral count-up stats',
    speedImpact: 'Fast',
  },
  {
    id: 'shimmer_buttons',
    name: 'Specular Button Shimmer',
    tagline: 'Periodic light sweep across CTA buttons',
    speedImpact: 'Fast',
  },
  {
    id: 'gradient_wave',
    name: 'Fluid Ambient Mesh Wave',
    tagline: 'Slow ambient chromatic hero drift',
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
    name: 'Kinetic FAQ Accordion',
    tagline: 'Spring-damped height expansion panels',
    speedImpact: 'Fast',
  },
  {
    id: 'horizontal_marquee',
    name: 'Horizontal Infinite Marquee',
    tagline: 'Seamless looping partner & badge ticker',
    speedImpact: 'Balanced',
  },
  {
    id: 'sticky_scroll_reveal',
    name: 'Sticky Scroll-Synced Reveal',
    tagline: 'Pinned visual paired with scrolling steps',
    speedImpact: 'Rich',
  },
  {
    id: 'spotlight_hover_glow',
    name: 'Spotlight Hover Border Glow',
    tagline: 'Cursor-lit luminous border highlight',
    speedImpact: 'Balanced',
  },
  {
    id: 'elastic_micro_bounce',
    name: 'Elastic Micro-Bounce Tactile Click',
    tagline: 'Crisp spring compression on tap & press',
    speedImpact: 'Fast',
  },
  {
    id: 'text_split_reveal',
    name: 'Text Split-Word Masked Reveal',
    tagline: 'Upward masked word-by-word headline lift',
    speedImpact: 'Balanced',
  },
  {
    id: 'floating_3d_drift',
    name: 'Floating 3D Object Drift',
    tagline: 'Weightless multi-axis ambient emblem float',
    speedImpact: 'Rich',
  },
  {
    id: 'ken_burns_zoom',
    name: 'Image Zoom & Pan Ken Burns',
    tagline: 'Slow cinematic focal drift on hero photography',
    speedImpact: 'Balanced',
  },
  {
    id: 'morphing_pill_nav',
    name: 'Morphing Pill Navigation Indicator',
    tagline: 'Fluid sliding active pill across nav tabs',
    speedImpact: 'Fast',
  },
  {
    id: 'ultra_fast_no_heavy',
    name: 'Zero-Motion Ultra-Fast Mode',
    tagline: 'Instant static paint for maximum speed',
    speedImpact: 'Fast',
  },
];

// ============================================================================
// INDUSTRY-ADAPTIVE RECOMMENDATION ENGINE (All 20 Industries)
// ============================================================================

export const INDUSTRY_ADAPTIVE_PROFILES: Record<
  WebsiteCategoryId,
  IndustryAdaptiveProfile
> = {
  ecommerce_retail: {
    recommendedFeatures: ['upi_online_payment', 'price_list', 'whatsapp_chat_order', 'self_edit_admin', 'customer_reviews'],
    recommendedPalettes: ['vivid_hyper_coral', 'sunset_coral', 'oled_cobalt_spark', 'ips_silver_indigo'],
    recommendedPages: ['home', 'services_products', 'pricing_packages', 'reviews', 'faq', 'privacy_terms'],
    recommendedSections: ['announcement_bar', 'header_nav', 'hero_banner', 'services_products_grid', 'pricing_offers_table', 'reviews_carousel', 'faq_accordion', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'card_hover_tilt_3d', 'shimmer_buttons', 'spotlight_hover_glow', 'elastic_micro_bounce', 'morphing_pill_nav'],
  },
  local_shop: {
    recommendedFeatures: ['whatsapp_chat_order', 'price_list', 'google_map_box', 'photo_video_gallery', 'customer_reviews'],
    recommendedPalettes: ['royal_gold_black', 'warm_saffron_cream', 'ips_graphite_amber', 'oled_minimal_amber'],
    recommendedPages: ['home', 'about', 'services_products', 'gallery', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'services_products_grid', 'trust_numbers', 'reviews_carousel', 'contact_map_form', 'footer_section', 'floating_whatsapp_call'],
    recommendedAnimations: ['fade_slide_in', 'shimmer_buttons', 'number_counters', 'elastic_micro_bounce', 'ultra_fast_no_heavy'],
  },
  travel_hotel: {
    recommendedFeatures: ['appointment_booking', 'whatsapp_chat_order', 'price_list', 'photo_video_gallery', 'google_map_box'],
    recommendedPalettes: ['oled_champagne_noir', 'ocean_teal', 'cool_deep_ocean', 'earthy_terracotta'],
    recommendedPages: ['home', 'services_products', 'pricing_packages', 'gallery', 'reviews', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'services_products_grid', 'pricing_offers_table', 'photo_gallery_grid', 'reviews_carousel', 'contact_map_form', 'footer_section', 'floating_whatsapp_call'],
    recommendedAnimations: ['fade_slide_in', 'ken_burns_zoom', 'parallax_depth', 'glassmorphism', 'section_crossfade', 'sticky_scroll_reveal'],
  },
  travel_tours_mobility: {
    recommendedFeatures: ['whatsapp_chat_order', 'appointment_booking', 'price_list', 'google_map_box', 'customer_reviews'],
    recommendedPalettes: ['cool_midnight_arctic', 'ocean_teal', 'ips_paper_cobalt', 'vivid_citrus_cobalt'],
    recommendedPages: ['home', 'services_products', 'pricing_packages', 'reviews', 'faq', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'services_products_grid', 'pricing_offers_table', 'trust_numbers', 'reviews_carousel', 'contact_map_form', 'footer_section', 'floating_whatsapp_call'],
    recommendedAnimations: ['fade_slide_in', 'shimmer_buttons', 'number_counters', 'horizontal_marquee', 'morphing_pill_nav'],
  },
  restaurant_cafe: {
    recommendedFeatures: ['whatsapp_chat_order', 'price_list', 'pdf_brochure_download', 'photo_video_gallery', 'google_map_box'],
    recommendedPalettes: ['warm_espresso_gold', 'warm_saffron_cream', 'warm_mahogany_saffron', 'warm_cream_espresso'],
    recommendedPages: ['home', 'services_products', 'gallery', 'reviews', 'contact_map'],
    recommendedSections: ['announcement_bar', 'header_nav', 'hero_banner', 'services_products_grid', 'photo_gallery_grid', 'reviews_carousel', 'contact_map_form', 'footer_section', 'floating_whatsapp_call'],
    recommendedAnimations: ['fade_slide_in', 'ken_burns_zoom', 'card_hover_tilt_3d', 'shimmer_buttons', 'horizontal_marquee'],
  },
  clinic_hospital: {
    recommendedFeatures: ['appointment_booking', 'whatsapp_chat_order', 'google_map_box', 'inquiry_callback_form', 'customer_reviews'],
    recommendedPalettes: ['oled_cobalt_spark', 'trust_blue_white', 'cool_arctic_sky', 'cool_mint_clinical'],
    recommendedPages: ['home', 'about', 'services_products', 'faq', 'reviews', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'trust_numbers', 'services_products_grid', 'about_story_split', 'reviews_carousel', 'faq_accordion', 'contact_map_form', 'footer_section', 'floating_whatsapp_call'],
    recommendedAnimations: ['fade_slide_in', 'accordion_kinetic', 'number_counters', 'section_crossfade', 'ultra_fast_no_heavy'],
  },
  pharmacy_wellness: {
    recommendedFeatures: ['whatsapp_chat_order', 'appointment_booking', 'price_list', 'google_map_box', 'customer_reviews'],
    recommendedPalettes: ['oled_mint_terminal', 'ips_mist_jade', 'cool_mint_clinical', 'fresh_leaf_green'],
    recommendedPages: ['home', 'about', 'services_products', 'faq', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'services_products_grid', 'about_story_split', 'reviews_carousel', 'contact_map_form', 'footer_section', 'floating_whatsapp_call'],
    recommendedAnimations: ['fade_slide_in', 'section_crossfade', 'accordion_kinetic', 'elastic_micro_bounce', 'ultra_fast_no_heavy'],
  },
  school_college: {
    recommendedFeatures: ['inquiry_callback_form', 'pdf_brochure_download', 'photo_video_gallery', 'google_map_box', 'self_edit_admin'],
    recommendedPalettes: ['cool_glacier_indigo', 'trust_blue_white', 'oled_white_royal', 'cool_lavender_mist'],
    recommendedPages: ['home', 'about', 'services_products', 'gallery', 'faq', 'blog_updates', 'contact_map'],
    recommendedSections: ['announcement_bar', 'header_nav', 'hero_banner', 'trust_numbers', 'services_products_grid', 'about_story_split', 'faq_accordion', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'number_counters', 'accordion_kinetic', 'horizontal_marquee', 'morphing_pill_nav'],
  },
  real_estate: {
    recommendedFeatures: ['photo_video_gallery', 'pdf_brochure_download', 'inquiry_callback_form', 'google_map_box', 'whatsapp_chat_order'],
    recommendedPalettes: ['modern_monochrome', 'oled_pure_obsidian', 'royal_gold_black', 'warm_ivory_gold'],
    recommendedPages: ['home', 'about', 'services_products', 'pricing_packages', 'gallery', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'trust_numbers', 'services_products_grid', 'photo_gallery_grid', 'about_story_split', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'ken_burns_zoom', 'parallax_depth', 'sticky_scroll_reveal', 'number_counters', 'text_split_reveal'],
  },
  construction_interiors: {
    recommendedFeatures: ['photo_video_gallery', 'inquiry_callback_form', 'pdf_brochure_download', 'whatsapp_chat_order', 'google_map_box'],
    recommendedPalettes: ['ips_copper_slate', 'earthy_terracotta', 'ips_graphite_amber', 'ips_pebble_copper'],
    recommendedPages: ['home', 'about', 'services_products', 'gallery', 'reviews', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'services_products_grid', 'photo_gallery_grid', 'trust_numbers', 'reviews_carousel', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'sticky_scroll_reveal', 'parallax_depth', 'spotlight_hover_glow', 'ken_burns_zoom'],
  },
  agriculture_farm: {
    recommendedFeatures: ['whatsapp_chat_order', 'price_list', 'upi_online_payment', 'photo_video_gallery', 'customer_reviews'],
    recommendedPalettes: ['ips_sage_charcoal', 'fresh_leaf_green', 'warm_olive_bronze', 'warm_sandstone_olive'],
    recommendedPages: ['home', 'about', 'services_products', 'gallery', 'reviews', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'services_products_grid', 'about_story_split', 'photo_gallery_grid', 'reviews_carousel', 'contact_map_form', 'footer_section', 'floating_whatsapp_call'],
    recommendedAnimations: ['fade_slide_in', 'ken_burns_zoom', 'number_counters', 'section_crossfade', 'ultra_fast_no_heavy'],
  },
  manufacturing_b2b: {
    recommendedFeatures: ['inquiry_callback_form', 'pdf_brochure_download', 'price_list', 'google_map_box', 'whatsapp_chat_order'],
    recommendedPalettes: ['cyber_slate_cyan', 'ips_cloud_slate', 'ips_graphite_amber', 'cool_frost_navy'],
    recommendedPages: ['home', 'about', 'services_products', 'gallery', 'faq', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'trust_numbers', 'services_products_grid', 'about_story_split', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'number_counters', 'horizontal_marquee', 'spotlight_hover_glow', 'ultra_fast_no_heavy'],
  },
  portfolio_agency: {
    recommendedFeatures: ['inquiry_callback_form', 'appointment_booking', 'photo_video_gallery', 'customer_reviews', 'pdf_brochure_download'],
    recommendedPalettes: ['royal_gold_black', 'cyber_slate_cyan', 'oled_pure_obsidian', 'ips_silver_indigo'],
    recommendedPages: ['home', 'about', 'services_products', 'pricing_packages', 'reviews', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'trust_numbers', 'services_products_grid', 'about_story_split', 'reviews_carousel', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'card_hover_tilt_3d', 'spotlight_hover_glow', 'magnetic_glow', 'text_split_reveal', 'floating_3d_drift'],
  },
  finance_legal_advisory: {
    recommendedFeatures: ['appointment_booking', 'inquiry_callback_form', 'pdf_brochure_download', 'customer_reviews', 'google_map_box'],
    recommendedPalettes: ['emerald_obsidian', 'cool_frost_navy', 'oled_cobalt_gold', 'oled_snow_emerald'],
    recommendedPages: ['home', 'about', 'services_products', 'faq', 'reviews', 'contact_map', 'privacy_terms'],
    recommendedSections: ['header_nav', 'hero_banner', 'trust_numbers', 'services_products_grid', 'about_story_split', 'faq_accordion', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'number_counters', 'accordion_kinetic', 'section_crossfade', 'ultra_fast_no_heavy'],
  },
  automotive_garages: {
    recommendedFeatures: ['appointment_booking', 'whatsapp_chat_order', 'price_list', 'photo_video_gallery', 'google_map_box'],
    recommendedPalettes: ['oled_crimson_carbon', 'oled_stark_crimson', 'ips_graphite_amber', 'cool_steel_azure'],
    recommendedPages: ['home', 'services_products', 'pricing_packages', 'gallery', 'reviews', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'services_products_grid', 'pricing_offers_table', 'photo_gallery_grid', 'reviews_carousel', 'contact_map_form', 'footer_section', 'floating_whatsapp_call'],
    recommendedAnimations: ['fade_slide_in', 'card_hover_tilt_3d', 'spotlight_hover_glow', 'shimmer_buttons', 'number_counters'],
  },
  fashion_jewellery: {
    recommendedFeatures: ['photo_video_gallery', 'whatsapp_chat_order', 'upi_online_payment', 'price_list', 'customer_reviews'],
    recommendedPalettes: ['oled_champagne_noir', 'warm_ivory_gold', 'luxury_rose_gold', 'warm_linen_rose'],
    recommendedPages: ['home', 'about', 'services_products', 'gallery', 'reviews', 'contact_map'],
    recommendedSections: ['announcement_bar', 'header_nav', 'hero_banner', 'photo_gallery_grid', 'services_products_grid', 'reviews_carousel', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'ken_burns_zoom', 'text_split_reveal', 'shimmer_buttons', 'sticky_scroll_reveal'],
  },
  fitness_yoga_sports: {
    recommendedFeatures: ['appointment_booking', 'price_list', 'whatsapp_chat_order', 'photo_video_gallery', 'upi_online_payment'],
    recommendedPalettes: ['cool_petrol_lime', 'vivid_emerald_pop', 'vivid_electric_jade', 'oled_crimson_carbon'],
    recommendedPages: ['home', 'about', 'services_products', 'pricing_packages', 'gallery', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'trust_numbers', 'pricing_offers_table', 'photo_gallery_grid', 'reviews_carousel', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'number_counters', 'elastic_micro_bounce', 'horizontal_marquee', 'gradient_wave'],
  },
  events_photography_media: {
    recommendedFeatures: ['photo_video_gallery', 'appointment_booking', 'whatsapp_chat_order', 'inquiry_callback_form', 'customer_reviews'],
    recommendedPalettes: ['vivid_neon_plasma', 'vivid_studio_magenta', 'oled_champagne_noir', 'oled_violet_void'],
    recommendedPages: ['home', 'about', 'gallery', 'pricing_packages', 'reviews', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'photo_gallery_grid', 'services_products_grid', 'reviews_carousel', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['ken_burns_zoom', 'parallax_depth', 'text_split_reveal', 'floating_3d_drift', 'sticky_scroll_reveal'],
  },
  logistics_warehousing: {
    recommendedFeatures: ['inquiry_callback_form', 'whatsapp_chat_order', 'google_map_box', 'price_list', 'pdf_brochure_download'],
    recommendedPalettes: ['cool_midnight_arctic', 'cool_steel_azure', 'ips_graphite_amber', 'ips_cloud_slate'],
    recommendedPages: ['home', 'about', 'services_products', 'faq', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'trust_numbers', 'services_products_grid', 'about_story_split', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['fade_slide_in', 'number_counters', 'horizontal_marquee', 'morphing_pill_nav', 'ultra_fast_no_heavy'],
  },
  personal_brand_creator: {
    recommendedFeatures: ['inquiry_callback_form', 'appointment_booking', 'photo_video_gallery', 'whatsapp_chat_order', 'customer_reviews'],
    recommendedPalettes: ['modern_monochrome', 'oled_pure_obsidian', 'oled_violet_void', 'oled_crisp_violet'],
    recommendedPages: ['home', 'about', 'services_products', 'gallery', 'blog_updates', 'contact_map'],
    recommendedSections: ['header_nav', 'hero_banner', 'about_story_split', 'services_products_grid', 'reviews_carousel', 'contact_map_form', 'footer_section'],
    recommendedAnimations: ['text_split_reveal', 'magnetic_glow', 'card_hover_tilt_3d', 'typing_headline', 'floating_3d_drift'],
  },
};

export function getIndustryAdaptiveProfile(
  category: WebsiteCategoryId
): IndustryAdaptiveProfile {
  return (
    INDUSTRY_ADAPTIVE_PROFILES[category] ||
    INDUSTRY_ADAPTIVE_PROFILES.portfolio_agency
  );
}

export function createDefaultStyleConfig(): WebsiteStyleConfig {
  return {
    themePreference: 'dark',
    darkSubMode: 'oled_dark',
    lightSubMode: 'oled_light',
    paletteId: 'royal_gold_black',
    useCustomColors: false,
    customColors: {
      primary: '#F59E0B',
      accent: '#10B981',
      backgroundTint: '#000000',
    },
    darkPaletteId: 'royal_gold_black',
    useCustomDarkColors: false,
    customDarkColors: {
      primary: '#F59E0B',
      accent: '#10B981',
      backgroundTint: '#000000',
    },
    lightPaletteId: 'trust_blue_white',
    useCustomLightColors: false,
    customLightColors: {
      primary: '#2563EB',
      accent: '#0EA5E9',
      backgroundTint: '#F8FAFC',
    },
    fontStyle: 'geometric_tech',
    visualStyles: ['glassmorphism', 'matte_3d_tactile'],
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
    referenceEntries: [],
    driveAssetLinks: [],
    expectedTimeline: 'standard_2_3_weeks',
    targetLaunchDate: '',
    budgetRange: '10k_20k',
    customBudgetInr: '',
    styleConfig: createDefaultStyleConfig(),
    layoutConfig: createDefaultLayoutConfig(),
    executiveScopeSummary: '',
    lastSavedAt: new Date().toISOString(),
  };
}
