import type {
  AccessibilityFeatureId,
  CopyReadinessStatus,
  CopySectionKey,
  DesignDirectionId,
  DiscoveryCornerGeometryId,
  DiscoveryThemeModeId,
  FeaturePriorityLevel,
  FunctionalModuleCategoryId,
  LayoutDensityId,
  MediaAssetKey,
  MediaAssetReadiness,
  PriorityDeviceId,
  SiteScopeOption,
  SolutionCategoryId,
  TypographyPresetId,
} from '../types/discovery';
import type { CornerStyleId, FontStyleId } from '../types/portal';

// ============================================================================
// COMPONENT 11: SOLUTION CATEGORIES & SITE SCOPE
// ============================================================================

export const SOLUTION_CATEGORY_OPTIONS: Array<{
  id: SolutionCategoryId;
  label: string;
  description: string;
  primaryModuleGroup: FunctionalModuleCategoryId;
}> = [
  {
    id: 'corporate_business',
    label: 'Corporate / Business',
    description: 'Company profile, services & lead capture',
    primaryModuleGroup: 'business_marketing',
  },
  {
    id: 'portfolio_personal',
    label: 'Portfolio / Personal Brand',
    description: 'Showcase case studies, bio & enquiries',
    primaryModuleGroup: 'business_marketing',
  },
  {
    id: 'ecommerce_store',
    label: 'E-Commerce Store',
    description: 'Catalog, cart, shipping & online checkout',
    primaryModuleGroup: 'ecommerce',
  },
  {
    id: 'booking_appointment',
    label: 'Booking / Appointment',
    description: 'Time slots, calendar & service reservations',
    primaryModuleGroup: 'booking_reservations',
  },
  {
    id: 'restaurant_hospitality',
    label: 'Restaurant / Hospitality',
    description: 'Rooms, menus, tables & coastal/travel stays',
    primaryModuleGroup: 'booking_reservations',
  },
  {
    id: 'education_lms',
    label: 'Education / LMS',
    description: 'Courses, admissions, lessons & certificates',
    primaryModuleGroup: 'education_lms',
  },
  {
    id: 'real_estate',
    label: 'Real Estate & Properties',
    description: 'Property filters, floor plans & site visits',
    primaryModuleGroup: 'business_marketing',
  },
  {
    id: 'directory_listing',
    label: 'Directory / Listing',
    description: 'Searchable listings, categories & vendor pages',
    primaryModuleGroup: 'publishing_community',
  },
  {
    id: 'news_publishing',
    label: 'News / Publishing / Media',
    description: 'Editorial CMS, articles, authors & feeds',
    primaryModuleGroup: 'publishing_community',
  },
  {
    id: 'ngo_community',
    label: 'NGO / Community / Trust',
    description: 'Impact reports, donations, volunteers & events',
    primaryModuleGroup: 'publishing_community',
  },
  {
    id: 'customer_vendor_portal',
    label: 'Customer / Vendor Portal',
    description: 'Authenticated accounts, tickets & documents',
    primaryModuleGroup: 'portals_apps',
  },
  {
    id: 'saas_subscription',
    label: 'SaaS / Subscription',
    description: 'Recurring plans, workspaces & billing portal',
    primaryModuleGroup: 'portals_apps',
  },
  {
    id: 'custom_web_app',
    label: 'Custom Web Application',
    description: 'Tailored internal or client workflow engine',
    primaryModuleGroup: 'portals_apps',
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Custom hybrid platform architecture',
    primaryModuleGroup: 'business_marketing',
  },
];

export function getSolutionCategoryLabel(
  id: SolutionCategoryId | '',
  otherText?: string
): string {
  if (!id) return 'Selected Solution';
  if (id === 'other' && otherText?.trim()) return otherText.trim();
  return (
    SOLUTION_CATEGORY_OPTIONS.find((item) => item.id === id)?.label ||
    'Selected Solution'
  );
}

export const SITE_SCOPE_OPTIONS: Array<{
  id: SiteScopeOption;
  label: string;
  description: string;
}> = [
  {
    id: 'single_site',
    label: 'Single Site',
    description: 'One unified domain and brand',
  },
  {
    id: 'multi_site',
    label: 'Multi-Site',
    description: 'Multiple locations or regional sites',
  },
  {
    id: 'multi_brand',
    label: 'Multi-Brand',
    description: 'Parent brand + sub-vertical websites',
  },
  {
    id: 'multi_tenant',
    label: 'Multi-Tenant',
    description: 'Isolated client/vendor workspaces',
  },
];

// ============================================================================
// COMPONENT 12: DYNAMIC FUNCTIONAL MODULES (6 CATEGORY BUCKETS)
// ============================================================================

export interface FunctionalModuleOption {
  id: string;
  group: FunctionalModuleCategoryId;
  label: string;
  description: string;
}

export const MODULE_GROUP_LABELS: Record<FunctionalModuleCategoryId, string> = {
  business_marketing: 'Business & Marketing',
  ecommerce: 'E-Commerce & Online Sales',
  booking_reservations: 'Booking & Reservations',
  education_lms: 'Education & LMS',
  portals_apps: 'Portals & Web Applications',
  publishing_community: 'Publishing, Directory & Community',
};

export const FUNCTIONAL_MODULES_CATALOG: FunctionalModuleOption[] = [
  // Business & Marketing
  {
    id: 'mod_lead_enquiry_forms',
    group: 'business_marketing',
    label: 'Smart Lead & Quote Enquiry Forms',
    description: 'Structured service inquiry routing to email/WhatsApp',
  },
  {
    id: 'mod_whatsapp_quick_cta',
    group: 'business_marketing',
    label: 'Direct WhatsApp & Call Desk CTA',
    description: 'Pre-filled service context messages for fast conversions',
  },
  {
    id: 'mod_service_packages',
    group: 'business_marketing',
    label: 'Structured Service & Package Showcase',
    description: 'Clear offering tiers, inclusions & transparent rate cues',
  },
  {
    id: 'mod_portfolio_cases',
    group: 'business_marketing',
    label: 'Case Studies & Project Gallery',
    description: 'Filterable showcase of completed projects and proof points',
  },
  {
    id: 'mod_testimonials_trust',
    group: 'business_marketing',
    label: 'Verified Reviews & Trust Strip',
    description: 'Client testimonials, Google ratings & key metrics',
  },
  {
    id: 'mod_location_maps',
    group: 'business_marketing',
    label: 'Interactive Location Map & Branch Finder',
    description: 'Office coordinates, operating hours & directions',
  },
  {
    id: 'mod_download_brochures',
    group: 'business_marketing',
    label: 'Brochure, Tariff & Document Downloads',
    description: 'PDF rate cards, profiles & company credentials',
  },
  {
    id: 'mod_careers_hiring',
    group: 'business_marketing',
    label: 'Careers & Job Application Portal',
    description: 'Open roles with resume submission workflow',
  },

  // E-Commerce
  {
    id: 'mod_product_catalog',
    group: 'ecommerce',
    label: 'Product Catalog & Variants',
    description: 'Categories, size/color variants, SKU search & filters',
  },
  {
    id: 'mod_cart_checkout',
    group: 'ecommerce',
    label: 'Shopping Cart & UPI / Card Checkout',
    description: 'Razorpay/Stripe/UPI payment flow with order confirmation',
  },
  {
    id: 'mod_inventory_stock',
    group: 'ecommerce',
    label: 'Inventory & Stock Alerts',
    description: 'Live stock counts, out-of-stock badges & SKU control',
  },
  {
    id: 'mod_coupons_discounts',
    group: 'ecommerce',
    label: 'Coupons, Bundles & Festive Offers',
    description: 'Promo codes, cart rules & wholesale pricing tiers',
  },
  {
    id: 'mod_shipping_tracking',
    group: 'ecommerce',
    label: 'Shipping Zones & Order Tracking',
    description: 'PIN-code delivery estimates, AWB tracking & GST invoices',
  },
  {
    id: 'mod_customer_orders',
    group: 'ecommerce',
    label: 'Customer Account & Order History',
    description: 'Saved addresses, re-order buttons & return requests',
  },

  // Booking & Reservations
  {
    id: 'mod_slot_booking',
    group: 'booking_reservations',
    label: 'Appointment / Slot Calendar Booking',
    description: 'Real-time date & time slot selection with confirmations',
  },
  {
    id: 'mod_room_stay_availability',
    group: 'booking_reservations',
    label: 'Room, Stay & Tariff Availability Desk',
    description: 'AC/Non-AC room categories, check-in dates & inquiry/booking',
  },
  {
    id: 'mod_cab_transfer_packages',
    group: 'booking_reservations',
    label: 'Fleet, Cab & Transfer Booking',
    description: 'Pickup/drop routes, vehicle capacities & fare estimates',
  },
  {
    id: 'mod_table_menu_ordering',
    group: 'booking_reservations',
    label: 'Digital Menu & Table Reservation',
    description: 'Categorized menu items, dietary tags & party size booking',
  },
  {
    id: 'mod_advance_deposit',
    group: 'booking_reservations',
    label: 'Advance Token / Deposit Payments',
    description: 'Partial online booking confirmation & receipt generation',
  },
  {
    id: 'mod_booking_reminders',
    group: 'booking_reservations',
    label: 'Automated WhatsApp / Email Reminders',
    description: 'Booking confirmation, reschedule & cancellation alerts',
  },

  // Education & LMS
  {
    id: 'mod_course_catalog',
    group: 'education_lms',
    label: 'Course Catalog & Syllabus Pages',
    description: 'Structured curriculum, faculty bios & batch schedules',
  },
  {
    id: 'mod_student_portal',
    group: 'education_lms',
    label: 'Student Enrollment & Learning Dashboard',
    description: 'Video lessons, study PDFs & progress tracking',
  },
  {
    id: 'mod_quizzes_certificates',
    group: 'education_lms',
    label: 'Assessments, Quizzes & Certificates',
    description: 'Automated grading and verifiable completion certificates',
  },
  {
    id: 'mod_admissions_fees',
    group: 'education_lms',
    label: 'Online Admissions & Fee Collection',
    description: 'Application forms, document uploads & fee receipts',
  },

  // Portals & Web Apps
  {
    id: 'mod_user_auth_roles',
    group: 'portals_apps',
    label: 'User Login & Role-Based Dashboards',
    description: 'Separate workspaces for admins, staff, vendors, or clients',
  },
  {
    id: 'mod_ticket_request_tracker',
    group: 'portals_apps',
    label: 'Service Request & Status Tracker',
    description: 'Reference IDs, live progress updates & revision workflows',
  },
  {
    id: 'mod_document_vault',
    group: 'portals_apps',
    label: 'Secure Client Document Vault',
    description: 'Upload/download invoices, policies, reports & KYC files',
  },
  {
    id: 'mod_subscription_billing',
    group: 'portals_apps',
    label: 'Subscription Plans & Recurring Billing',
    description: 'Tier upgrades, renewal reminders & invoice ledger',
  },
  {
    id: 'mod_admin_analytics',
    group: 'portals_apps',
    label: 'Operational Admin & Reporting Panel',
    description: 'KPIs, CSV/PDF exports & activity audit logs',
  },

  // Publishing, Directory & Community
  {
    id: 'mod_blog_cms',
    group: 'publishing_community',
    label: 'Blog, Articles & Editorial CMS',
    description: 'Rich article publishing, categories, tags & author profiles',
  },
  {
    id: 'mod_searchable_directory',
    group: 'publishing_community',
    label: 'Searchable Directory & Filterable Listings',
    description: 'Multi-facet filtering by city, category, rating & availability',
  },
  {
    id: 'mod_events_rsvp',
    group: 'publishing_community',
    label: 'Events Calendar & Registration / RSVP',
    description: 'Upcoming events, schedules & attendee registration',
  },
  {
    id: 'mod_donations_fundraising',
    group: 'publishing_community',
    label: 'Donations, Membership & Impact Reports',
    description: 'Transparent cause pages, receipts & volunteer sign-up',
  },
  {
    id: 'mod_newsletter_capture',
    group: 'publishing_community',
    label: 'Newsletter & Community Announcements',
    description: 'Subscriber list capture and broadcast archive',
  },
];

export function getPrimaryModuleGroupForSolution(
  solutionCategory: SolutionCategoryId | ''
): FunctionalModuleCategoryId {
  return (
    SOLUTION_CATEGORY_OPTIONS.find((item) => item.id === solutionCategory)
      ?.primaryModuleGroup || 'business_marketing'
  );
}

export function getModuleById(id: string): FunctionalModuleOption | undefined {
  return FUNCTIONAL_MODULES_CATALOG.find((m) => m.id === id);
}

// ============================================================================
// COMPONENT 13: FEATURE PRIORITIZATION OPTIONS
// ============================================================================

export const FEATURE_PRIORITY_OPTIONS: Array<{
  id: FeaturePriorityLevel;
  label: string;
}> = [
  { id: 'must_have', label: 'Must-Have' },
  { id: 'important', label: 'Important' },
  { id: 'nice_to_have', label: 'Nice-to-Have' },
  { id: 'future_phase', label: 'Future Phase' },
];

// ============================================================================
// COMPONENT 16 & 17: CONTENT & MEDIA READINESS OPTIONS
// ============================================================================

export const COPY_STATUS_OPTIONS: Array<{
  id: CopyReadinessStatus;
  label: string;
  description: string;
}> = [
  {
    id: 'all_ready',
    label: 'All Copy Ready',
    description: 'Final approved text is ready to share',
  },
  {
    id: 'partially_ready',
    label: 'Partially Ready',
    description: 'Rough notes exist; needs light editing',
  },
  {
    id: 'need_copywriting',
    label: 'Need Copywriting',
    description: 'YouBeeForge drafts clean copy from our inputs',
  },
  {
    id: 'need_strategy_writing',
    label: 'Need Strategy & Writing',
    description: 'Full messaging structure + professional copywriting',
  },
];

export const COPY_SECTION_ITEMS: Array<{
  key: CopySectionKey;
  label: string;
  hint: string;
}> = [
  { key: 'about_us', label: 'About Us & Company Story', hint: 'History, mission & credentials' },
  { key: 'products_services', label: 'Product / Service Descriptions', hint: 'Offerings, features & inclusions' },
  { key: 'pricing', label: 'Pricing / Packages / Tariffs', hint: 'Rates, plans or inquiry cues' },
  { key: 'team', label: 'Leadership & Team Profiles', hint: 'Bios, designations & photos' },
  { key: 'testimonials_cases', label: 'Testimonials / Case Studies', hint: 'Client quotes & project proof' },
  { key: 'faqs', label: 'FAQs & Policies', hint: 'Common questions, terms & cancellation rules' },
];

export const MEDIA_ASSET_ITEMS: Array<{
  key: MediaAssetKey;
  label: string;
  hint: string;
}> = [
  { key: 'product_photos', label: 'Product / Fleet / Room Photos', hint: 'High-resolution photography of core offerings' },
  { key: 'office_location_photos', label: 'Office / Premises / Location Photos', hint: 'Exterior, interior, signage & ambience' },
  { key: 'team_portraits', label: 'Team & Founder Portraits', hint: 'Clean professional headshots' },
  { key: 'videos', label: 'Brand or Walkthrough Videos', hint: 'Short reels, tour clips or explainers' },
  { key: 'illustrations_graphics', label: 'Illustrations / Custom Graphics', hint: 'Icons, diagrams or visual banners' },
  { key: 'brochures_certificates', label: 'Downloadable Brochures / Certificates', hint: 'PDF catalogs, ISO/govt registrations' },
];

export const MEDIA_READINESS_CHOICES: Array<{
  id: MediaAssetReadiness;
  label: string;
}> = [
  { id: 'ready', label: 'Ready' },
  { id: 'needs_editing', label: 'Needs Editing' },
  { id: 'needs_production', label: 'Needs Production' },
  { id: 'na', label: 'N/A' },
];

// ============================================================================
// COMPONENT 20–25: VISUAL IDENTITY & UI/UX OPTIONS
// ============================================================================

export const DESIGN_DIRECTION_OPTIONS: Array<{
  id: DesignDirectionId;
  label: string;
  description: string;
}> = [
  { id: 'minimal_clean', label: 'Minimal & Clean', description: 'Generous whitespace, crisp focus' },
  { id: 'corporate_professional', label: 'Corporate & Professional', description: 'Structured, trustworthy & formal' },
  { id: 'premium_luxury', label: 'Premium & Luxury', description: 'Refined elevation & bespoke detail' },
  { id: 'modern_futuristic', label: 'Modern & Futuristic', description: 'Precision tech & sleek surfaces' },
  { id: 'creative_expressive', label: 'Creative & Expressive', description: 'Distinctive layout & bold character' },
  { id: 'editorial', label: 'Editorial', description: 'Magazine typography & calm storytelling' },
  { id: 'traditional_formal', label: 'Traditional & Formal', description: 'Classic authority & institutional warmth' },
  {
    id: 'agency_recommendation',
    label: 'Agency Recommendation',
    description: 'Let YouBeeForge recommend the best visual system for your industry',
  },
];

export const DISCOVERY_THEME_MODE_OPTIONS: Array<{
  id: DiscoveryThemeModeId;
  label: string;
  description: string;
}> = [
  { id: 'dark', label: 'Dark Mode', description: 'Calibrated dark canvas (5 variants)' },
  { id: 'light', label: 'Light Mode', description: 'Calibrated daylight canvas (5 variants)' },
  { id: 'dual', label: 'Dual (Dark + Light Switch)', description: 'Visitor toggle with independent palettes' },
  { id: 'system_auto', label: 'System Auto', description: 'Follows visitor OS preference automatically' },
  { id: 'agency_recommendation', label: 'Agency Recommendation', description: 'Best display mode for your sector' },
];

export interface TypographySpecimenOption {
  id: TypographyPresetId;
  label: string;
  pairingLabel: string;
  tagline: string;
  sampleHeading: string;
  sampleBody: string;
  headingFontFamily: string;
  bodyFontFamily: string;
  mapsToFontStyleId: FontStyleId;
}

export const TYPOGRAPHY_SPECIMEN_OPTIONS: TypographySpecimenOption[] = [
  {
    id: 'modern',
    label: 'Modern',
    pairingLabel: 'Plus Jakarta Sans + Inter',
    tagline: 'Clean product clarity & balanced modern rhythm',
    sampleHeading: 'Clarity Built for Growth',
    sampleBody: 'Crisp modern letterforms engineered for effortless reading on desktop and mobile.',
    headingFontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
    bodyFontFamily: '"Inter", sans-serif',
    mapsToFontStyleId: 'neo_grotesque',
  },
  {
    id: 'corporate',
    label: 'Corporate',
    pairingLabel: 'IBM Plex Sans + Inter',
    tagline: 'Structured institutional credibility & enterprise trust',
    sampleHeading: 'Reliable Commercial Precision',
    sampleBody: 'Authoritative humanist typography ideal for advisory, healthcare, and corporate services.',
    headingFontFamily: '"IBM Plex Sans", "Inter", sans-serif',
    bodyFontFamily: '"IBM Plex Sans", sans-serif',
    mapsToFontStyleId: 'humanist_sans',
  },
  {
    id: 'elegant',
    label: 'Elegant',
    pairingLabel: 'Playfair Display + Inter',
    tagline: 'Editorial serif warmth & hospitality prestige',
    sampleHeading: 'Crafted Coastal Hospitality',
    sampleBody: 'High-contrast serif display headings paired with clean, neutral body copy.',
    headingFontFamily: '"Playfair Display", Georgia, serif',
    bodyFontFamily: '"Inter", sans-serif',
    mapsToFontStyleId: 'editorial_serif',
  },
  {
    id: 'bold',
    label: 'Bold',
    pairingLabel: 'Syne + DM Sans',
    tagline: 'Expressive architectural headlines & campaign impact',
    sampleHeading: 'DESIGNED TO STAND OUT',
    sampleBody: 'Strong display geometry balanced by approachable, geometric body text.',
    headingFontFamily: '"Syne", "Space Grotesk", sans-serif',
    bodyFontFamily: '"DM Sans", sans-serif',
    mapsToFontStyleId: 'display_bold',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    pairingLabel: 'Merriweather + IBM Plex Sans',
    tagline: 'Calm editorial hierarchy & timeless restraint',
    sampleHeading: 'Quiet Architectural Confidence',
    sampleBody: 'Clean typographic pacing with zero visual noise for long-form reading.',
    headingFontFamily: '"Merriweather", Georgia, serif',
    bodyFontFamily: '"IBM Plex Sans", sans-serif',
    mapsToFontStyleId: 'classic_corporate',
  },
  {
    id: 'geometric_tech',
    label: 'Geometric Tech',
    pairingLabel: 'Space Grotesk + JetBrains Mono',
    tagline: 'Precision engineering, SaaS & technical platforms',
    sampleHeading: 'Engineered Digital Systems',
    sampleBody: 'Geometric headings with crisp tabular numerals for modern digital products.',
    headingFontFamily: '"Space Grotesk", "Inter", sans-serif',
    bodyFontFamily: '"Inter", sans-serif',
    mapsToFontStyleId: 'geometric_tech',
  },
  {
    id: 'rounded_modern',
    label: 'Rounded Modern',
    pairingLabel: 'Nunito + DM Sans',
    tagline: 'Warm, approachable friendliness for retail & learning',
    sampleHeading: 'Friendly Everyday Experience',
    sampleBody: 'Soft rounded terminals that feel welcoming across mobile apps and consumer sites.',
    headingFontFamily: '"Nunito", "Inter", sans-serif',
    bodyFontFamily: '"DM Sans", sans-serif',
    mapsToFontStyleId: 'rounded_modern',
  },
  {
    id: 'agency_recommendation',
    label: 'Agency Recommendation',
    pairingLabel: 'Industry-Matched Pairing',
    tagline: 'Let YouBeeForge pair the highest-legibility fonts for your brand',
    sampleHeading: 'Tailored Typographic System',
    sampleBody: 'We select proven open-licensed Google Fonts tuned for your scripts and reading comfort.',
    headingFontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
    bodyFontFamily: '"Inter", sans-serif',
    mapsToFontStyleId: 'neo_grotesque',
  },
];

export const CORNER_GEOMETRY_OPTIONS: Array<{
  id: DiscoveryCornerGeometryId;
  label: string;
  radiusLabel: string;
  description: string;
  previewClass: string;
  mapsToCornerStyleId: CornerStyleId;
}> = [
  {
    id: 'sharp',
    label: 'Sharp',
    radiusLabel: '0px',
    description: 'Architectural straight corners',
    previewClass: 'rounded-none',
    mapsToCornerStyleId: 'sharp_0',
  },
  {
    id: 'slightly_rounded',
    label: 'Slightly Rounded',
    radiusLabel: '4px–6px',
    description: 'Crisp corporate precision',
    previewClass: 'rounded',
    mapsToCornerStyleId: 'technical_4',
  },
  {
    id: 'rounded',
    label: 'Rounded',
    radiusLabel: '10px–14px',
    description: 'Modern balanced cards',
    previewClass: 'rounded-xl',
    mapsToCornerStyleId: 'soft_14',
  },
  {
    id: 'pill',
    label: 'Pill',
    radiusLabel: '999px',
    description: 'Capsule buttons & fluid edges',
    previewClass: 'rounded-full',
    mapsToCornerStyleId: 'pill_999',
  },
  {
    id: 'mixed',
    label: 'Mixed',
    radiusLabel: '8px cards / crisp inputs',
    description: 'Structured cards with subtle radius',
    previewClass: 'rounded-lg',
    mapsToCornerStyleId: 'standard_8',
  },
];

export const LAYOUT_DENSITY_OPTIONS: Array<{
  id: LayoutDensityId;
  label: string;
  description: string;
}> = [
  { id: 'compact', label: 'Compact', description: 'Higher information density' },
  { id: 'balanced', label: 'Balanced', description: 'Standard breathing room' },
  { id: 'spacious', label: 'Spacious', description: 'Editorial whitespace' },
];

export const PRIORITY_DEVICE_OPTIONS: Array<{
  id: PriorityDeviceId;
  label: string;
  description: string;
}> = [
  { id: 'all_balanced', label: 'All Devices Equally', description: 'Balanced mobile, tablet & desktop' },
  { id: 'mobile_first', label: 'Mobile-First Priority', description: 'Majority visitors on smartphones' },
  { id: 'desktop_first', label: 'Desktop / Office Priority', description: 'B2B / back-office heavy usage' },
  { id: 'tablet_kiosk', label: 'Tablet / Counter Desk', description: 'In-store or field tablet operations' },
];

export const ACCESSIBILITY_FEATURE_OPTIONS: Array<{
  id: AccessibilityFeatureId;
  label: string;
  description: string;
}> = [
  {
    id: 'wcag_contrast',
    label: 'WCAG AA High Contrast',
    description: 'Minimum 4.5:1 text contrast across light & dark surfaces',
  },
  {
    id: 'keyboard_navigation',
    label: 'Full Keyboard Navigation',
    description: 'Logical Tab order & visible focus outlines on every control',
  },
  {
    id: 'screen_reader',
    label: 'Screen-Reader Support',
    description: 'Semantic landmarks, ARIA labels & descriptive alt text',
  },
  {
    id: 'readable_typography',
    label: 'Readable Typography Scale',
    description: 'Generous body sizing & clear line-height for older visitors',
  },
  {
    id: 'reduced_motion',
    label: 'Reduced Motion Respect',
    description: 'Automatic calm transitions for prefers-reduced-motion users',
  },
];
