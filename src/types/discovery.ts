import type {
  AnimationEffectId,
  ColorPaletteId,
  CornerStyleId,
  CustomColorSet,
  DarkSubModeId,
  DriveAssetCategoryId,
  FontStyleId,
  LightSubModeId,
  VisualStyleId,
  WebsiteCategoryId,
} from './portal';

export type DiscoveryStepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type ProjectTypeOption =
  | 'new_website'
  | 'redesign'
  | 'redevelopment'
  | 'ecommerce'
  | 'web_app'
  | 'portal'
  | 'saas'
  | 'landing_page'
  | 'other';

export type ProjectStageOption =
  | 'idea'
  | 'requirements'
  | 'design_started'
  | 'dev_started'
  | 'replacing_existing';

export type ExistingWebsiteStatusOption = 'live' | 'under_dev' | 'from_scratch';

export type ProjectPriorityOption = 'critical' | 'high' | 'normal' | 'exploratory';

export type PreferredCommsChannel = 'whatsapp' | 'phone' | 'email' | 'google_meet';

export type OrganizationEntityType =
  | 'individual_startup'
  | 'sole_proprietorship'
  | 'partnership'
  | 'llp'
  | 'pvt_ltd'
  | 'public_ltd'
  | 'trust_society_ngo'
  | 'educational_gov'
  | 'other';

export type BusinessModelType =
  | 'b2b'
  | 'b2c'
  | 'b2b2c'
  | 'd2c'
  | 'subscription'
  | 'marketplace'
  | 'non_profit'
  | 'other';

export type PrimaryWebsiteGoalType =
  | 'generate_enquiries'
  | 'sell_products'
  | 'sell_services'
  | 'accept_bookings'
  | 'build_brand_awareness'
  | 'customer_support'
  | 'manage_members'
  | 'digitize_operations'
  | 'other';

export type SuccessMetricId =
  | 'leads'
  | 'online_sales'
  | 'bookings'
  | 'registrations'
  | 'engagement'
  | 'reduced_manual_work';

export type CustomerAudienceType =
  | 'individuals'
  | 'businesses'
  | 'institutions'
  | 'government'
  | 'mixed';

export type GeographicReachType =
  | 'local'
  | 'regional'
  | 'national'
  | 'international';

export type LocalizationFeatureId =
  | 'currency'
  | 'tax_display'
  | 'shipping_rules'
  | 'regional_content'
  | 'date_time_formats';

// ============================================================================
// PASS 2 TYPES — STEPS 04–06 (COMPONENTS 11–25)
// ============================================================================

export type SolutionCategoryId =
  | 'corporate_business'
  | 'portfolio_personal'
  | 'ecommerce_store'
  | 'booking_appointment'
  | 'restaurant_hospitality'
  | 'education_lms'
  | 'real_estate'
  | 'directory_listing'
  | 'news_publishing'
  | 'ngo_community'
  | 'customer_vendor_portal'
  | 'saas_subscription'
  | 'custom_web_app'
  | 'other';

export type SiteScopeOption =
  | 'single_site'
  | 'multi_site'
  | 'multi_brand'
  | 'multi_tenant';

export type FunctionalModuleCategoryId =
  | 'business_marketing'
  | 'ecommerce'
  | 'booking_reservations'
  | 'education_lms'
  | 'portals_apps'
  | 'publishing_community';

export type FeaturePriorityLevel =
  | 'must_have'
  | 'important'
  | 'nice_to_have'
  | 'future_phase';

export interface ModulePrioritySpec {
  priority: FeaturePriorityLevel;
  intendedRole: string;
  acceptanceBehavior: string;
}

export type CopyReadinessStatus =
  | 'all_ready'
  | 'partially_ready'
  | 'need_copywriting'
  | 'need_strategy_writing';

export type CopySectionKey =
  | 'about_us'
  | 'products_services'
  | 'pricing'
  | 'team'
  | 'testimonials_cases'
  | 'faqs';

export type MediaAssetReadiness =
  | 'ready'
  | 'needs_editing'
  | 'needs_production'
  | 'na';

export type MediaAssetKey =
  | 'product_photos'
  | 'office_location_photos'
  | 'team_portraits'
  | 'videos'
  | 'illustrations_graphics'
  | 'brochures_certificates';

export interface SharedDriveEntry {
  id: string;
  category: DriveAssetCategoryId;
  url: string;
  note: string;
}

export type DesignDirectionId =
  | 'minimal_clean'
  | 'corporate_professional'
  | 'premium_luxury'
  | 'modern_futuristic'
  | 'creative_expressive'
  | 'editorial'
  | 'traditional_formal'
  | 'agency_recommendation';

export interface DesignReferenceRow {
  id: string;
  url: string;
  whatYouLike: string;
}

export type DiscoveryThemeModeId =
  | 'dark'
  | 'light'
  | 'dual'
  | 'system_auto'
  | 'agency_recommendation';

export type TypographyPresetId =
  | 'modern'
  | 'corporate'
  | 'elegant'
  | 'bold'
  | 'minimal'
  | 'geometric_tech'
  | 'rounded_modern'
  | 'agency_recommendation';

export type DiscoveryCornerGeometryId =
  | 'sharp'
  | 'slightly_rounded'
  | 'rounded'
  | 'pill'
  | 'mixed';

export type LayoutDensityId = 'compact' | 'balanced' | 'spacious';

export type PriorityDeviceId =
  | 'all_balanced'
  | 'mobile_first'
  | 'desktop_first'
  | 'tablet_kiosk';

export type AccessibilityFeatureId =
  | 'wcag_contrast'
  | 'keyboard_navigation'
  | 'screen_reader'
  | 'readable_typography'
  | 'reduced_motion';

export interface CompetitorEntry {
  id: string;
  name: string;
  url: string;
}

/**
 * Conditional branch preservation map.
 * When a user toggles an option off, entered text stays intact in state while
 * its branch key is flagged `{ inactive: true }` so toggling back restores it
 * and downstream validators / PDF exports know to treat it as inactive.
 */
export interface ConditionalBranchState {
  inactive: boolean;
}

export type NavigationDepthId =
  | 'single_level'
  | 'multi_level'
  | 'mega_menu'
  | 'sidebar';

export type LandingSectionId =
  | 'announcement'
  | 'header'
  | 'hero'
  | 'introduction'
  | 'services_products'
  | 'benefits'
  | 'process'
  | 'portfolio'
  | 'testimonials'
  | 'statistics'
  | 'faqs'
  | 'cta'
  | 'footer';

export interface LandingSectionItem {
  id: LandingSectionId;
  enabled: boolean;
}

export type CtaActionId =
  | 'call_now'
  | 'whatsapp_enquiry'
  | 'request_quotation'
  | 'book_appointment'
  | 'buy_now'
  | 'sign_up'
  | 'download'
  | 'contact_form'
  | 'other';

export type CtaPlacementId =
  | 'header'
  | 'hero'
  | 'floating_button'
  | 'footer';

export type PostSubmissionBehaviorId =
  | 'confirmation_message'
  | 'redirect_whatsapp'
  | 'email_auto_reply'
  | 'redirect_thank_you'
  | 'booking_calendar_confirm';

export type WireframeStatusId = 'ready' | 'partial' | 'agency_to_create';

export type AnimationIntensityId =
  | 'no_animations'
  | 'minimal'
  | 'subtle'
  | 'moderate'
  | 'advanced';

export type PlatformPreferenceId =
  | 'custom_development'
  | 'wordpress'
  | 'shopify'
  | 'webflow'
  | 'headless_cms'
  | 'recommend';

export type ContentManagerOption = 'client_staff' | 'youbeeforge' | 'shared';

export type DatabaseDataTypeId =
  | 'customer_records'
  | 'orders'
  | 'bookings'
  | 'products'
  | 'documents'
  | 'user_profiles'
  | 'activity_logs'
  | 'other';

export type CloudStorageNeedId =
  | 'minimal'
  | 'moderate'
  | 'high_media'
  | 'unsure';

export type AuthMethodId =
  | 'email_password'
  | 'phone_otp'
  | 'google_signin'
  | 'social_login'
  | 'enterprise_sso'
  | 'mfa';

export type UserRoleId =
  | 'super_admin'
  | 'admin'
  | 'manager'
  | 'staff'
  | 'customer'
  | 'vendor'
  | 'student'
  | 'custom';

export type AdminCapabilityId =
  | 'content_management'
  | 'user_management'
  | 'product_service_management'
  | 'orders_bookings'
  | 'enquiry_management'
  | 'reports_analytics'
  | 'payments_invoices'
  | 'notifications'
  | 'role_permission_management';

export type ReportExportFormatId = 'csv' | 'excel' | 'pdf';

export type ThirdPartyIntegrationId =
  | 'payment_gateway'
  | 'crm_erp'
  | 'email_sms'
  | 'whatsapp_api'
  | 'maps'
  | 'shipping_logistics'
  | 'analytics_marketing'
  | 'other_apis';

export type RealtimeSyncId =
  | 'none'
  | 'multi_device_sync'
  | 'live_status_updates'
  | 'collaborative_realtime';

export type DomainOwnershipOption = 'yes' | 'no' | 'need_assistance';

export type HostingArrangementId =
  | 'existing_hosting'
  | 'cloud_hosting'
  | 'managed_hosting'
  | 'recommend';

export type AccountOwnershipOption = 'client' | 'managed_by_youbeeforge';

export type EnvironmentTierId =
  | 'production_only'
  | 'staging_production'
  | 'dev_staging_prod';

export type DeploymentPipelineId =
  | 'automated_cicd'
  | 'manual_approved'
  | 'recommend';

export type SecurityFeatureId =
  | 'ssl_https'
  | 'mfa'
  | 'role_based_access'
  | 'encryption'
  | 'audit_logs'
  | 'spam_protection'
  | 'rate_limiting';

export type RegulatoryComplianceId =
  | 'dpdp_india'
  | 'pci_dss'
  | 'gdpr'
  | 'sector_specific'
  | 'standard_commercial';

export type BackupFrequencyId =
  | 'daily'
  | 'weekly'
  | 'realtime_pitr'
  | 'recommend';

export type UptimeSlaId = 'standard_99' | 'business_99_5' | 'enterprise_99_9';

export type PerformanceCdnId =
  | 'global_cdn'
  | 'image_optimization'
  | 'page_caching'
  | 'core_web_vitals';

export type SeoSetupId =
  | 'meta_tags'
  | 'sitemap_robots'
  | 'local_seo'
  | 'redirects_301';

export type MonitoringUpdateId =
  | 'uptime_alerts'
  | 'error_tracking'
  | 'security_patching';

export type ConditionalBranchKey =
  | 'c01_existingWebsite'
  | 'c01_fixedDeadline'
  | 'c03_authorizedSignatory'
  | 'c03_ndaDetails'
  | 'c04_brandTradingName'
  | 'c04_corporateEntityExtras'
  | 'c06_formalInvoiceBilling'
  | 'c10_multilingualSetup'
  | 'c11_solutionOther'
  | 'c15_logoUploads'
  | 'c15_logoDesignAssistance'
  | 'c21_darkCalibration'
  | 'c21_lightCalibration'
  | 'c22_customColors'
  | 'c28_primaryCtaOther'
  | 'c29_wireframeUpload'
  | 'c32_legacyMigration'
  | 'c33_authDetails'
  | 'c35_paymentGatewayDetails'
  | 'c36_externalApiDetails'
  | 'c37_ownedDomainDetails'
  | 'c37_newDomainDetails'
  | 'c38_existingHostingDetails';

export interface DiscoveryC01ProjectInfo {
  projectName: string;
  projectType: ProjectTypeOption | '';
  projectTypeOther: string;
  projectStage: ProjectStageOption | '';
  briefDescription: string;
  existingWebsiteStatus: ExistingWebsiteStatusOption | '';
  existingUrl: string;
  currentPlatform: string;
  retainOrImprove: string;
  problemToSolve: string;
  priority: ProjectPriorityOption | '';
  hasFixedDeadline: boolean;
  fixedDeadlineNote: string;
  fixedDeadlineDate: string;
}

export interface DiscoveryC02PrimaryContact {
  fullName: string;
  designation: string;
  businessEmail: string;
  primaryPhoneCode: string;
  primaryPhoneNumber: string;
  alternatePhoneCode: string;
  alternatePhoneNumber: string;
  preferredChannel: PreferredCommsChannel | '';
  contactHours: string;
  timezone: string;
}

export interface DiscoveryC03StakeholdersNda {
  isFinalDecisionMaker: 'yes' | 'no' | '';
  signatoryName: string;
  signatoryDesignation: string;
  signatoryContact: string;
  deliverablesApprover: string;
  otherStakeholders: string;
  ndaRequired: boolean;
  ndaNotes: string;
}

export interface DiscoveryC04OrganizationEntity {
  organizationName: string;
  hasDifferentBrandName: boolean;
  brandTradingName: string;
  organizationType: OrganizationEntityType | '';
  organizationTypeOther: string;
  country: string;
  state: string;
  city: string;
  yearEstablished: string;
  teamSize: string;
  registeredAddress: string;
  companyProfileUrl: string;
}

export interface DiscoveryC05BusinessOperations {
  primaryIndustry: WebsiteCategoryId | '';
  secondarySpecialization: string;
  businessModel: BusinessModelType | '';
  businessModelOther: string;
  coreOfferingsAndRevenue: string;
  branchCount: string;
  serviceAreas: string;
  operatingHours: string;
}

export interface DiscoveryC06BillingTax {
  requiresFormalInvoice: 'yes' | 'no' | '';
  billingEntityName: string;
  billingEmail: string;
  billingAddress: string;
  gstin: string;
  poVendorRequirements: string;
}

export interface DiscoveryC07BusinessOverview {
  organizationOverview: string;
  primaryOfferingsBenefits: string;
  keyDifferentiators: string;
  competitors: CompetitorEntry[];
}

export interface DiscoveryC08ProjectGoals {
  primaryGoal: PrimaryWebsiteGoalType | '';
  primaryGoalOther: string;
  expectedOutcomes: string;
  successMetrics: SuccessMetricId[];
  targetVolumeNotes: string;
}

export interface DiscoveryC09TargetAudience {
  primaryAudience: string;
  secondaryAudience: string;
  customerType: CustomerAudienceType | '';
  geographicReach: GeographicReachType | '';
  targetProfileNotes: string;
  digitalConfidenceNotes: string;
}

export interface DiscoveryC10Localization {
  primaryLanguage: string;
  additionalLanguages: string[];
  otherAdditionalLanguage: string;
  multilingualCmsNeeded: 'yes' | 'no' | 'recommend' | '';
  translationOwner: 'client' | 'agency' | 'shared' | 'external' | '';
  languageSwitcherMode: 'manual' | 'browser_suggested' | 'both' | '';
  localizedRegionalNeeds: LocalizationFeatureId[];
  localizationNotes: string;
}

// Pass 2 Component Data Structs (11–25)
export interface DiscoveryC11SolutionCategory {
  solutionCategory: SolutionCategoryId | '';
  solutionCategoryOther: string;
  siteScope: SiteScopeOption;
  siteScopeNotes: string;
}

export interface DiscoveryC12FunctionalModules {
  selectedModules: string[];
}

export interface DiscoveryC13FeaturePriorities {
  prioritiesByModule: Record<string, ModulePrioritySpec>;
}

export interface DiscoveryC14CustomScope {
  customCapabilities: string;
  explicitExclusions: string;
  expectedVolume: string;
  futureRoadmap: string;
}

export interface DiscoveryC15BrandLogo {
  hasOfficialLogo: 'yes' | 'no' | '';
  logoLightDataUrl: string | null;
  logoLightFileName: string;
  logoDarkDataUrl: string | null;
  logoDarkFileName: string;
  logoDesignAssistanceFlagged: boolean;
  logoDesignNotes: string;
  brandGuidelinesFileName: string;
  brandGuidelinesUrl: string;
  tagline: string;
  existingBrandColors: string;
  existingBrandFonts: string;
}

export interface DiscoveryC16CopyReadiness {
  copyStatus: CopyReadinessStatus | '';
  contentOwnerApprover: string;
  sectionReadiness: Record<CopySectionKey, boolean>;
  copyNotes: string;
}

export interface DiscoveryC17MediaAssets {
  readinessByAsset: Record<MediaAssetKey, MediaAssetReadiness>;
  mediaNotes: string;
}

export interface DiscoveryC18DigitalPresence {
  instagram: string;
  facebook: string;
  linkedin: string;
  youtube: string;
  xTwitter: string;
  whatsappBusiness: string;
  googleBusinessProfile: string;
  sharedDriveLinks: SharedDriveEntry[];
}

export interface DiscoveryC19RightsAssistance {
  needsAssetCreationAssistance: 'yes' | 'no' | '';
  assistanceDetails: string;
  rightsConfirmed: boolean;
}

export interface DiscoveryC20DesignDirection {
  preferredDirection: DesignDirectionId | '';
  references: DesignReferenceRow[];
  whatToAvoid: string;
}

export interface DiscoveryC21ThemeCalibration {
  themeMode: DiscoveryThemeModeId | '';
  darkSubMode: DarkSubModeId;
  lightSubMode: LightSubModeId;
}

export interface DiscoveryC22ColorPalette {
  darkPaletteId: ColorPaletteId;
  lightPaletteId: ColorPaletteId;
  useCustomColors: boolean;
  customPrimary: string;
  customSecondary: string;
  customAccent: string;
  customDarkColors: CustomColorSet;
  customLightColors: CustomColorSet;
  usedAgencyRecommendation: boolean;
}

export interface DiscoveryC23Typography {
  typographyPreset: TypographyPresetId | '';
  mappedFontStyleId: FontStyleId;
  customHeadingFont: string;
  customBodyFont: string;
}

export interface DiscoveryC24SurfaceGeometry {
  visualStyle: VisualStyleId | '';
  cornerGeometry: DiscoveryCornerGeometryId | '';
  mappedCornerStyleId: CornerStyleId;
  layoutDensity: LayoutDensityId;
}

export interface DiscoveryC25ResponsiveAccessibility {
  allDevicesSupported: boolean;
  priorityDevice: PriorityDeviceId | '';
  accessibilityFeatures: AccessibilityFeatureId[];
  accessibilityNotes: string;
}

// Pass 3 Component Data Structs (26–42)
export interface DiscoveryC26Sitemap {
  selectedPages: string[];
  customPages: string[];
  hasAutoInitialized: boolean;
  navigationDepth: NavigationDepthId | '';
  needsCampaignLandingPages: boolean;
  sitemapApprover: string;
}

export interface DiscoveryC27LandingSequence {
  sections: LandingSectionItem[];
  specialSectionNotes: string;
}

export interface DiscoveryC28ConversionCtas {
  primaryCta: CtaActionId | '';
  primaryCtaOther: string;
  secondaryCta: CtaActionId | '';
  placements: CtaPlacementId[];
  postSubmissionBehavior: PostSubmissionBehaviorId | '';
  postSubmissionNotes: string;
}

export interface DiscoveryC29WireframeFlows {
  wireframeStatus: WireframeStatusId | '';
  wireframeFileName: string;
  wireframeReferenceUrl: string;
  primaryCustomerJourney: string;
  roleSpecificJourneys: string;
}

export interface DiscoveryC30MotionInteractions {
  animationIntensity: AnimationIntensityId | '';
  selectedAnimations: AnimationEffectId[];
  motionReferenceUrl: string;
  respectReducedMotion: boolean;
}

export interface DiscoveryC31PlatformCms {
  platformPreference: PlatformPreferenceId | '';
  techStackConstraints: string;
  cmsRequired: 'yes' | 'no' | '';
  contentManager: ContentManagerOption | '';
}

export interface DiscoveryC32DatabaseStorage {
  dataTypes: DatabaseDataTypeId[];
  otherDataTypeNote: string;
  cloudStorageNeed: CloudStorageNeedId | '';
  expectedVolumeGrowth: string;
  hasLegacyMigration: boolean;
  legacyMigrationNotes: string;
}

export interface DiscoveryC33AuthRoles {
  loginRequired: 'yes' | 'no' | '';
  authMethods: AuthMethodId[];
  userRoles: UserRoleId[];
  customRoleNames: string;
  rolePermissionsNotes: string;
  needsIndividualDashboards: boolean;
}

export interface DiscoveryC34AdminDashboard {
  adminCapabilities: AdminCapabilityId[];
  needsApprovalWorkflows: boolean;
  approvalWorkflowNotes: string;
  reportExportFormats: ReportExportFormatId[];
  needsAuditLogs: boolean;
}

export interface DiscoveryC35Integrations {
  selectedIntegrations: ThirdPartyIntegrationId[];
  providerByIntegration: Partial<Record<ThirdPartyIntegrationId, string>>;
  paymentCurrencies: string;
  paymentRecurringNeeded: boolean;
  paymentRefundWorkflowNeeded: boolean;
  integrationNotes: string;
}

export interface DiscoveryC36ApisWebhooks {
  externalApiRequired: 'yes' | 'no' | '';
  externalApiProviderDocs: string;
  webhookEvents: string;
  realtimeSyncNeed: RealtimeSyncId | '';
  liveChatOrNotificationsNotes: string;
}

export interface DiscoveryC37DomainDns {
  ownsDomain: DomainOwnershipOption | '';
  existingDomainUrl: string;
  registrarName: string;
  dnsAccessOwner: string;
  preferredNewDomain: string;
  needsDnsTransferHelp: boolean;
  existingEmailProtectionNote: string;
}

export interface DiscoveryC38HostingEmail {
  hostingArrangement: HostingArrangementId | '';
  existingHostingProvider: string;
  existingHostingAccessStatus: string;
  existingBusinessEmailProvider: string;
  newMailboxNeeds: string;
}

export interface DiscoveryC39EnvironmentsOwnership {
  accountOwnership: AccountOwnershipOption | '';
  environmentTier: EnvironmentTierId | '';
  deploymentPipeline: DeploymentPipelineId | '';
  repositoryNotes: string;
}

export interface DiscoveryC40SecurityCompliance {
  securityFeatures: SecurityFeatureId[];
  needsPrivacyCookieConsent: boolean;
  dataRetentionPolicyNotes: string;
  regulatoryCompliance: RegulatoryComplianceId[];
  dataResidencyPreference: string;
}

export interface DiscoveryC41BackupsPerformance {
  backupFrequency: BackupFrequencyId | '';
  backupRetentionNotes: string;
  disasterRecoveryNotes: string;
  expectedTrafficPeak: string;
  uptimeSlaTarget: UptimeSlaId | '';
  performanceCdnFeatures: PerformanceCdnId[];
}

export interface DiscoveryC42SeoMonitoring {
  seoSetupFeatures: SeoSetupId[];
  needsGoogleAnalyticsGsc: boolean;
  conversionEventsToTrack: string;
  monitoringUpdateFeatures: MonitoringUpdateId[];
}

// ============================================================================
// PASS 4 TYPES — STEP 10 (COMPONENTS 43–50)
// ============================================================================

export type DiscoveryBudgetBandId =
  | 'below_10k'
  | '10k_25k'
  | '25k_50k'
  | '50k_1l'
  | '1l_2_5l'
  | '2_5l_5l'
  | 'above_5l'
  | 'need_quotation'
  | 'prefer_discuss';

export type BudgetFlexibilityId =
  | 'strict_cap'
  | 'slightly_flexible'
  | 'value_driven'
  | 'phased_allocation';

export type DeliveryUrgencyId =
  | 'standard'
  | 'priority'
  | 'time_critical'
  | 'flexible';

export type DeliveryApproachId =
  | 'single_launch'
  | 'phased_delivery'
  | 'mvp_first'
  | 'recommend_plan';

export type MaintenancePreferenceId =
  | 'no_maintenance'
  | 'monthly'
  | 'quarterly'
  | 'annual'
  | 'on_demand';

export type SupportCoverageId =
  | 'content_updates'
  | 'technical_support'
  | 'security_backups'
  | 'performance'
  | 'feature_enhancements'
  | 'hosting_management';

export type ConsultationMethodId =
  | 'phone'
  | 'whatsapp'
  | 'google_meet'
  | 'in_person';

export type PreliminaryPreviewTabId =
  | 'project_spec'
  | 'technical_blueprint'
  | 'scope_deliverables'
  | 'timeline_estimate';

export type LegalConsentKey =
  | 'accuracyConfirmed'
  | 'authorityConfirmed'
  | 'termsEulaAccepted'
  | 'dataProcessingConsent'
  | 'marketingOptIn';

export interface LegalConsentLogEntry {
  key: LegalConsentKey;
  mandatory: boolean;
  accepted: boolean;
  wording: string;
  acceptedAt: string | null;
}

export interface DiscoveryC43BudgetAllocation {
  estimatedBudgetBand: DiscoveryBudgetBandId | '';
  budgetFlexibility: BudgetFlexibilityId | '';
  includesDomainHostingMaintenance: boolean;
  inclusionsNotes: string;
  paymentProcurementNotes: string;
}

export interface DiscoveryC44TimelineDelivery {
  deliveryUrgency: DeliveryUrgencyId | '';
  preferredStartDate: string;
  preferredGoLiveDate: string;
  fixedBusinessDeadlines: string;
  deliveryApproach: DeliveryApproachId | '';
}

export interface DiscoveryC45MaintenanceHandover {
  maintenancePreference: MaintenancePreferenceId | '';
  supportCoverage: SupportCoverageId[];
  needsStaffTraining: boolean;
  trainingNotes: string;
  handoverAndIpExpectations: string;
}

export interface DiscoveryC46ConsultationNotes {
  preferredMethod: ConsultationMethodId | '';
  preferredDateTimeWindow: string;
  additionalComments: string;
}

export interface DiscoveryC47FinalReview {
  executiveSummaryOverride: string;
  reviewAcknowledged: boolean;
}

export interface DiscoveryC48DocumentPreviews {
  lastViewedTab: PreliminaryPreviewTabId;
  viewedTabs: PreliminaryPreviewTabId[];
}

export interface DiscoveryC49LegalConsents {
  accuracyConfirmed: boolean;
  authorityConfirmed: boolean;
  termsEulaAccepted: boolean;
  dataProcessingConsent: boolean;
  marketingOptIn: boolean;
  consentLogs: Record<LegalConsentKey, LegalConsentLogEntry>;
}

export interface DiscoveryC50SubmissionMeta {
  generatedEnquiryId: string;
  submittedAtIso: string;
  submissionConfirmed: boolean;
}

export interface StructuredDiscoveryCloudPayload {
  schemaVersion: 'ybf-discovery-v4';
  identity: {
    project: DiscoveryC01ProjectInfo;
    stakeholdersNda: DiscoveryC03StakeholdersNda;
  };
  contacts: {
    primaryContact: DiscoveryC02PrimaryContact;
    consultation: DiscoveryC46ConsultationNotes;
  };
  organization: {
    entity: DiscoveryC04OrganizationEntity;
    operations: DiscoveryC05BusinessOperations;
    billingTax: DiscoveryC06BillingTax;
  };
  strategy: {
    overview: DiscoveryC07BusinessOverview;
    goals: DiscoveryC08ProjectGoals;
    audience: DiscoveryC09TargetAudience;
    localization: DiscoveryC10Localization;
  };
  scope: {
    solutionCategory: DiscoveryC11SolutionCategory;
    functionalModules: DiscoveryC12FunctionalModules;
    featurePriorities: DiscoveryC13FeaturePriorities;
    customScope: DiscoveryC14CustomScope;
  };
  assets: {
    brandLogo: DiscoveryC15BrandLogo;
    copyReadiness: DiscoveryC16CopyReadiness;
    mediaAssets: DiscoveryC17MediaAssets;
    digitalPresence: DiscoveryC18DigitalPresence;
    rightsAssistance: DiscoveryC19RightsAssistance;
  };
  design: {
    direction: DiscoveryC20DesignDirection;
    themeCalibration: DiscoveryC21ThemeCalibration;
    colorPalette: DiscoveryC22ColorPalette;
    typography: DiscoveryC23Typography;
    surfaceGeometry: DiscoveryC24SurfaceGeometry;
    responsiveAccessibility: DiscoveryC25ResponsiveAccessibility;
  };
  architecture: {
    sitemap: DiscoveryC26Sitemap;
    landingSequence: DiscoveryC27LandingSequence;
    conversionCtas: DiscoveryC28ConversionCtas;
    wireframeFlows: DiscoveryC29WireframeFlows;
    motionInteractions: DiscoveryC30MotionInteractions;
    platformCms: DiscoveryC31PlatformCms;
    databaseStorage: DiscoveryC32DatabaseStorage;
    authRoles: DiscoveryC33AuthRoles;
    adminDashboard: DiscoveryC34AdminDashboard;
    integrations: DiscoveryC35Integrations;
    apisWebhooks: DiscoveryC36ApisWebhooks;
  };
  infrastructure: {
    domainDns: DiscoveryC37DomainDns;
    hostingEmail: DiscoveryC38HostingEmail;
    environmentsOwnership: DiscoveryC39EnvironmentsOwnership;
    securityCompliance: DiscoveryC40SecurityCompliance;
    backupsPerformance: DiscoveryC41BackupsPerformance;
    seoMonitoring: DiscoveryC42SeoMonitoring;
  };
  commercial: {
    budgetAllocation: DiscoveryC43BudgetAllocation;
    timelineDelivery: DiscoveryC44TimelineDelivery;
    maintenanceHandover: DiscoveryC45MaintenanceHandover;
  };
  approvals: {
    finalReview: DiscoveryC47FinalReview;
    documentPreviews: DiscoveryC48DocumentPreviews;
    submission: DiscoveryC50SubmissionMeta;
  };
  skippedComponents: Record<number, { skipped: true; skippedAt: string }>;
  consentLogs: LegalConsentLogEntry[];
}

export interface DiscoveryIntakeData {
  activeComponent: number;
  skippedComponents: Record<number, { skipped: true; skippedAt: string }>;
  visitedComponents: number[];
  inactiveBranches: Record<ConditionalBranchKey, ConditionalBranchState>;
  lastAutosavedAt: string;
  c01: DiscoveryC01ProjectInfo;
  c02: DiscoveryC02PrimaryContact;
  c03: DiscoveryC03StakeholdersNda;
  c04: DiscoveryC04OrganizationEntity;
  c05: DiscoveryC05BusinessOperations;
  c06: DiscoveryC06BillingTax;
  c07: DiscoveryC07BusinessOverview;
  c08: DiscoveryC08ProjectGoals;
  c09: DiscoveryC09TargetAudience;
  c10: DiscoveryC10Localization;
  c11: DiscoveryC11SolutionCategory;
  c12: DiscoveryC12FunctionalModules;
  c13: DiscoveryC13FeaturePriorities;
  c14: DiscoveryC14CustomScope;
  c15: DiscoveryC15BrandLogo;
  c16: DiscoveryC16CopyReadiness;
  c17: DiscoveryC17MediaAssets;
  c18: DiscoveryC18DigitalPresence;
  c19: DiscoveryC19RightsAssistance;
  c20: DiscoveryC20DesignDirection;
  c21: DiscoveryC21ThemeCalibration;
  c22: DiscoveryC22ColorPalette;
  c23: DiscoveryC23Typography;
  c24: DiscoveryC24SurfaceGeometry;
  c25: DiscoveryC25ResponsiveAccessibility;
  c26: DiscoveryC26Sitemap;
  c27: DiscoveryC27LandingSequence;
  c28: DiscoveryC28ConversionCtas;
  c29: DiscoveryC29WireframeFlows;
  c30: DiscoveryC30MotionInteractions;
  c31: DiscoveryC31PlatformCms;
  c32: DiscoveryC32DatabaseStorage;
  c33: DiscoveryC33AuthRoles;
  c34: DiscoveryC34AdminDashboard;
  c35: DiscoveryC35Integrations;
  c36: DiscoveryC36ApisWebhooks;
  c37: DiscoveryC37DomainDns;
  c38: DiscoveryC38HostingEmail;
  c39: DiscoveryC39EnvironmentsOwnership;
  c40: DiscoveryC40SecurityCompliance;
  c41: DiscoveryC41BackupsPerformance;
  c42: DiscoveryC42SeoMonitoring;
  c43: DiscoveryC43BudgetAllocation;
  c44: DiscoveryC44TimelineDelivery;
  c45: DiscoveryC45MaintenanceHandover;
  c46: DiscoveryC46ConsultationNotes;
  c47: DiscoveryC47FinalReview;
  c48: DiscoveryC48DocumentPreviews;
  c49: DiscoveryC49LegalConsents;
  c50: DiscoveryC50SubmissionMeta;
}

export interface DiscoveryStepMeta {
  step: DiscoveryStepNumber;
  title: string;
  shortLabel: string;
  summary: string;
  componentRange: [number, number];
}

export type GlossaryTermKey =
  | 'CMS'
  | 'DNS'
  | 'Hosting'
  | 'Domain'
  | 'API'
  | 'Webhook'
  | 'Authentication'
  | 'Authorization'
  | 'Role-based access'
  | 'Database'
  | 'Cloud storage'
  | 'Staging environment'
  | 'CI/CD'
  | 'MFA'
  | 'SEO'
  | 'Analytics'
  | 'SLA'
  | 'MVP'
  | 'SOW'
  | 'EULA';

export interface DiscoveryComponentSpec {
  id: number;
  step: DiscoveryStepNumber;
  indexInStep: number;
  totalInStep: number;
  title: string;
  subtitle: string;
  mandatory: boolean;
  implementedInPass: 1 | 2 | 3 | 4;
  glossaryTerms?: GlossaryTermKey[];
}
