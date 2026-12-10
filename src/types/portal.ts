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
  | 'ecommerce_retail'
  | 'local_shop'
  | 'travel_hotel'
  | 'travel_tours_mobility'
  | 'restaurant_cafe'
  | 'clinic_hospital'
  | 'pharmacy_wellness'
  | 'school_college'
  | 'real_estate'
  | 'construction_interiors'
  | 'agriculture_farm'
  | 'manufacturing_b2b'
  | 'portfolio_agency'
  | 'finance_legal_advisory'
  | 'automotive_garages'
  | 'fashion_jewellery'
  | 'fitness_yoga_sports'
  | 'events_photography_media'
  | 'logistics_warehousing'
  | 'personal_brand_creator';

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
  | 'express_7_10_days'
  | 'standard_2_3_weeks'
  | 'comprehensive_4_6_weeks'
  | 'flexible';

export type BudgetRangeId =
  | 'under_10k'
  | '10k_20k'
  | '20k_40k'
  | '40k_plus'
  | 'custom_budget';

export type DriveAssetCategoryId =
  | 'photos_media'
  | 'videos'
  | 'brand_logo'
  | 'product_catalog'
  | 'company_docs';

export interface ReferenceWebsiteEntry {
  id: string;
  url: string;
  adoptNotes: string;
}

export interface DriveAssetLinkEntry {
  id: string;
  category: DriveAssetCategoryId;
  url: string;
  note: string;
}

export type WebsiteThemePreference = 'dark' | 'light' | 'both';

export type DarkSubModeId =
  | 'oled_dark'
  | 'ips_dark'
  | 'cool_dark'
  | 'warm_dark'
  | 'vivid_dark';

export type LightSubModeId =
  | 'oled_light'
  | 'ips_light'
  | 'cool_light'
  | 'warm_light'
  | 'vivid_light';

export type ColorPaletteId =
  // 30 Curated Dark Palettes
  | 'royal_gold_black'
  | 'cyber_slate_cyan'
  | 'emerald_obsidian'
  | 'deep_purple_indigo'
  | 'modern_monochrome'
  | 'luxury_rose_gold'
  | 'oled_cobalt_spark'
  | 'oled_crimson_carbon'
  | 'oled_mint_terminal'
  | 'oled_champagne_noir'
  | 'oled_cobalt_gold'
  | 'oled_violet_void'
  | 'ips_graphite_amber'
  | 'ips_slate_teal'
  | 'ips_steel_blue'
  | 'ips_sage_charcoal'
  | 'ips_copper_slate'
  | 'ips_nordic_ice'
  | 'cool_midnight_arctic'
  | 'cool_deep_ocean'
  | 'cool_glacier_indigo'
  | 'cool_petrol_lime'
  | 'cool_navy_silver'
  | 'warm_espresso_gold'
  | 'warm_mahogany_saffron'
  | 'warm_terracotta_ember'
  | 'warm_olive_bronze'
  | 'vivid_neon_plasma'
  | 'vivid_hyper_coral'
  | 'vivid_electric_jade'
  // 30 Curated Light Palettes
  | 'trust_blue_white'
  | 'ocean_teal'
  | 'fresh_leaf_green'
  | 'warm_saffron_cream'
  | 'sunset_coral'
  | 'earthy_terracotta'
  | 'oled_pure_obsidian'
  | 'oled_snow_emerald'
  | 'oled_white_royal'
  | 'oled_stark_crimson'
  | 'oled_minimal_amber'
  | 'oled_crisp_violet'
  | 'ips_cloud_slate'
  | 'ips_paper_cobalt'
  | 'ips_mist_jade'
  | 'ips_pebble_copper'
  | 'ips_silver_indigo'
  | 'ips_ash_teal'
  | 'cool_arctic_sky'
  | 'cool_frost_navy'
  | 'cool_mint_clinical'
  | 'cool_steel_azure'
  | 'cool_lavender_mist'
  | 'warm_ivory_gold'
  | 'warm_sandstone_olive'
  | 'warm_linen_rose'
  | 'warm_cream_espresso'
  | 'vivid_studio_magenta'
  | 'vivid_citrus_cobalt'
  | 'vivid_emerald_pop';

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
  | 'matte_3d_tactile'
  | 'neumorphic_depth'
  | 'bento_modular_grid'
  | 'editorial_grid'
  | 'technical_blueprint'
  | 'mesh_gradient'
  | 'clay_soft_3d'
  | 'minimalist_monochrome'
  | 'luxury_metallic_foil'
  | 'organic_paper_grain'
  | 'brutalist_border'
  | 'isometric_3d'
  | 'darkroom_cinematic'
  | 'high_chroma_startup';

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
  darkSubMode: DarkSubModeId;
  lightSubMode: LightSubModeId;
  paletteId: ColorPaletteId;
  useCustomColors: boolean;
  customColors: CustomColorSet;
  /** Independent Dark Mode palette when themePreference === 'both' or 'dark' */
  darkPaletteId: ColorPaletteId;
  useCustomDarkColors: boolean;
  customDarkColors: CustomColorSet;
  /** Independent Light Mode palette when themePreference === 'both' or 'light' */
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
  | 'horizontal_marquee'
  | 'sticky_scroll_reveal'
  | 'spotlight_hover_glow'
  | 'elastic_micro_bounce'
  | 'text_split_reveal'
  | 'floating_3d_drift'
  | 'ken_burns_zoom'
  | 'morphing_pill_nav'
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
  /** Legacy freeform links text preserved for backward compatibility */
  referenceLinks: string;
  /** Structured Website Reference Links with adopt notes */
  referenceEntries: ReferenceWebsiteEntry[];
  /** Categorized Google Drive Shared Asset Links */
  driveAssetLinks: DriveAssetLinkEntry[];
  expectedTimeline: DeliveryTimelineId;
  /** Optional ISO YYYY-MM-DD target launch date */
  targetLaunchDate: string;
  budgetRange: BudgetRangeId;
  /** Optional custom target INR value when budgetRange === 'custom_budget' */
  customBudgetInr: string;
  // Step 3: Visual Design System
  styleConfig: WebsiteStyleConfig;
  // Step 4: Structural Architecture & Motion
  layoutConfig: WebsiteLayoutConfig;
  // Step 5: Editable Executive Scope Summary override
  executiveScopeSummary: string;
  // Dual-Track Intake Mode ('express' = 5-step visual wizard, 'enterprise' = 10-step 50-component architecture wizard)
  intakeMode?: IntakeTrackMode;
  // 10-Step, 50-Component Sequential Discovery Engine state
  discovery?: import('./discovery').DiscoveryIntakeData;
  // Structured 10-step cloud sync payload persisted inside PostgreSQL JSONB
  structuredDiscovery?: import('./discovery').StructuredDiscoveryCloudPayload;
  // Metadata
  lastSavedAt: string;
}

export type IntakeTrackMode = 'express' | 'enterprise';

export type SubmittedRequestStatus =
  | 'Awaiting Review'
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
    darkSubModeLabel?: string;
    lightSubModeLabel?: string;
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
    targetLaunchDate?: string;
    budgetLabel: string;
    languagesList: string[];
    targetCustomersLabel: string;
    referenceEntries?: ReferenceWebsiteEntry[];
    driveAssetLinks?: DriveAssetLinkEntry[];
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
