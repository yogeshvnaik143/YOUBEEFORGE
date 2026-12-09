import type {
  AccountOwnershipOption,
  AdminCapabilityId,
  AnimationIntensityId,
  AuthMethodId,
  BackupFrequencyId,
  CloudStorageNeedId,
  ContentManagerOption,
  CtaActionId,
  CtaPlacementId,
  DatabaseDataTypeId,
  DeploymentPipelineId,
  DomainOwnershipOption,
  EnvironmentTierId,
  HostingArrangementId,
  LandingSectionId,
  MonitoringUpdateId,
  NavigationDepthId,
  PerformanceCdnId,
  PlatformPreferenceId,
  PostSubmissionBehaviorId,
  RealtimeSyncId,
  RegulatoryComplianceId,
  ReportExportFormatId,
  SecurityFeatureId,
  SeoSetupId,
  SolutionCategoryId,
  ThirdPartyIntegrationId,
  UptimeSlaId,
  UserRoleId,
  WireframeStatusId,
} from '../types/discovery';
import type { HomeSectionBlockId, WebsitePageId } from '../types/portal';

export interface SimpleChoice<T extends string> {
  id: T;
  label: string;
  description?: string;
}

export interface SitemapPageOption {
  id: string;
  label: string;
  description: string;
  conditionalGroup?: 'ecommerce' | 'portal' | 'booking';
  legacyPageId?: WebsitePageId;
}

export const SITEMAP_CORE_PAGES: SitemapPageOption[] = [
  { id: 'home', label: 'Home', description: 'Primary landing page and brand overview', legacyPageId: 'home' },
  { id: 'about', label: 'About Us', description: 'Organization background, mission, and leadership', legacyPageId: 'about' },
  { id: 'services', label: 'Services', description: 'Structured offering tiers and capability details', legacyPageId: 'services_products' },
  { id: 'products', label: 'Products / Catalog', description: 'Filterable product showcase or rate cards', legacyPageId: 'services_products' },
  { id: 'pricing', label: 'Pricing & Packages', description: 'Transparent plans, tariffs, or package matrix', legacyPageId: 'pricing_packages' },
  { id: 'portfolio_gallery', label: 'Portfolio / Gallery', description: 'Visual showcase, case studies, or photo gallery', legacyPageId: 'gallery' },
  { id: 'blog_news', label: 'Blog / News', description: 'Articles, announcements, and SEO editorial posts', legacyPageId: 'blog_updates' },
  { id: 'contact', label: 'Contact & Location', description: 'Enquiry form, phone/WhatsApp desk, and map', legacyPageId: 'contact_map' },
  { id: 'faq', label: 'FAQ', description: 'Common questions, policies, and quick answers', legacyPageId: 'faq' },
  { id: 'testimonials', label: 'Testimonials / Reviews', description: 'Verified client stories and trust proof', legacyPageId: 'reviews' },
  { id: 'privacy_policy', label: 'Privacy Policy', description: 'Data collection, cookies, and privacy notice', legacyPageId: 'privacy_terms' },
  { id: 'terms', label: 'Terms & Conditions', description: 'Service terms, refunds, and usage agreement', legacyPageId: 'privacy_terms' },
];

export const SITEMAP_CONDITIONAL_PAGES: SitemapPageOption[] = [
  { id: 'cart', label: 'Shopping Cart', description: 'Selected items, quantities, and promo codes', conditionalGroup: 'ecommerce' },
  { id: 'checkout', label: 'Checkout & Payment', description: 'Address, shipping, GST, and UPI/card checkout', conditionalGroup: 'ecommerce' },
  { id: 'order_tracking', label: 'Order Tracking', description: 'Live delivery status and invoice download', conditionalGroup: 'ecommerce' },
  { id: 'booking_desk', label: 'Booking / Reservation Page', description: 'Slot picker, tariff calculator, and confirmation', conditionalGroup: 'booking' },
  { id: 'account', label: 'Customer Account / Login', description: 'Sign-in, saved profiles, and password recovery', conditionalGroup: 'portal' },
  { id: 'dashboard', label: 'User / Client Dashboard', description: 'Private workspace, requests, and documents', conditionalGroup: 'portal' },
];

export function getAutoRecommendedSitemapPages(
  solutionCategory: SolutionCategoryId | '',
  selectedModules: string[]
): string[] {
  const pages = new Set<string>([
    'home',
    'about',
    'contact',
    'faq',
    'privacy_policy',
    'terms',
  ]);

  const hasModule = (prefix: string) =>
    selectedModules.some((m) => m.startsWith(prefix));

  if (
    solutionCategory === 'ecommerce_store' ||
    hasModule('ecom_')
  ) {
    pages.add('products');
    pages.add('cart');
    pages.add('checkout');
    pages.add('account');
    pages.add('order_tracking');
  } else if (
    solutionCategory === 'booking_appointment' ||
    solutionCategory === 'restaurant_hospitality' ||
    hasModule('book_')
  ) {
    pages.add('services');
    pages.add('pricing');
    pages.add('portfolio_gallery');
    pages.add('testimonials');
    pages.add('booking_desk');
  } else if (
    solutionCategory === 'customer_vendor_portal' ||
    solutionCategory === 'saas_subscription' ||
    solutionCategory === 'custom_web_app' ||
    solutionCategory === 'education_lms' ||
    hasModule('portal_') ||
    hasModule('edu_')
  ) {
    pages.add('services');
    pages.add('pricing');
    pages.add('account');
    pages.add('dashboard');
  } else if (
    solutionCategory === 'portfolio_personal' ||
    solutionCategory === 'real_estate'
  ) {
    pages.add('services');
    pages.add('portfolio_gallery');
    pages.add('testimonials');
  } else if (
    solutionCategory === 'news_publishing' ||
    solutionCategory === 'ngo_community'
  ) {
    pages.add('blog_news');
    pages.add('portfolio_gallery');
  } else {
    pages.add('services');
    pages.add('pricing');
    pages.add('testimonials');
  }

  return Array.from(pages);
}

export const NAVIGATION_DEPTH_OPTIONS: SimpleChoice<NavigationDepthId>[] = [
  { id: 'single_level', label: 'Single-Level Top Bar', description: 'Clean flat navigation (4–6 primary items)' },
  { id: 'multi_level', label: 'Multi-Level Dropdown', description: 'Grouped dropdown menus for services or categories' },
  { id: 'mega_menu', label: 'Mega Menu', description: 'Wide multi-column catalog navigation for large sites' },
  { id: 'sidebar', label: 'Sidebar / App Rail', description: 'Persistent left navigation suited for portals and dashboards' },
];

export interface LandingSectionMeta {
  id: LandingSectionId;
  label: string;
  description: string;
  mappedBlockId?: HomeSectionBlockId;
}

export const LANDING_SECTION_OPTIONS: LandingSectionMeta[] = [
  { id: 'announcement', label: 'Announcement Bar', description: 'Compact top bar for notices, timings, or direct helpline', mappedBlockId: 'announcement_bar' },
  { id: 'header', label: 'Header & Navigation', description: 'Brand logo, top navigation links, and primary CTA button', mappedBlockId: 'header_nav' },
  { id: 'hero', label: 'Hero Section', description: 'Primary headline, value proposition, hero visual, and main action', mappedBlockId: 'hero_banner' },
  { id: 'introduction', label: 'Brand Introduction', description: 'Concise positioning overview introducing who you are', mappedBlockId: 'about_story_split' },
  { id: 'services_products', label: 'Services / Products Grid', description: 'Structured cards for your core offerings or catalog', mappedBlockId: 'services_products_grid' },
  { id: 'benefits', label: 'Key Benefits & Why Us', description: 'Clear differentiators, guarantees, and trust highlights' },
  { id: 'process', label: 'How It Works / 3-Step Process', description: 'Simple step-by-step customer journey from enquiry to delivery' },
  { id: 'portfolio', label: 'Portfolio / Visual Gallery', description: 'Completed work, facilities, rooms, fleet, or product photos', mappedBlockId: 'photo_gallery_grid' },
  { id: 'testimonials', label: 'Testimonials & Reviews', description: 'Verified client feedback, ratings, and case outcomes', mappedBlockId: 'reviews_carousel' },
  { id: 'statistics', label: 'Key Statistics / Proof Strip', description: 'Operational numbers (years active, clients served, SLA)', mappedBlockId: 'trust_numbers' },
  { id: 'faqs', label: 'Frequently Asked Questions', description: 'Expandable answers reducing friction before enquiry', mappedBlockId: 'faq_accordion' },
  { id: 'cta', label: 'Direct Conversion / Enquiry Block', description: 'Focused call-to-action with contact form, map, or WhatsApp desk', mappedBlockId: 'contact_map_form' },
  { id: 'footer', label: 'Footer & Legal Links', description: 'Quick links, address, operating hours, and compliance links', mappedBlockId: 'footer_section' },
];

export const CTA_ACTION_OPTIONS: SimpleChoice<CtaActionId>[] = [
  { id: 'call_now', label: 'Call Now', description: 'Direct click-to-call phone dialer' },
  { id: 'whatsapp_enquiry', label: 'WhatsApp Enquiry', description: 'Pre-filled WhatsApp chat message with context' },
  { id: 'request_quotation', label: 'Request Quotation', description: 'Structured quote or estimate intake form' },
  { id: 'book_appointment', label: 'Book Appointment / Slot', description: 'Date/time booking or reservation flow' },
  { id: 'buy_now', label: 'Buy Now / Checkout', description: 'Direct purchase or online token payment' },
  { id: 'sign_up', label: 'Sign Up / Create Account', description: 'User registration or free trial onboarding' },
  { id: 'download', label: 'Download Brochure / Catalog', description: 'PDF rate card, menu, or profile download' },
  { id: 'contact_form', label: 'Contact / Callback Form', description: 'Standard enquiry form routed to email or CRM' },
  { id: 'other', label: 'Other Custom Action', description: 'Specify your custom primary action' },
];

export const CTA_PLACEMENT_OPTIONS: SimpleChoice<CtaPlacementId>[] = [
  { id: 'header', label: 'Top Header Button', description: 'Always visible in primary navigation bar' },
  { id: 'hero', label: 'Hero Primary Action', description: 'Above-the-fold conversion anchor' },
  { id: 'floating_button', label: 'Subtle Floating WhatsApp / Call', description: 'Single understated corner utility trigger' },
  { id: 'footer', label: 'Footer Conversion Strip', description: 'Bottom-of-page closing action' },
];

export const POST_SUBMISSION_OPTIONS: SimpleChoice<PostSubmissionBehaviorId>[] = [
  { id: 'confirmation_message', label: 'Inline Confirmation Message', description: 'Clear confirmation notice with response SLA' },
  { id: 'redirect_whatsapp', label: 'Open Pre-Filled WhatsApp Chat', description: 'Immediately hand off summary to WhatsApp' },
  { id: 'email_auto_reply', label: 'Automated Email Confirmation', description: 'Send receipt email to customer and internal alert' },
  { id: 'redirect_thank_you', label: 'Dedicated Thank-You Page', description: 'Route to confirmation URL for conversion tracking' },
  { id: 'booking_calendar_confirm', label: 'Instant Reference ID & Summary', description: 'Display tracking reference number right away' },
];

export const WIREFRAME_STATUS_OPTIONS: SimpleChoice<WireframeStatusId>[] = [
  { id: 'ready', label: 'Wireframes Ready — Upload / Share', description: 'We already have sketches, Figma links, or PDF wireframes' },
  { id: 'partial', label: 'Partial Rough Notes / Sketches', description: 'We have rough structure ideas and need refinement' },
  { id: 'agency_to_create', label: 'Agency to Create Wireframes', description: 'YouBeeForge designs the complete UX wireframe from this brief' },
];

export const ANIMATION_INTENSITY_OPTIONS: SimpleChoice<AnimationIntensityId>[] = [
  { id: 'no_animations', label: 'No Animations', description: 'Instant static paint — zero decorative motion' },
  { id: 'minimal', label: 'Minimal', description: 'Clean hover states and subtle focus transitions only' },
  { id: 'subtle', label: 'Subtle (Recommended)', description: 'Refined entrance reveals and smooth tactile micro-feedback' },
  { id: 'moderate', label: 'Moderate', description: 'Layered transitions, kinetic counters, and interactive cards' },
  { id: 'advanced', label: 'Advanced Choreography', description: 'Rich 3D depth, scroll-linked storytelling, and spotlight effects' },
];

// STEP 08 OPTIONS
export const PLATFORM_PREFERENCE_OPTIONS: SimpleChoice<PlatformPreferenceId>[] = [
  { id: 'custom_development', label: 'Custom Web Engineering', description: 'Bespoke React/Next.js/Node.js architecture built for speed' },
  { id: 'wordpress', label: 'WordPress', description: 'Familiar editorial publishing and plugin ecosystem' },
  { id: 'shopify', label: 'Shopify', description: 'Hosted commerce platform for retail catalogs' },
  { id: 'webflow', label: 'Webflow', description: 'Visual marketing site builder with hosted CMS' },
  { id: 'headless_cms', label: 'Headless CMS + Modern Frontend', description: 'Fast custom frontend backed by structured content API' },
  { id: 'recommend', label: 'No Preference — Recommend Best Fit', description: 'Let YouBeeForge propose the most reliable stack for your scope' },
];

export const CONTENT_MANAGER_OPTIONS: SimpleChoice<ContentManagerOption>[] = [
  { id: 'client_staff', label: 'Client Staff / Internal Team', description: 'Your team updates text, photos, or listings directly' },
  { id: 'youbeeforge', label: 'Managed by YouBeeForge', description: 'You send updates and our team publishes them under AMC/retainer' },
  { id: 'shared', label: 'Shared Responsibility', description: 'Your team handles routine edits; YouBeeForge handles structural changes' },
];

export const DATABASE_DATA_TYPE_OPTIONS: SimpleChoice<DatabaseDataTypeId>[] = [
  { id: 'customer_records', label: 'Customer / Lead Records', description: 'Enquiries, CRM contacts, and follow-up history' },
  { id: 'orders', label: 'Orders & Invoices', description: 'Purchases, billing history, and payment receipts' },
  { id: 'bookings', label: 'Bookings & Reservations', description: 'Appointments, room stays, cabs, or table slots' },
  { id: 'products', label: 'Products / Catalog Items', description: 'SKUs, pricing tiers, tariffs, and availability' },
  { id: 'documents', label: 'Uploaded Documents & PDFs', description: 'KYC files, brochures, certificates, or contracts' },
  { id: 'user_profiles', label: 'User Profiles & Accounts', description: 'Registered members, staff, or vendor profiles' },
  { id: 'activity_logs', label: 'Audit & Activity Logs', description: 'Status history, approvals, and administrative actions' },
  { id: 'other', label: 'Other Structured Records', description: 'Custom operational tables or registries' },
];

export const CLOUD_STORAGE_NEEDS_OPTIONS: SimpleChoice<CloudStorageNeedId>[] = [
  { id: 'minimal', label: 'Minimal (< 5 GB)', description: 'Standard website photos, logos, and light PDFs' },
  { id: 'moderate', label: 'Moderate (5–50 GB)', description: 'Product galleries, client uploads, and brochures' },
  { id: 'high_media', label: 'High Media / Video (50+ GB)', description: 'High-res photography, video reels, or large document vaults' },
  { id: 'unsure', label: 'Unsure — Estimate Based on Scope', description: 'Let YouBeeForge size cloud storage cleanly' },
];

export const AUTH_METHOD_OPTIONS: SimpleChoice<AuthMethodId>[] = [
  { id: 'email_password', label: 'Email & Password' },
  { id: 'phone_otp', label: 'Mobile Phone OTP' },
  { id: 'google_signin', label: 'Google Sign-In' },
  { id: 'social_login', label: 'Other Social Login' },
  { id: 'enterprise_sso', label: 'Enterprise SSO (SAML / OIDC)' },
  { id: 'mfa', label: 'Multi-Factor Auth (MFA / 2FA)' },
];

export const USER_ROLE_OPTIONS: SimpleChoice<UserRoleId>[] = [
  { id: 'super_admin', label: 'Super Admin' },
  { id: 'admin', label: 'Admin' },
  { id: 'manager', label: 'Manager' },
  { id: 'staff', label: 'Staff / Operator' },
  { id: 'customer', label: 'Customer / Client' },
  { id: 'vendor', label: 'Vendor / Partner' },
  { id: 'student', label: 'Student / Member' },
  { id: 'custom', label: 'Custom Role' },
];

export const ADMIN_CAPABILITY_OPTIONS: SimpleChoice<AdminCapabilityId>[] = [
  { id: 'content_management', label: 'Content Management', description: 'Update pages, banners, announcements, and blogs' },
  { id: 'user_management', label: 'User Management', description: 'Approve, suspend, or manage registered users' },
  { id: 'product_service_management', label: 'Product / Service Management', description: 'Add or edit offerings, packages, and tariffs' },
  { id: 'orders_bookings', label: 'Orders & Bookings Desk', description: 'Confirm, reschedule, or fulfill bookings and orders' },
  { id: 'enquiry_management', label: 'Enquiry & Lead Management', description: 'Track incoming leads, status pipelines, and notes' },
  { id: 'reports_analytics', label: 'Reports & Analytics', description: 'View revenue, conversions, and operational KPIs' },
  { id: 'payments_invoices', label: 'Payments & Invoices', description: 'Monitor transactions, receipts, and GST invoices' },
  { id: 'notifications', label: 'Notifications & Alerts', description: 'Configure email, SMS, or WhatsApp status alerts' },
  { id: 'role_permission_management', label: 'Role & Permission Control', description: 'Assign granular access levels across staff' },
];

export const REPORT_EXPORT_FORMATS: SimpleChoice<ReportExportFormatId>[] = [
  { id: 'csv', label: 'CSV' },
  { id: 'excel', label: 'Excel (.xlsx)' },
  { id: 'pdf', label: 'PDF Statements' },
];

export const THIRD_PARTY_INTEGRATION_OPTIONS: SimpleChoice<ThirdPartyIntegrationId>[] = [
  { id: 'payment_gateway', label: 'Payment Gateways', description: 'Razorpay, Cashfree, PhonePe PG, Stripe, PayU' },
  { id: 'crm_erp', label: 'CRM / ERP / Accounting', description: 'Zoho, HubSpot, Salesforce, Tally, Google Sheets' },
  { id: 'email_sms', label: 'Transactional Email & SMS', description: 'Resend, SendGrid, MSG91, Twilio, AWS SES' },
  { id: 'whatsapp_api', label: 'WhatsApp Business API', description: 'Automated templates via Interakt, WATI, AiSensy, Meta' },
  { id: 'maps', label: 'Maps & Location Services', description: 'Google Maps embeds, distance matrix, branch locator' },
  { id: 'shipping_logistics', label: 'Shipping & Logistics', description: 'Shiprocket, Delhivery, Blue Dart AWB tracking' },
  { id: 'analytics_marketing', label: 'Analytics & Marketing Pixels', description: 'GA4, Meta Pixel, Google Ads, Search Console' },
  { id: 'other_apis', label: 'Other External APIs', description: 'Government portals, inventory feeds, or custom tools' },
];

export const REALTIME_SYNC_OPTIONS: SimpleChoice<RealtimeSyncId>[] = [
  { id: 'none', label: 'Standard Request/Refresh', description: 'Normal page loads without live socket push' },
  { id: 'multi_device_sync', label: 'Multi-Device Cloud Sync', description: 'Records stay synced across office PCs and mobile devices' },
  { id: 'live_status_updates', label: 'Live Order / Booking Updates', description: 'Instant status updates without manual reload' },
  { id: 'collaborative_realtime', label: 'Real-Time Multi-User Workspace', description: 'Simultaneous live updates across concurrent staff' },
];

// STEP 09 OPTIONS
export const DOMAIN_OWNERSHIP_OPTIONS: SimpleChoice<DomainOwnershipOption>[] = [
  { id: 'yes', label: 'Yes — We Already Own a Domain', description: 'We have an active domain registered with a provider' },
  { id: 'no', label: 'No — Need to Register a New Domain', description: 'Help us select and register a clean .in or .com domain' },
  { id: 'need_assistance', label: 'Unsure / Need Verification Assistance', description: 'Not sure where the domain is registered or who controls DNS' },
];

export const HOSTING_ARRANGEMENT_OPTIONS: SimpleChoice<HostingArrangementId>[] = [
  { id: 'existing_hosting', label: 'Use Existing Hosting', description: 'Deploy onto our current server or hosting account' },
  { id: 'cloud_hosting', label: 'Dedicated Cloud Hosting', description: 'Google Cloud, AWS, Vercel, or Cloudflare infrastructure' },
  { id: 'managed_hosting', label: 'Managed Hosting by YouBeeForge', description: 'Hands-off deployment, SSL renewal, and uptime care' },
  { id: 'recommend', label: 'Recommend Suitable Option', description: 'Propose the cleanest speed-to-cost hosting setup' },
];

export const ACCOUNT_OWNERSHIP_OPTIONS: SimpleChoice<AccountOwnershipOption>[] = [
  { id: 'client', label: 'Client-Owned Accounts', description: 'Domain and hosting billed & registered directly in your name' },
  { id: 'managed_by_youbeeforge', label: 'Managed by YouBeeForge', description: 'Provisioned and renewed under our managed infrastructure desk' },
];

export const ENVIRONMENT_TIER_OPTIONS: SimpleChoice<EnvironmentTierId>[] = [
  { id: 'production_only', label: 'Production Only', description: 'Live website environment (ideal for compact sites)' },
  { id: 'staging_production', label: 'Staging + Production', description: 'Private review link before pushing changes live' },
  { id: 'dev_staging_prod', label: 'Dev + Staging + Production', description: 'Full enterprise release pipeline for active web apps' },
];

export const DEPLOYMENT_PIPELINE_OPTIONS: SimpleChoice<DeploymentPipelineId>[] = [
  { id: 'automated_cicd', label: 'Automated Git CI/CD', description: 'Automatic builds and zero-downtime releases on approval' },
  { id: 'manual_approved', label: 'Manual Approved Releases', description: 'Scheduled deployment windows signed off by your team' },
  { id: 'recommend', label: 'Agency Recommendation', description: 'Standard best-practice deployment for our stack' },
];

export const SECURITY_FEATURE_OPTIONS: SimpleChoice<SecurityFeatureId>[] = [
  { id: 'ssl_https', label: 'SSL / HTTPS Encryption', description: 'Automatic TLS certificates and HTTPS redirection' },
  { id: 'mfa', label: 'Admin MFA / 2FA', description: 'Two-step verification for administrative accounts' },
  { id: 'role_based_access', label: 'Role-Based Access Control', description: 'Least-privilege boundaries between user roles' },
  { id: 'encryption', label: 'Data Encryption at Rest & Transit', description: 'Protected storage for sensitive operational records' },
  { id: 'audit_logs', label: 'Security Audit Logs', description: 'Timestamped log of sign-ins and key changes' },
  { id: 'spam_protection', label: 'Form Spam & Bot Protection', description: 'Honeypot / Turnstile / CAPTCHA filtering on public forms' },
  { id: 'rate_limiting', label: 'API Rate Limiting & Abuse Guard', description: 'Throttle brute-force login or enquiry floods' },
];

export const REGULATORY_COMPLIANCE_OPTIONS: SimpleChoice<RegulatoryComplianceId>[] = [
  { id: 'dpdp_india', label: 'DPDP Act (India)', description: 'Consent notices, purpose limitation, and deletion requests' },
  { id: 'pci_dss', label: 'PCI-DSS (Via Gateway)', description: 'Hosted checkout so card data never touches your server' },
  { id: 'gdpr', label: 'GDPR (EU Visitors)', description: 'Cookie consent banner and EU privacy disclosures' },
  { id: 'sector_specific', label: 'Sector-Specific Rules', description: 'Healthcare, education, insurance, or financial disclaimers' },
  { id: 'standard_commercial', label: 'Standard Commercial Privacy', description: 'Clean privacy policy and terms for general business' },
];

export const BACKUP_FREQUENCY_OPTIONS: SimpleChoice<BackupFrequencyId>[] = [
  { id: 'daily', label: 'Daily Automated Backups', description: 'Recommended for active sites, stores, and portals' },
  { id: 'weekly', label: 'Weekly Backups', description: 'Suitable for informational websites with infrequent edits' },
  { id: 'realtime_pitr', label: 'Point-in-Time / Continuous', description: 'Enterprise recovery for high-transaction platforms' },
  { id: 'recommend', label: 'Agency Recommendation', description: 'Standard backup policy matched to your tier' },
];

export const UPTIME_SLA_OPTIONS: SimpleChoice<UptimeSlaId>[] = [
  { id: 'standard_99', label: 'Standard (99.0%+)', description: 'Reliable cloud hosting for business websites' },
  { id: 'business_99_5', label: 'Business (99.5%+)', description: 'Active monitoring and rapid restart recovery' },
  { id: 'enterprise_99_9', label: 'High Availability (99.9%+)', description: 'Redundant cloud architecture with formal SLA' },
];

export const PERFORMANCE_CDN_OPTIONS: SimpleChoice<PerformanceCdnId>[] = [
  { id: 'global_cdn', label: 'Global Edge CDN' },
  { id: 'image_optimization', label: 'Next-Gen Image Compression (WebP/AVIF)' },
  { id: 'page_caching', label: 'Static & Edge Caching' },
  { id: 'core_web_vitals', label: 'Core Web Vitals Mobile Tuning' },
];

export const SEO_SETUP_OPTIONS: SimpleChoice<SeoSetupId>[] = [
  { id: 'meta_tags', label: 'Title, Meta & OpenGraph Tags', description: 'Clean search snippets and WhatsApp/social link previews' },
  { id: 'sitemap_robots', label: 'XML Sitemap & Robots.txt', description: 'Automated search engine crawl indexing' },
  { id: 'local_seo', label: 'Local SEO & Schema Markup', description: 'City/region keywords and structured local business data' },
  { id: 'redirects_301', label: '301 URL Redirects (Redesign)', description: 'Preserve existing search rankings from old URLs' },
];

export const MONITORING_UPDATE_OPTIONS: SimpleChoice<MonitoringUpdateId>[] = [
  { id: 'uptime_alerts', label: '24/7 Uptime Alerts', description: 'Automated downtime pings and status checks' },
  { id: 'error_tracking', label: 'Application Error Tracking', description: 'Capture frontend/server runtime defects proactively' },
  { id: 'security_patching', label: 'Ongoing Security Updates', description: 'Scheduled dependency and vulnerability patching' },
];
