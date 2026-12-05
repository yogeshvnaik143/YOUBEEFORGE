import React from 'react';
import type { MustHaveFeatureId, WebsiteCategoryId } from '../../types/portal';

/**
 * Custom crisp SVG visuals for the 11 plain-English website categories.
 * Designed so non-technical founders and shop owners recognize their business instantly.
 */
export const CategoryIllustration: React.FC<{
  category: WebsiteCategoryId;
  active?: boolean;
}> = ({ category, active = false }) => {
  const stroke = active ? '#F59E0B' : 'currentColor';
  const accent = active ? '#10B981' : '#F59E0B';

  switch (category) {
    case 'local_shop':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M8 19L11 10H37L40 19" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 19C8 21.8 10.2 24 13 24C15.8 24 18 21.8 18 19C18 21.8 20.2 24 23 24H25C27.8 24 30 21.8 30 19C30 21.8 32.2 24 35 24C37.8 24 40 21.8 40 19" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M11 24V38H37V24" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="20" y="29" width="8" height="9" rx="1" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'online_store':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M12 16H36L34 38H14L12 16Z" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 16V13C18 9.7 20.7 7 24 7C27.3 7 30 9.7 30 13V16" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M19 26L22.5 29.5L29.5 22.5" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'travel_hotel':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M10 29L13 19C13.6 17.2 15.2 16 17.1 16H30.9C32.8 16 34.4 17.2 35 19L38 29" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="8" y="28" width="32" height="8" rx="3" stroke={stroke} strokeWidth="2.2" />
          <circle cx="15" cy="36" r="3" stroke={accent} strokeWidth="2.2" />
          <circle cx="33" cy="36" r="3" stroke={accent} strokeWidth="2.2" />
          <path d="M20 12H28" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'restaurant_cafe':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M11 22H33V29C33 34 29 38 24 38H20C15 38 11 34 11 29V22Z" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M33 24H36C38.2 24 40 25.8 40 28C40 30.2 38.2 32 36 32H33" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 16C18 13.5 20 13.5 20 11" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M25 16C25 13.5 27 13.5 27 11" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'clinic_hospital':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <rect x="9" y="10" width="30" height="28" rx="6" stroke={stroke} strokeWidth="2.2" />
          <path d="M24 17V31M17 24H31" stroke={accent} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'school_coaching':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M7 20L24 11L41 20L24 29L7 20Z" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 24V33C14 35.2 18.5 37 24 37C29.5 37 34 35.2 34 33V24" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M39 21V31" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'construction_realestate':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M10 38V17L24 9L38 17V38H10Z" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="17" y="21" width="5" height="5" stroke={accent} strokeWidth="2" />
          <rect x="26" y="21" width="5" height="5" stroke={accent} strokeWidth="2" />
          <path d="M21 38V31H27V38" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );
    case 'personal_portfolio':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <rect x="10" y="12" width="28" height="20" rx="3" stroke={stroke} strokeWidth="2.2" />
          <path d="M6 36H42" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="20" cy="20" r="3" stroke={accent} strokeWidth="2" />
          <path d="M15 27C15 24.8 17.2 23.5 20 23.5C22.8 23.5 25 24.8 25 27" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M28 19H33M28 24H32" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'agriculture_farm':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M24 38V22" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 25C15 25 11 19 11 11C19 11 24 16 24 25Z" stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 29C32 29 37 24 37 16C29 16 24 21 24 29Z" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12 38H36" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'agency_service':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <rect x="9" y="16" width="30" height="21" rx="4" stroke={stroke} strokeWidth="2.2" />
          <path d="M18 16V13C18 11.3 19.3 10 21 10H27C28.7 10 30 11.3 30 13V16" stroke={accent} strokeWidth="2.2" />
          <path d="M9 25H39" stroke={stroke} strokeWidth="2" />
          <rect x="21" y="23" width="6" height="4" rx="1" fill={accent} />
        </svg>
      );
    case 'other_custom':
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <rect x="10" y="10" width="12" height="12" rx="3" stroke={stroke} strokeWidth="2.2" />
          <rect x="26" y="10" width="12" height="12" rx="3" stroke={accent} strokeWidth="2.2" />
          <rect x="10" y="26" width="12" height="12" rx="3" stroke={accent} strokeWidth="2.2" />
          <path d="M32 27V37M27 32H37" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
};

/**
 * Crisp inline icons for the 10 Must-Have Feature toggle cards.
 */
export const FeatureMiniIcon: React.FC<{
  feature: MustHaveFeatureId;
  active?: boolean;
}> = ({ feature, active = false }) => {
  const color = active ? '#10B981' : '#F59E0B';
  switch (feature) {
    case 'whatsapp_chat_order':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <path d="M20 11.5A8.5 8.5 0 0 1 7.6 19L4 20l1-3.5A8.5 8.5 0 1 1 20 11.5Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M9.5 9.5c.4 1.6 1.9 3.1 3.5 3.5l1.2-1 1.8.8-.6 1.7c-.8.4-2.8.1-4.7-1.8-1.9-1.9-2.2-3.9-1.8-4.7l1.7-.6.8 1.8-1 1.2Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'photo_video_gallery':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" stroke={color} strokeWidth="2" />
          <circle cx="8.5" cy="9.5" r="1.5" fill={color} />
          <path d="M21 15l-5-5-6 6-2-2-5 5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'price_list':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <path d="M5 7h14M5 12h14M5 17h9" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M17 15h3m-3 3h3" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'appointment_booking':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2.5" stroke={color} strokeWidth="2" />
          <path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'google_map_box':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" stroke={color} strokeWidth="2" />
          <circle cx="12" cy="10" r="2.5" stroke={color} strokeWidth="2" />
        </svg>
      );
    case 'customer_reviews':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'upi_online_payment':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2.5" stroke={color} strokeWidth="2" />
          <path d="M3 10h18M8 15h4" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'inquiry_callback_form':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2C10.8 21 3 13.2 3 6a2 2 0 0 1 2-2Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'downloadable_brochure':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <path d="M12 4v11m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'self_edit_admin':
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <path d="M4 20h4l10-10a2.1 2.1 0 0 0-3-3L5 17v3Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M13.5 6.5l3 3" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};
