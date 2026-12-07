import React from 'react';

interface StudioLogoProps {
  logoDataUrl?: string | null;
  companyName: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StudioLogo: React.FC<StudioLogoProps> = ({
  logoDataUrl,
  companyName,
  size = 'md',
}) => {
  const dimensions =
    size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';

  if (logoDataUrl) {
    return (
      <img
        src={logoDataUrl}
        alt={`${companyName} logo`}
        referrerPolicy="no-referrer"
        className={`${dimensions} object-contain shrink-0 rounded ybf-hires-asset`}
      />
    );
  }

  // Crisp geometric YouBeeForge hexagon-anvil monogram fallback
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="geometricPrecision"
      className={`${dimensions} shrink-0`}
      aria-hidden="true"
    >
      <polygon
        points="20,2 35.5,11 35.5,29 20,38 4.5,29 4.5,11"
        fill="#0F172A"
      />
      <polygon
        points="20,6.5 31.6,13.2 31.6,26.8 20,33.5 8.4,26.8 8.4,13.2"
        stroke="#D97706"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M14 14L20 20.5L26 14M20 20.5V27.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 27.5H23.5"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};
