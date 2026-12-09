import { createDefaultLayoutConfig, createDefaultStyleConfig, createEmptyClientDraft } from './portalOptions';
import type { ClientRequestDraft, SubmittedClientRequest } from '../types/portal';
import { generateClientBrief } from '../utils/clientBrief';

function buildDemoRequest(config: {
  requestId: string;
  daysAgo: number;
  status: SubmittedClientRequest['status'];
  quotedAmountInr?: string;
  adminNotes?: string;
  patch: Partial<ClientRequestDraft>;
}): SubmittedClientRequest {
  const submittedDate = new Date(
    Date.now() - config.daysAgo * 24 * 60 * 60 * 1000
  ).toISOString();

  const base = createEmptyClientDraft();
  const payload: ClientRequestDraft = {
    ...base,
    ...config.patch,
    draftId: config.requestId,
    socialLinks: {
      ...base.socialLinks,
      ...(config.patch.socialLinks || {}),
    },
    styleConfig: {
      ...createDefaultStyleConfig(),
      ...(config.patch.styleConfig || {}),
    },
    layoutConfig: {
      ...createDefaultLayoutConfig(),
      ...(config.patch.layoutConfig || {}),
    },
    lastSavedAt: submittedDate,
  };

  return {
    requestId: config.requestId,
    submittedAt: submittedDate,
    status: config.status,
    payload,
    brief: generateClientBrief(payload),
    webhookDelivered: false,
    quotedAmountInr: config.quotedAmountInr || '',
    adminNotes: config.adminNotes || '',
  };
}

/**
 * Generates 3 realistic Indian SMB client website requests (Karwar/Gokarna travel agency,
 * Sirsi organic spice farm store, and Kumta town dental clinic) for testing Admin Inbox,
 * visual summaries, Technical Blueprint printing, and Copy Developer/AI Build Prompt.
 */
export function createDemoClientRequests(): SubmittedClientRequest[] {
  const year = new Date().getFullYear();

  const travelAgency = buildDemoRequest({
    requestId: `YBF-REQ-${year}-TRV1`,
    daysAgo: 0,
    status: 'New',
    adminNotes:
      'High-intent Gokarna local lead. Wants quick WhatsApp cab booking + Goa/Mangalore airport transfer rates clearly listed.',
    patch: {
      fullName: 'Prashant Naik',
      mobileWhatsapp: '9845277104',
      alternatePhone: '8386256412',
      email: 'bookings@gokarnacoastalcabs.in',
      preferredContact: 'whatsapp',
      businessName: 'Karwar & Gokarna Coastal Travels',
      businessPhone: '9845277104',
      businessTagline: 'Reliable Cabs, Airport Transfers & Beach Homestays',
      cityVillageAddress: 'Car Street, Near Mahabaleshwar Temple, Gokarna, Uttara Kannada 581326',
      googleMapsLink: 'https://maps.app.goo.gl/gokarnacoastaltravels',
      workingDaysTimings: 'Open 24×7 (Office Desk: 6:00 AM – 10:30 PM)',
      hasDomain: 'yes',
      domainName: 'gokarnacoastalcabs.in',
      hasLogo: 'no',
      socialLinks: {
        whatsappBusiness: '+91 98452 77104',
        instagram: '@gokarnacoastaltravels',
        facebook: 'facebook.com/gokarnacoastaltravels',
        googleBusinessProfile: 'g.page/r/gokarnacoastaltravels',
        youtube: '',
        linkedin: '',
        twitterX: '',
        existingWebsiteOrCatalog: '',
      },
      websiteCategory: 'travel_hotel',
      businessStory:
        'We run a trusted local fleet of Innova Crysta, Ertiga, Dzire, and Tempo Travellers in Gokarna and Karwar. Tourists book us for Goa Airport, Mangalore Airport, Hubli pickups, Murudeshwar & Jog Falls day tours, and clean AC homestay rooms near Gokarna Beach.',
      targetCustomers: 'all_india',
      websiteLanguages: ['english', 'kannada', 'hindi'],
      selectedFeatures: [
        'whatsapp_chat_order',
        'price_list',
        'appointment_booking',
        'google_map_box',
        'customer_reviews',
        'photo_video_gallery',
      ],
      designVisionNotes:
        'Keep it crisp and trustworthy with coastal ocean teal colors, clear cab seating cards, and instant 1-tap WhatsApp quote buttons.',
      referenceLinks: 'https://www.savaari.com',
      referenceEntries: [
        {
          id: 'ref-demo-1',
          url: 'https://www.savaari.com',
          adoptNotes: 'Clean airport transfer fare selector and instant WhatsApp cab quote cards',
        },
      ],
      driveAssetLinks: [
        {
          id: 'drv-demo-1',
          category: 'photos_media',
          url: 'https://drive.google.com/drive/folders/gokarna-fleet-media',
          note: 'Innova Crysta, Ertiga, and beach homestay photos',
        },
      ],
      expectedTimeline: 'express_7_10_days',
      targetLaunchDate: `${year}-09-15`,
      budgetRange: '10k_20k',
      styleConfig: {
        ...createDefaultStyleConfig(),
        themePreference: 'both',
        paletteId: 'ocean_teal',
        darkPaletteId: 'ocean_teal',
        lightPaletteId: 'trust_blue_white',
        fontStyle: 'geometric_tech',
        visualStyles: ['glassmorphism', 'editorial_grid'],
        cornerStyle: 'soft_14',
      },
      layoutConfig: {
        ...createDefaultLayoutConfig(),
        selectedPages: [
          'home',
          'about',
          'services_products',
          'pricing_packages',
          'gallery',
          'contact_map',
        ],
        headerStyle: 'sticky_floating',
        heroStyle: 'big_photo',
        footerStyle: 'detailed_multi_column',
        animations: ['fade_slide_in', 'shimmer_buttons', 'number_counters'],
      },
    },
  });

  const spiceFarm = buildDemoRequest({
    requestId: `YBF-REQ-${year}-SPC2`,
    daysAgo: 3,
    status: 'Quoted',
    quotedAmountInr: '18500',
    adminNotes:
      'Sent ₹18,500 quotation with WhatsApp Order Cart + UPI QR + self-edit price list. Follow up Friday morning.',
    patch: {
      fullName: 'Kavitha Hegde',
      mobileWhatsapp: '9448166320',
      alternatePhone: '',
      email: 'orders@malnadspicesfarm.com',
      preferredContact: 'whatsapp',
      businessName: 'Malnad Heritage Organic Spices',
      businessPhone: '9448166320',
      businessTagline: 'Farm-Direct Sirsi Pepper, Cardamom & Forest Honey',
      cityVillageAddress: 'Banavasi Road, Sirsi, Uttara Kannada, Karnataka 581401',
      googleMapsLink: 'https://maps.app.goo.gl/malnadspicesfarm',
      workingDaysTimings: 'Mon – Sat, 9:00 AM – 7:30 PM',
      hasDomain: 'no',
      domainName: '',
      hasLogo: 'yes',
      socialLinks: {
        whatsappBusiness: '+91 94481 66320',
        instagram: '@malnadheritagefarm',
        youtube: 'youtube.com/@malnadheritagefarm',
        facebook: '',
        linkedin: '',
        twitterX: '',
        googleBusinessProfile: 'g.page/r/malnadheritagefarm',
        existingWebsiteOrCatalog: '',
      },
      websiteCategory: 'agriculture_farm',
      businessStory:
        'Third-generation arecanut and spice farmers from Sirsi selling chemical-free black pepper, green cardamom, wild forest honey, kokum syrup, and cold-pressed coconut oil directly to families in Bengaluru, Mumbai, and across India.',
      targetCustomers: 'all_india',
      websiteLanguages: ['english', 'kannada'],
      selectedFeatures: [
        'whatsapp_chat_order',
        'photo_video_gallery',
        'price_list',
        'upi_online_payment',
        'customer_reviews',
        'self_edit_admin',
      ],
      designVisionNotes:
        'Fresh leaf green & cream warm natural feel. Real farm harvest photos and easy 250g/500g/1kg pack pricing.',
      referenceLinks: 'https://www.twobrothersindiashop.com',
      expectedTimeline: 'standard_2_3_weeks',
      budgetRange: '20k_40k',
      styleConfig: {
        ...createDefaultStyleConfig(),
        themePreference: 'light',
        paletteId: 'fresh_leaf_green',
        fontStyle: 'rounded_modern',
        visualStyles: ['editorial_grid', 'mesh_gradient'],
        cornerStyle: 'soft_14',
      },
      layoutConfig: {
        ...createDefaultLayoutConfig(),
        selectedPages: [
          'home',
          'about',
          'services_products',
          'reviews',
          'faq',
          'contact_map',
          'privacy_terms',
        ],
        headerStyle: 'centered_logo',
        heroStyle: 'split_text_image',
        footerStyle: 'detailed_multi_column',
        animations: ['fade_slide_in', 'card_hover_tilt_3d'],
      },
    },
  });

  const dentalClinic = buildDemoRequest({
    requestId: `YBF-REQ-${year}-DNT3`,
    daysAgo: 8,
    status: 'In Progress',
    quotedAmountInr: '24000',
    adminNotes:
      '50% advance received via UPI. Designing Hero + Doctor Profile + Root Canal/Braces treatment cards first.',
    patch: {
      fullName: 'Dr. Aditya Kulkarni',
      mobileWhatsapp: '9740188219',
      alternatePhone: '8386222910',
      email: 'care@kulkarnismileclinic.in',
      preferredContact: 'call',
      businessName: 'Kulkarni Dental & Implant Care',
      businessPhone: '9740188219',
      businessTagline: 'Gentle Pain-Free Dental Care for the Whole Family',
      cityVillageAddress: '1st Floor, Subhas Road, Opposite Syndicate Bank, Kumta 581343',
      googleMapsLink: 'https://maps.app.goo.gl/kulkarnismileclinic',
      workingDaysTimings: 'Mon – Sat: 9:30 AM – 1:30 PM & 4:30 PM – 8:30 PM',
      hasDomain: 'yes',
      domainName: 'kulkarnismileclinic.in',
      hasLogo: 'yes',
      socialLinks: {
        whatsappBusiness: '+91 97401 88219',
        instagram: '@kulkarnismilekumta',
        facebook: 'facebook.com/kulkarnismileclinic',
        linkedin: 'linkedin.com/in/dradityakulkarni',
        googleBusinessProfile: 'g.page/r/kulkarnismileclinic',
        youtube: '',
        twitterX: '',
        existingWebsiteOrCatalog: '',
      },
      websiteCategory: 'clinic_hospital',
      businessStory:
        'Modern town dental clinic in Kumta offering painless root canal treatment, dental implants, invisible aligners, kids dentistry, and digital X-rays. Patients should easily see clinic hours, doctor qualifications, and book an appointment slot online.',
      targetCustomers: 'district_state',
      websiteLanguages: ['english', 'kannada'],
      selectedFeatures: [
        'appointment_booking',
        'whatsapp_chat_order',
        'google_map_box',
        'customer_reviews',
        'inquiry_callback_form',
        'photo_video_gallery',
      ],
      designVisionNotes:
        'Ultra-clean hospital trust blue and bright white background so older patients can read text comfortably on phones.',
      referenceLinks: '',
      expectedTimeline: 'standard_2_3_weeks',
      budgetRange: '20k_40k',
      styleConfig: {
        ...createDefaultStyleConfig(),
        themePreference: 'light',
        paletteId: 'trust_blue_white',
        fontStyle: 'classic_corporate',
        visualStyles: ['bento_modular_grid', 'editorial_grid'],
        cornerStyle: 'sharp_0',
      },
      layoutConfig: {
        ...createDefaultLayoutConfig(),
        selectedPages: [
          'home',
          'about',
          'services_products',
          'gallery',
          'faq',
          'contact_map',
        ],
        headerStyle: 'classic_top',
        heroStyle: 'split_text_image',
        footerStyle: 'detailed_multi_column',
        animations: ['ultra_fast_no_heavy'],
      },
    },
  });

  return [travelAgency, spiceFarm, dentalClinic];
}
