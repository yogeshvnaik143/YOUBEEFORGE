export type PortalThemeMode = 'dark' | 'light';

export type PortalViewMode = 'client' | 'admin';

export type WizardStepNumber = 1 | 2 | 3 | 4 | 5;

export type PreferredContactMethod = 'whatsapp' | 'call' | 'email';

export type TargetCustomerScope =
  | 'local_village_town'
  | 'district_state'
  | 'all_india'
  | 'international';

export type WebsiteLanguageOption =
  | 'english'
  | 'kannada'
  | 'hindi'
  | 'other_bilingual';

export type WebsiteCategoryId =
  | 'local_shop'
  | 'online_store'
  | 'travel_hotel'
  | 'restaurant_cafe'
  | 'clinic_hospital'
  | 'school_coaching'
  | 'construction_realestate'
  | 'personal_portfolio'
  | 'agriculture_farm'
  | 'agency_service'
  | 'other_custom';

export type MustHaveFeatureId =
  | 'whatsapp_chat_order'
  | 'photo_video_gallery'
  | 'price_list'
  | 'appointment_booking'
  | 'google_map_box'
  | 'customer_reviews'
  | 'upi_online_payment'
  | 'inquiry_callback_form'
  | 'downloadable_brochure'
  | 'self_edit_admin';

export type ExpectedTimelineId = 'urgent_1_week' | 'standard_2_3_weeks' | 'flexible';

export type BudgetRangeId =
  | '5k_10k'
  | '10k_20k'
  | '20k_40k'
  | '40k_plus'
  | 'not_sure';

export type WebsiteThemePreference = 'light' | 'dark' | 'both';

export type ColorPaletteId =
  | 'royal_gold_black'
  | 'trust_blue_white'
  | 'fresh_leaf_green'
  | 'warm_saffron_cream'
  | 'modern_tech_indigo'
  | 'rose_charcoal'
  | 'ocean_teal'
  | 'vibrant_red_dark'
  | 'earthy_brown'
  | 'minimal_black_white';

export type FontStyleId =
  | 'clean_modern'
  | 'classic_trustworthy'
  | 'bold_powerful'
  | 'friendly_rounded';

export type VisualStyleId =
  | 'real_business_photos'
  | 'stock_photos'
  | '3d_graphics_icons'
  | 'flat_minimal_illustrations'
  | 'indian_festive_touch'
  | 'clean_glass_cards';

export type CornerStyleId = 'sharp_formal' | 'soft_rounded' | 'fully_pill';

export interface CustomBrandColors {
  primary: string;
  accent: string;
  backgroundTint: string;
}

export interface WebsiteStyleConfig {
  themePreference: WebsiteThemePreference;
  paletteId: ColorPaletteId;
  useCustomColors: boolean;
  customColors: CustomBrandColors;
  fontStyle: FontStyleId;
  visualStyles: VisualStyleId[];
  cornerStyle: CornerStyleId;
}

export type AnatomyZoneId =
  | 'index_home'
  | 'header_menu'
  | 'hero_banner'
  | 'content_sections'
  | 'cta_strip'
  | 'footer_box';

export type WebsitePageId =
  | 'home'
  | 'about'
  | 'services_products'
  | 'gallery'
  | 'contact_map'
  | 'pricing_packages'
  | 'faq'
  | 'reviews'
  | 'blog_offers'
  | 'privacy_terms';

export type HomeSectionBlockId =
  | 'announcement_bar'
  | 'header_nav'
  | 'hero_banner'
  | 'trust_numbers'
  | 'services_products_grid'
  | 'about_story_split'
  | 'pricing_offers_table'
  | 'photo_gallery_grid'
  | 'reviews_carousel'
  | 'faq_accordion'
  | 'contact_map_form'
  | 'floating_whatsapp_call'
  | 'footer_section';

export type HeaderLayoutStyle = 'classic_top' | 'centered_logo' | 'sticky_floating';
export type HeroLayoutStyle = 'big_photo' | 'split_text_image' | 'video_slider';
export type FooterLayoutStyle = 'simple_one_row' | 'detailed_multi_column';

export type AnimationEffectId =
  | 'fade_slide_in'
  | 'card_hover_tilt_3d'
  | 'parallax_depth'
  | 'glassmorphism'
  | 'floating_elements'
  | 'typing_headline'
  | 'number_counters'
  | 'shimmer_buttons'
  | 'gradient_wave'
  | 'ultra_fast_no_heavy';

export interface HomeSectionBlockState {
  id: HomeSectionBlockId;
  enabled: boolean;
}

export interface WebsiteLayoutConfig {
  selectedPages: WebsitePageId[];
  sections: HomeSectionBlockState[];
  headerStyle: HeaderLayoutStyle;
  heroStyle: HeroLayoutStyle;
  footerStyle: FooterLayoutStyle;
  animations: AnimationEffectId[];
}

export interface ClientSocialLinks {
  whatsappBusiness: string;
  instagram: string;
  facebook: string;
  youtube: string;
  linkedin: string;
  twitterX: string;
  googleBusinessProfile: string;
  existingWebsiteOrCatalog: string;
}

/**
 * Modular draft schema designed so Parts 2, 3, 4, and 5 extend cleanly
 * without breaking Step 1, Step 2, or Step 3 data saved in localStorage.
 */
export interface ClientRequestDraft {
  draftId: string;
  // Step 1 — Personal & Contact
  fullName: string;
  mobileWhatsapp: string;
  alternatePhone: string;
  email: string;
  preferredContact: PreferredContactMethod;

  // Step 1 — Business / Shop Details
  businessName: string;
  businessTagline: string;
  cityVillageAddress: string;
  googleMapsLink: string;
  workingDaysTimings: string;
  hasDomain: 'yes' | 'no';
  domainName: string;
  hasLogo: 'yes' | 'no';
  logoDataUrl: string | null;

  // Step 1 — Social Media & Online Links
  socialLinks: ClientSocialLinks;

  // Step 2 — Website Type, Story & Requirements
  websiteCategory: WebsiteCategoryId | '';
  customCategoryName: string;
  businessStory: string;
  targetCustomers: TargetCustomerScope;
  websiteLanguages: WebsiteLanguageOption[];
  otherLanguageNote: string;
  selectedFeatures: MustHaveFeatureId[];
  designVisionNotes: string;
  referenceLinks: string;
  expectedTimeline: ExpectedTimelineId;
  budgetRange: BudgetRangeId;

  // Step 3 — Colors, Theme & Visual Style
  styleConfig: WebsiteStyleConfig;

  // Step 4 — Rough Website Layout, Pages & Motion Studio
  layoutConfig: WebsiteLayoutConfig;

  lastSavedAt: string;
}

export interface WizardStepMeta {
  step: WizardStepNumber;
  label: string;
  shortLabel: string;
  description: string;
  readyInPart1: boolean;
}

export type SubmittedRequestStatus =
  | 'New'
  | 'Reviewed'
  | 'Quoted'
  | 'In Progress'
  | 'Completed';

export interface BriefColorSwatch {
  label: string;
  hex: string;
}

export interface BriefLayoutBlockItem {
  order: number;
  id: HomeSectionBlockId;
  label: string;
  variantLabel?: string;
}

export interface ClientBriefQuickGlance {
  projectType: string;
  pagesList: string[];
  themeLabel: string;
  colorPaletteName: string;
  isCustomPalette: boolean;
  swatches: BriefColorSwatch[];
  fontStyleLabel: string;
  visualStyles: string[];
  cornerStyleLabel: string;
  headerStyleLabel: string;
  heroStyleLabel: string;
  footerStyleLabel: string;
  layoutSequence: BriefLayoutBlockItem[];
  selectedAnimations: string[];
  mustHaveFeatures: string[];
  budgetLabel: string;
  timelineLabel: string;
  targetCustomersLabel: string;
  languagesList: string[];
  preferredContactLabel: string;
  animationLevel: 'Fast' | 'Balanced' | 'Rich';
  complexity: 'Starter' | 'Business' | 'Advanced';
}

export interface GeneratedClientBrief {
  quickGlance: ClientBriefQuickGlance;
  executiveSummary: string;
}

export interface SubmittedClientRequest {
  requestId: string;
  submittedAt: string;
  status: SubmittedRequestStatus;
  payload: ClientRequestDraft;
  brief: GeneratedClientBrief;
  webhookDelivered?: boolean;
  adminNotes?: string;
  quotedAmountInr?: string;
}

