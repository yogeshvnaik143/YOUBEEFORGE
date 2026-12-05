import type {
  AnatomyZoneId,
  AnimationEffectId,
  BudgetRangeId,
  ClientRequestDraft,
  ColorPaletteId,
  CornerStyleId,
  ExpectedTimelineId,
  FontStyleId,
  FooterLayoutStyle,
  HeaderLayoutStyle,
  HeroLayoutStyle,
  HomeSectionBlockId,
  MustHaveFeatureId,
  PreferredContactMethod,
  TargetCustomerScope,
  VisualStyleId,
  WebsiteCategoryId,
  WebsiteLanguageOption,
  WebsiteLayoutConfig,
  WebsitePageId,
  WebsiteStyleConfig,
  WebsiteThemePreference,
  WizardStepMeta,
} from '../types/portal';

export const YOUBEEFORGE_INFO = {
  studioName: 'YouBeeForge',
  ownerName: 'YOGESH V NAIK',
  phone: '+91 8088577045',
  whatsappDigits: '918088577045',
  email: 'yogeshvnaik99@gmail.com',
  location: 'Karnataka, India',
  websiteUrl: 'https://youbeeforge.vercel.app/',
} as const;

export const WIZARD_STEPS: ReadonlyArray<WizardStepMeta> = [
  {
    step: 1,
    label: 'Your Details',
    shortLabel: 'Details',
    description: 'Contact, shop info & links',
    readyInPart1: true,
  },
  {
    step: 2,
    label: 'About Business',
    shortLabel: 'Business',
    description: 'Category, story & features',
    readyInPart1: true,
  },
  {
    step: 3,
    label: 'Colors & Look',
    shortLabel: 'Colors',
    description: 'Theme, colors, fonts & style',
    readyInPart1: true,
  },
  {
    step: 4,
    label: 'Design Your Site',
    shortLabel: 'Design',
    description: 'Pages, blocks & animations',
    readyInPart1: true,
  },
  {
    step: 5,
    label: 'Preview & Send',
    shortLabel: 'Send',
    description: 'A4 Blueprint, PDF & submit',
    readyInPart1: true,
  },
];

export const PREFERRED_CONTACT_OPTIONS: ReadonlyArray<{
  id: PreferredContactMethod;
  label: string;
  hint: string;
}> = [
  { id: 'whatsapp', label: 'WhatsApp', hint: 'Fastest & easiest' },
  { id: 'call', label: 'Phone Call', hint: 'Talk directly' },
  { id: 'email', label: 'Email', hint: 'Written details' },
];

export interface WebsiteCategoryOption {
  id: WebsiteCategoryId;
  label: string;
  plainHint: string;
}

export const WEBSITE_CATEGORY_OPTIONS: ReadonlyArray<WebsiteCategoryOption> = [
  {
    id: 'local_shop',
    label: 'Local Shop / Showroom',
    plainHint: 'Display products, timings & shop location',
  },
  {
    id: 'online_store',
    label: 'Online Store',
    plainHint: 'E-Commerce cart or direct WhatsApp orders',
  },
  {
    id: 'travel_hotel',
    label: 'Travel, Taxi & Hotel',
    plainHint: 'Cab packages, homestays & room bookings',
  },
  {
    id: 'restaurant_cafe',
    label: 'Restaurant, Cafe & Bakery',
    plainHint: 'Food menu, specials & table or parcel orders',
  },
  {
    id: 'clinic_hospital',
    label: 'Clinic, Pharmacy & Hospital',
    plainHint: 'Doctor timings, treatments & appointment slot',
  },
  {
    id: 'school_coaching',
    label: 'School, College & Coaching',
    plainHint: 'Courses, admissions, results & gallery',
  },
  {
    id: 'construction_realestate',
    label: 'Construction, Real Estate & Hardware',
    plainHint: 'Projects, plots, materials & quote requests',
  },
  {
    id: 'personal_portfolio',
    label: 'Personal Portfolio / Freelancer',
    plainHint: 'Showcase your work, skills & contact info',
  },
  {
    id: 'agriculture_farm',
    label: 'Agriculture, Dairy & Organic Farm',
    plainHint: 'Farm produce, spices, milk & direct buyers',
  },
  {
    id: 'agency_service',
    label: 'Agency / Service Business',
    plainHint: 'Repairs, insurance, finance, events & services',
  },
  {
    id: 'other_custom',
    label: 'Other (Custom)',
    plainHint: 'Something unique — tell us your type',
  },
];

export const TARGET_CUSTOMER_OPTIONS: ReadonlyArray<{
  id: TargetCustomerScope;
  label: string;
  hint: string;
}> = [
  {
    id: 'local_village_town',
    label: 'Local Village / Town',
    hint: 'Nearby people visiting your shop',
  },
  {
    id: 'district_state',
    label: 'District / State',
    hint: 'Across your district or Karnataka',
  },
  {
    id: 'all_india',
    label: 'All India',
    hint: 'Customers from any Indian city',
  },
  {
    id: 'international',
    label: 'International',
    hint: 'Global buyers or NRI clients',
  },
];

export const WEBSITE_LANGUAGE_OPTIONS: ReadonlyArray<{
  id: WebsiteLanguageOption;
  label: string;
  sublabel: string;
}> = [
  { id: 'english', label: 'English', sublabel: 'Standard global' },
  { id: 'kannada', label: 'Kannada', sublabel: 'ಕನ್ನಡ' },
  { id: 'hindi', label: 'Hindi', sublabel: 'हिन्दी' },
  { id: 'other_bilingual', label: 'Other / Bilingual', sublabel: '2+ languages' },
];

export interface MustHaveFeatureOption {
  id: MustHaveFeatureId;
  label: string;
  explanation: string;
}

export const MUST_HAVE_FEATURE_OPTIONS: ReadonlyArray<MustHaveFeatureOption> = [
  {
    id: 'whatsapp_chat_order',
    label: 'WhatsApp Chat / Order',
    explanation: 'One-tap WhatsApp messaging or ordering',
  },
  {
    id: 'photo_video_gallery',
    label: 'Photo & Video Gallery',
    explanation: 'Showcase shop, products & past work',
  },
  {
    id: 'price_list',
    label: 'Price & Service List',
    explanation: 'Clear items, services & rates',
  },
  {
    id: 'appointment_booking',
    label: 'Online Booking Form',
    explanation: 'Date & slot booking for visits or rooms',
  },
  {
    id: 'google_map_box',
    label: 'Google Maps Box',
    explanation: 'One-tap directions to your location',
  },
  {
    id: 'customer_reviews',
    label: 'Customer Reviews',
    explanation: 'Verified star ratings & client feedback',
  },
  {
    id: 'upi_online_payment',
    label: 'UPI / Online Payment',
    explanation: 'Accept PhonePe, GPay, UPI QR or cards',
  },
  {
    id: 'inquiry_callback_form',
    label: 'Call-Back Form',
    explanation: 'Capture visitor name & phone number',
  },
  {
    id: 'downloadable_brochure',
    label: 'Brochure / Menu PDF',
    explanation: 'Downloadable menu, catalog or rate card',
  },
  {
    id: 'self_edit_admin',
    label: 'Self-Edit Admin Panel',
    explanation: 'Update prices, photos & offers yourself',
  },
];

export const EXPECTED_TIMELINE_OPTIONS: ReadonlyArray<{
  id: ExpectedTimelineId;
  label: string;
  hint: string;
}> = [
  { id: 'urgent_1_week', label: 'Urgent (1 Week)', hint: 'Fast-track launch' },
  { id: 'standard_2_3_weeks', label: 'Standard (2–3 Weeks)', hint: 'Recommended pace' },
  { id: 'flexible', label: 'Flexible', hint: 'No hurry, focus on detail' },
];

export const BUDGET_RANGE_OPTIONS: ReadonlyArray<{
  id: BudgetRangeId;
  label: string;
}> = [
  { id: '5k_10k', label: '₹5,000 – ₹10,000 (Starter Business Site)' },
  { id: '10k_20k', label: '₹10,000 – ₹20,000 (Professional Multi-Page Site)' },
  { id: '20k_40k', label: '₹20,000 – ₹40,000 (Online Store / Booking System)' },
  { id: '40k_plus', label: '₹40,000+ (Custom Web App / Full Platform)' },
  { id: 'not_sure', label: 'Not Sure — Suggest the Best Option for Me' },
];

export interface WebsiteThemeOption {
  id: WebsiteThemePreference;
  label: string;
  description: string;
  bestFor: string;
}

export const WEBSITE_THEME_OPTIONS: ReadonlyArray<WebsiteThemeOption> = [
  {
    id: 'light',
    label: 'Clean Light Mode',
    description: 'Bright white canvas, crisp in daylight',
    bestFor: 'Shops, Clinics & Schools',
  },
  {
    id: 'dark',
    label: 'Pure Dark / OLED',
    description: 'Pitch-black canvas, sleek modern contrast',
    bestFor: 'Tech, Luxury & Cafes',
  },
  {
    id: 'both',
    label: 'Light + Dark Toggle',
    description: 'Visitors switch day & night themes',
    bestFor: 'Flexible Viewing',
  },
];

export interface ColorPaletteOption {
  id: ColorPaletteId;
  name: string;
  businessHint: string;
  primary: string;
  accent: string;
  lightBg: string;
  darkBg: string;
  swatches: [string, string, string, string];
}

export const COLOR_PALETTE_OPTIONS: ReadonlyArray<ColorPaletteOption> = [
  {
    id: 'royal_gold_black',
    name: 'Royal Gold & Black',
    businessHint: 'Luxury, Jewellery & Events',
    primary: '#D97706',
    accent: '#F59E0B',
    lightBg: '#FFFDF7',
    darkBg: '#09090B',
    swatches: ['#09090B', '#D97706', '#F59E0B', '#FEF3C7'],
  },
  {
    id: 'trust_blue_white',
    name: 'Trust Blue & White',
    businessHint: 'Clinic, School & Corporate',
    primary: '#1D4ED8',
    accent: '#0EA5E9',
    lightBg: '#F8FAFC',
    darkBg: '#0B1120',
    swatches: ['#FFFFFF', '#1D4ED8', '#0EA5E9', '#E0F2FE'],
  },
  {
    id: 'fresh_leaf_green',
    name: 'Fresh Leaf Green',
    businessHint: 'Organic, Farming & Ayurveda',
    primary: '#15803D',
    accent: '#10B981',
    lightBg: '#F5FBF6',
    darkBg: '#07140C',
    swatches: ['#F5FBF6', '#15803D', '#10B981', '#DCFCE7'],
  },
  {
    id: 'warm_saffron_cream',
    name: 'Warm Saffron & Cream',
    businessHint: 'Food, Sweets & Traditional',
    primary: '#C2410C',
    accent: '#EA580C',
    lightBg: '#FFF9F2',
    darkBg: '#160D08',
    swatches: ['#FFF9F2', '#C2410C', '#EA580C', '#FFEDD5'],
  },
  {
    id: 'modern_tech_indigo',
    name: 'Modern Tech Indigo',
    businessHint: 'Startups, IT & Coaching',
    primary: '#4F46E5',
    accent: '#06B6D4',
    lightBg: '#F8F9FF',
    darkBg: '#0B0D1D',
    swatches: ['#0B0D1D', '#4F46E5', '#06B6D4', '#E0E7FF'],
  },
  {
    id: 'rose_charcoal',
    name: 'Rose & Charcoal',
    businessHint: 'Fashion, Salon & Boutique',
    primary: '#BE185D',
    accent: '#F43F5E',
    lightBg: '#FFF7FA',
    darkBg: '#140B10',
    swatches: ['#18181B', '#BE185D', '#F43F5E', '#FCE7F3'],
  },
  {
    id: 'ocean_teal',
    name: 'Ocean Teal',
    businessHint: 'Travel, Hotels & Coastal Stays',
    primary: '#0F766E',
    accent: '#14B8A6',
    lightBg: '#F2FBFB',
    darkBg: '#071415',
    swatches: ['#F2FBFB', '#0F766E', '#14B8A6', '#CCFBF1'],
  },
  {
    id: 'vibrant_red_dark',
    name: 'Vibrant Red & Dark',
    businessHint: 'Gym, Fast Food & Motors',
    primary: '#DC2626',
    accent: '#F97316',
    lightBg: '#FFF8F7',
    darkBg: '#120808',
    swatches: ['#120808', '#DC2626', '#F97316', '#FEE2E2'],
  },
  {
    id: 'earthy_brown',
    name: 'Earthy Brown',
    businessHint: 'Cafe, Furniture & Handicrafts',
    primary: '#78350F',
    accent: '#B45309',
    lightBg: '#FAF6F1',
    darkBg: '#140E0A',
    swatches: ['#FAF6F1', '#78350F', '#B45309', '#FDE68A'],
  },
  {
    id: 'minimal_black_white',
    name: 'Minimal Black & White',
    businessHint: 'Portfolio, Studio & Architecture',
    primary: '#18181B',
    accent: '#52525B',
    lightBg: '#FFFFFF',
    darkBg: '#09090B',
    swatches: ['#09090B', '#3F3F46', '#D4D4D8', '#FFFFFF'],
  },
];

export interface FontStyleOption {
  id: FontStyleId;
  label: string;
  plainDescription: string;
  sampleHeadline: string;
  sampleSubline: string;
  fontFamily: string;
  headingWeight: number;
  letterSpacing: string;
}

export const FONT_STYLE_OPTIONS: ReadonlyArray<FontStyleOption> = [
  {
    id: 'clean_modern',
    label: 'Clean & Modern',
    plainDescription: 'Crisp sans-serif for mobile readability',
    sampleHeadline: 'Fresh Quality Every Day',
    sampleSubline: 'Clean modern lettering for any screen.',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    headingWeight: 700,
    letterSpacing: '-0.02em',
  },
  {
    id: 'classic_trustworthy',
    label: 'Classic & Trustworthy',
    plainDescription: 'Formal editorial serif styling',
    sampleHeadline: 'Trusted Service Since 1998',
    sampleSubline: 'Refined serif for clinics, gold & offices.',
    fontFamily: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
    headingWeight: 700,
    letterSpacing: '0em',
  },
  {
    id: 'bold_powerful',
    label: 'Bold & Powerful',
    plainDescription: 'High-impact condensed display',
    sampleHeadline: 'GRAND FESTIVE OFFERS',
    sampleSubline: 'Strong display type for bold offers.',
    fontFamily: '"Oswald", Impact, "Arial Narrow", sans-serif',
    headingWeight: 700,
    letterSpacing: '0.02em',
  },
  {
    id: 'friendly_rounded',
    label: 'Friendly & Rounded',
    plainDescription: 'Warm soft-cornered lettering',
    sampleHeadline: 'Welcome to Our Family Shop',
    sampleSubline: 'Welcoming tone for bakeries & local stores.',
    fontFamily: '"Nunito", "Trebuchet MS", sans-serif',
    headingWeight: 800,
    letterSpacing: '-0.01em',
  },
];

export interface VisualStyleOption {
  id: VisualStyleId;
  label: string;
  description: string;
}

export const VISUAL_STYLE_OPTIONS: ReadonlyArray<VisualStyleOption> = [
  {
    id: 'real_business_photos',
    label: 'Real Business Photos',
    description: 'I will send real photos of my shop/products',
  },
  {
    id: 'stock_photos',
    label: 'High-Quality Stock Photos',
    description: 'YouBeeForge picks professional photos for me',
  },
  {
    id: '3d_graphics_icons',
    label: '3D Graphics & Modern Icons',
    description: 'Colorful 3D objects & clean symbols',
  },
  {
    id: 'flat_minimal_illustrations',
    label: 'Flat Minimal Illustrations',
    description: 'Simple neat drawings',
  },
  {
    id: 'indian_festive_touch',
    label: 'Traditional / Indian Festive Touch',
    description: 'Patterns & warm cultural styling',
  },
  {
    id: 'clean_glass_cards',
    label: 'Clean Glass / Card Effects',
    description: 'Soft transparent cards & shadows',
  },
];

export interface CornerStyleOption {
  id: CornerStyleId;
  label: string;
  hint: string;
  buttonRadiusPx: number;
  cardRadiusPx: number;
}

export const CORNER_STYLE_OPTIONS: ReadonlyArray<CornerStyleOption> = [
  {
    id: 'sharp_formal',
    label: 'Sharp & Formal',
    hint: 'Straight neat edges — serious & corporate',
    buttonRadiusPx: 2,
    cardRadiusPx: 4,
  },
  {
    id: 'soft_rounded',
    label: 'Soft Rounded',
    hint: 'Smooth comfortable corners — best all-rounder',
    buttonRadiusPx: 10,
    cardRadiusPx: 14,
  },
  {
    id: 'fully_pill',
    label: 'Fully Pill-Shaped',
    hint: 'Round capsule buttons — modern & friendly',
    buttonRadiusPx: 999,
    cardRadiusPx: 20,
  },
];

export function createDefaultStyleConfig(): WebsiteStyleConfig {
  return {
    themePreference: 'dark',
    paletteId: 'royal_gold_black',
    useCustomColors: false,
    customColors: {
      primary: '#D97706',
      accent: '#F59E0B',
      backgroundTint: '#09090B',
    },
    fontStyle: 'clean_modern',
    visualStyles: ['real_business_photos', 'clean_glass_cards'],
    cornerStyle: 'soft_rounded',
  };
}

export interface AnatomyZoneOption {
  id: AnatomyZoneId;
  title: string;
  shortLabel: string;
  plainExplanation: string;
  exampleTip: string;
}

export const ANATOMY_ZONE_OPTIONS: ReadonlyArray<AnatomyZoneOption> = [
  {
    id: 'index_home',
    title: 'Index Page (Home Page)',
    shortLabel: 'Index / Home',
    plainExplanation:
      "Your shop's main front door — the very first screen visitors see when they open your link.",
    exampleTip: 'Just like your shop entrance board, it introduces who you are in 3 seconds.',
  },
  {
    id: 'header_menu',
    title: 'Header & Menu Bar',
    shortLabel: 'Header & Menu',
    plainExplanation:
      'The top strip holding your Logo, Page Menu links, and quick Call/WhatsApp button.',
    exampleTip: 'Helps visitors jump to Services, Gallery, or Contact from any page.',
  },
  {
    id: 'hero_banner',
    title: 'Hero Section',
    shortLabel: 'Hero Banner',
    plainExplanation:
      'The big welcome banner at the top with your main headline, best photo, and primary action button.',
    exampleTip: 'Think of it as your biggest shop hoarding right at eye level.',
  },
  {
    id: 'content_sections',
    title: 'Content Sections',
    shortLabel: 'Content Blocks',
    plainExplanation:
      'Neat rows showing your Products, Services, Prices, About Us, and Customer Reviews.',
    exampleTip: 'Organized neatly like shelves inside your showroom so customers browse easily.',
  },
  {
    id: 'cta_strip',
    title: 'Call-to-Action (CTA) Strip',
    shortLabel: 'CTA Strip',
    plainExplanation:
      'A highlighted box encouraging visitors to Call, Book, or Message you on WhatsApp.',
    exampleTip: 'Turns visitors into real phone calls and WhatsApp inquiries.',
  },
  {
    id: 'footer_box',
    title: 'Footer',
    shortLabel: 'Footer',
    plainExplanation:
      'The bottom information box with your full address, map, timings, social icons, and copyright.',
    exampleTip: 'Works like your printed visiting card pinned to the bottom of every page.',
  },
];

export interface WebsitePageOption {
  id: WebsitePageId;
  label: string;
  description: string;
  required?: boolean;
}

export const WEBSITE_PAGE_OPTIONS: ReadonlyArray<WebsitePageOption> = [
  {
    id: 'home',
    label: 'Index / Home Page',
    description: 'Main landing page — your shop’s front door',
    required: true,
  },
  {
    id: 'about',
    label: 'About Us Page',
    description: 'Your story, team & trust badges',
  },
  {
    id: 'services_products',
    label: 'Services / Products Page',
    description: 'Detailed list with prices & inquiry buttons',
  },
  {
    id: 'gallery',
    label: 'Photo / Video Gallery Page',
    description: 'Showcase of your work or shop',
  },
  {
    id: 'contact_map',
    label: 'Contact & Map Page',
    description: 'Address, Google Map, phone & inquiry form',
  },
  {
    id: 'pricing_packages',
    label: 'Pricing / Packages Page',
    description: 'Clear plan comparison cards',
  },
  {
    id: 'faq',
    label: 'FAQ Page',
    description: 'Common customer questions answered',
  },
  {
    id: 'reviews',
    label: 'Reviews / Testimonials Page',
    description: 'Happy customer feedback',
  },
  {
    id: 'blog_offers',
    label: 'Blog / News / Offers Page',
    description: 'Festive offers & updates',
  },
  {
    id: 'privacy_terms',
    label: 'Privacy Policy & Terms Page',
    description: 'Legal trust pages for payments & ads',
  },
];

export interface HomeSectionBlockOption {
  id: HomeSectionBlockId;
  label: string;
  description: string;
  defaultEnabled: boolean;
}

export const HOME_SECTION_BLOCK_OPTIONS: ReadonlyArray<HomeSectionBlockOption> = [
  {
    id: 'announcement_bar',
    label: 'Announcement Bar',
    description: 'Top offer or notice strip',
    defaultEnabled: true,
  },
  {
    id: 'header_nav',
    label: 'Header & Menu',
    description: 'Logo, links & quick contact',
    defaultEnabled: true,
  },
  {
    id: 'hero_banner',
    label: 'Hero Banner',
    description: 'Main headline, visual & primary CTA',
    defaultEnabled: true,
  },
  {
    id: 'trust_numbers',
    label: 'Trust Numbers',
    description: 'Key milestones & customer stats',
    defaultEnabled: true,
  },
  {
    id: 'services_products_grid',
    label: 'Services / Products',
    description: 'Cards with pricing & inquiry buttons',
    defaultEnabled: true,
  },
  {
    id: 'about_story_split',
    label: 'About Split',
    description: 'Photo paired with your story',
    defaultEnabled: true,
  },
  {
    id: 'pricing_offers_table',
    label: 'Pricing & Offers',
    description: 'Rate cards & package tiers',
    defaultEnabled: false,
  },
  {
    id: 'photo_gallery_grid',
    label: 'Photo Gallery',
    description: 'Visual showcase grid',
    defaultEnabled: true,
  },
  {
    id: 'reviews_carousel',
    label: 'Customer Reviews',
    description: 'Star ratings & testimonials',
    defaultEnabled: true,
  },
  {
    id: 'faq_accordion',
    label: 'FAQ Accordion',
    description: 'Expandable common questions',
    defaultEnabled: false,
  },
  {
    id: 'contact_map_form',
    label: 'Contact & Map',
    description: 'Inquiry form with Google Map',
    defaultEnabled: true,
  },
  {
    id: 'floating_whatsapp_call',
    label: 'Floating WhatsApp / Call',
    description: 'Corner quick-action button',
    defaultEnabled: true,
  },
  {
    id: 'footer_section',
    label: 'Footer',
    description: 'Address, timings & social links',
    defaultEnabled: true,
  },
];

export const HEADER_STYLE_OPTIONS: ReadonlyArray<{
  id: HeaderLayoutStyle;
  label: string;
}> = [
  { id: 'classic_top', label: 'Classic Top' },
  { id: 'centered_logo', label: 'Centered Logo' },
  { id: 'sticky_floating', label: 'Floating Bar' },
];

export const HERO_STYLE_OPTIONS: ReadonlyArray<{
  id: HeroLayoutStyle;
  label: string;
}> = [
  { id: 'big_photo', label: 'Full Photo' },
  { id: 'split_text_image', label: 'Split Visual' },
  { id: 'video_slider', label: 'Slider / Video' },
];

export const FOOTER_STYLE_OPTIONS: ReadonlyArray<{
  id: FooterLayoutStyle;
  label: string;
}> = [
  { id: 'simple_one_row', label: 'Compact 1-Row' },
  { id: 'detailed_multi_column', label: 'Multi-Column + Map' },
];

export interface AnimationEffectOption {
  id: AnimationEffectId;
  label: string;
  explanation: string;
}

export const ANIMATION_EFFECT_OPTIONS: ReadonlyArray<AnimationEffectOption> = [
  {
    id: 'fade_slide_in',
    label: 'Fade & Slide-In',
    explanation: 'Sections glide in on scroll',
  },
  {
    id: 'card_hover_tilt_3d',
    label: '3D Card Tilt',
    explanation: 'Subtle 3D tilt on hover',
  },
  {
    id: 'parallax_depth',
    label: 'Parallax Depth',
    explanation: 'Layered scroll depth motion',
  },
  {
    id: 'glassmorphism',
    label: 'Frosted Glass',
    explanation: 'Translucent blur cards',
  },
  {
    id: 'floating_elements',
    label: 'Floating Elements',
    explanation: 'Gentle hovering visual accents',
  },
  {
    id: 'typing_headline',
    label: 'Typing Headline',
    explanation: 'Word-by-word typed hero text',
  },
  {
    id: 'number_counters',
    label: 'Number Counters',
    explanation: 'Stats animate up smoothly',
  },
  {
    id: 'shimmer_buttons',
    label: 'Shimmer Buttons',
    explanation: 'Light sweep across CTA buttons',
  },
  {
    id: 'gradient_wave',
    label: 'Gradient Wave',
    explanation: 'Slow ambient color shift',
  },
  {
    id: 'ultra_fast_no_heavy',
    label: 'Ultra-Fast Minimal',
    explanation: 'Zero heavy motion, instant load',
  },
];

export function createDefaultLayoutConfig(): WebsiteLayoutConfig {
  return {
    selectedPages: ['home', 'about', 'services_products', 'gallery', 'contact_map'],
    sections: HOME_SECTION_BLOCK_OPTIONS.map((block) => ({
      id: block.id,
      enabled: block.defaultEnabled,
    })),
    headerStyle: 'classic_top',
    heroStyle: 'split_text_image',
    footerStyle: 'detailed_multi_column',
    animations: ['fade_slide_in', 'shimmer_buttons'],
  };
}

export function createEmptyClientDraft(): ClientRequestDraft {
  const stamp = new Date().toISOString();
  return {
    draftId: `REQ-${Date.now().toString(36).toUpperCase()}`,
    fullName: '',
    mobileWhatsapp: '',
    alternatePhone: '',
    email: '',
    preferredContact: 'whatsapp',

    businessName: '',
    businessTagline: '',
    cityVillageAddress: '',
    googleMapsLink: '',
    workingDaysTimings: '',
    hasDomain: 'no',
    domainName: '',
    hasLogo: 'no',
    logoDataUrl: null,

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

    websiteCategory: '',
    customCategoryName: '',
    businessStory: '',
    targetCustomers: 'local_village_town',
    websiteLanguages: ['english'],
    otherLanguageNote: '',
    selectedFeatures: ['whatsapp_chat_order', 'google_map_box'],
    designVisionNotes: '',
    referenceLinks: '',
    expectedTimeline: 'standard_2_3_weeks',
    budgetRange: 'not_sure',

    styleConfig: createDefaultStyleConfig(),
    layoutConfig: createDefaultLayoutConfig(),

    lastSavedAt: stamp,
  };
}
