export type PortalThemeMode = 'dark' | 'light';

export type WizardStepNumber = 1 | 2 | 3 | 4 | 5;

export type PreferredContactMethod = 'whatsapp' | 'call' | 'email';

export type TargetCustomerScope =
  | 'local_town'
  | 'district_state'
  | 'all_india'
  | 'international';

export type WebsiteLanguageId =
  | 'english'
  | 'kannada'
  | 'hindi'
  | 'marathi'
  | 'konkani'
  | 'other';

export type WebsiteCategoryId =
  | 'local_shop'
  | 'restaurant_cafe'
  | 'travel_hotel'
  | 'clinic_hospital'
  | 'school_college'
  | 'real_estate'
  | 'digital_service'
  | 'agriculture_farm'
  | 'portfolio_agency'
  | 'online_store'
  | 'other';

export type MustHaveFeatureId =
  | 'whatsapp_chat_order'
  | 'photo_video_gallery'
  | 'price_list'
  | 'appointment_booking'
  | 'google_map_box'
  | 'customer_reviews'
  | 'inquiry_callback_form'
  | 'upi_online_payment'
  | 'pdf_brochure_download'
  | 'self_edit_admin';

export type DeliveryTimelineId =
  | 'urgent_1_week'
  | 'standard_2_3_weeks'
  | 'flexible_1_month';

export type BudgetRangeId =
  | 'under_10k'
  | '10k_20k'
  | '20k_40k'
  | '40k_plus'
  | 'not_sure';

export type WebsiteThemePreference = 'dark' | 'light' | 'both';

export type ColorPaletteId =
  | 'royal_gold_black'
  | 'trust_blue_white'
  | 'fresh_leaf_green'
  | 'warm_saffron_cream'
  | 'ocean_teal'
  | 'luxury_rose_gold'
  | 'deep_purple_indigo'
  | 'modern_monochrome'
  | 'sunset_coral'
  | 'earthy_terracotta'
  | 'cyber_slate_cyan'
  | 'emerald_obsidian';

export type FontStyleId =
  | 'geometric_tech'
  | 'neo_grotesque'
  | 'editorial_serif'
  | 'humanist_sans'
  | 'monospace_technical'
  | 'display_bold'
  | 'rounded_modern'
  | 'classic_corporate';

export type VisualStyleId =
  | 'glassmorphism'
  | 'neumorphic_depth'
  | 'flat_vector'
  | 'isometric_3d'
  | 'editorial_grid'
  | 'mesh_gradient'
  | 'brutalist_border'
  | 'minimalist_monochrome';

export type CornerStyleId =
  | 'sharp_0'
  | 'technical_4'
  | 'standard_8'
  | 'soft_14'
  | 'pill_999';

export interface CustomColorSet {
  primary: string;
  accent: string;
  backgroundTint: string;
}

export interface WebsiteStyleConfig {
  themePreference: WebsiteThemePreference;
  paletteId: ColorPaletteId;
  useCustomColors: boolean;
  customColors: CustomColorSet;
  /** Independent Dark Mode palette when themePreference === 'both' */
  darkPaletteId: ColorPaletteId;
  useCustomDarkColors: boolean;
  customDarkColors: CustomColorSet;
  /** Independent Light Mode palette when themePreference === 'both' */
  lightPaletteId: ColorPaletteId;
  useCustomLightColors: boolean;
  customLightColors: CustomColorSet;
  fontStyle: FontStyleId;
  visualStyles: VisualStyleId[];
  cornerStyle: CornerStyleId;
}

export type WebsitePageId =
  | 'home'
  | 'about'
  | 'services_products'
  | 'pricing_packages'
  | 'gallery'
  | 'reviews'
  | 'faq'
  | 'blog_updates'
  | 'contact_map'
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
  | 'footer_section'
  | 'floating_whatsapp_call';

export type HeaderStyleVariant =
  | 'classic_top'
  | 'centered_logo'
  | 'sticky_floating';

export type HeroStyleVariant =
  | 'split_text_image'
  | 'big_photo'
  | 'video_slider';

export type FooterStyleVariant = 'simple_one_row' | 'detailed_multi_column';

export type AnimationEffectId =
  | 'fade_slide_in'
  | 'card_hover_tilt_3d'
  | 'parallax_depth'
  | 'glassmorphism'
  | 'magnetic_glow'
  | 'typing_headline'
  | 'number_counters'
  | 'shimmer_buttons'
  | 'gradient_wave'
  | 'section_crossfade'
  | 'accordion_kinetic'
  | 'ultra_fast_no_heavy';

export interface HomeSectionBlockItem {
  id: HomeSectionBlockId;
  enabled: boolean;
}

export interface WebsiteLayoutConfig {
  selectedPages: WebsitePageId[];
  sections: HomeSectionBlockItem[];
  headerStyle: HeaderStyleVariant;
  heroStyle: HeroStyleVariant;
  footerStyle: FooterStyleVariant;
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

export interface ClientRequestDraft {
  draftId: string;
  // Step 1: Primary Contact
  fullName: string;
  mobileWhatsapp: string;
  alternatePhone: string;
  email: string;
  preferredContact: PreferredContactMethod;
  // Step 1: Organization Profile
  businessName: string;
  businessPhone: string;
  businessTagline: string;
  cityVillageAddress: string;
  googleMapsLink: string;
  workingDaysTimings: string;
  hasDomain: 'yes' | 'no';
  domainName: string;
  hasLogo: 'yes' | 'no';
  logoDataUrl: string | null;
  logoFileName: string;
  // Step 1: Digital Presence
  socialLinks: ClientSocialLinks;
  // Step 2: Functional Architecture & Scope
  websiteCategory: WebsiteCategoryId;
  websiteCategoryOther: string;
  businessStory: string;
  targetCustomers: TargetCustomerScope;
  websiteLanguages: WebsiteLanguageId[];
  websiteLanguageOther: string;
  selectedFeatures: MustHaveFeatureId[];
  designVisionNotes: string;
  referenceLinks: string;
  expectedTimeline: DeliveryTimelineId;
  budgetRange: BudgetRangeId;
  // Step 3: Visual Design System
  styleConfig: WebsiteStyleConfig;
  // Step 4: Structural Architecture & Motion
  layoutConfig: WebsiteLayoutConfig;
  // Step 5: Editable Executive Scope Summary override
  executiveScopeSummary: string;
  // Metadata
  lastSavedAt: string;
}

export type SubmittedRequestStatus =
  | 'New'
  | 'Reviewed'
  | 'Quoted'
  | 'In Progress'
  | 'Completed'
  | 'Declined';

export interface BriefColorSwatch {
  label: string;
  hex: string;
}

export interface BriefLayoutBlockEntry {
  order: number;
  id: HomeSectionBlockId;
  label: string;
  variantLabel?: string;
}

export interface GeneratedClientBrief {
  quickGlance: {
    projectType: string;
    themeLabel: string;
    colorPaletteName: string;
    swatches: BriefColorSwatch[];
    darkSwatches?: BriefColorSwatch[];
    lightSwatches?: BriefColorSwatch[];
    fontStyleLabel: string;
    cornerStyleLabel: string;
    visualStyles: string[];
    pagesList: string[];
    mustHaveFeatures: string[];
    headerStyleLabel: string;
    heroStyleLabel: string;
    footerStyleLabel: string;
    layoutSequence: BriefLayoutBlockEntry[];
    selectedAnimations: string[];
    animationLevel: 'Fast' | 'Balanced' | 'Rich';
    complexity: 'Starter' | 'Standard' | 'Advanced';
    timelineLabel: string;
    budgetLabel: string;
    languagesList: string[];
    targetCustomersLabel: string;
  };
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
  declineReason?: string;
}

export interface ClientRevisionSession {
  requestId: string;
  email: string;
  phone: string;
  status: SubmittedRequestStatus;
  submittedAt: string;
}

export interface IndustryAdaptiveProfile {
  recommendedFeatures: MustHaveFeatureId[];
  recommendedPalettes: ColorPaletteId[];
  recommendedPages: WebsitePageId[];
  recommendedSections: HomeSectionBlockId[];
  recommendedAnimations: AnimationEffectId[];
}
