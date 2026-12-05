import React, { useRef, useState } from 'react';
import {
  Building2,
  Check,
  Clock,
  Globe,
  ImagePlus,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Share2,
  Trash2,
  User,
} from 'lucide-react';
import { PREFERRED_CONTACT_OPTIONS } from '../../data/portalOptions';
import type { ClientRequestDraft, ClientSocialLinks } from '../../types/portal';
import type { Step1ValidationResult } from '../../utils/portalStorage';
import { compressImageFileToDataUrl } from '../../utils/storage';
import { InfoTooltip } from './InfoTooltip';

interface Step1ClientDetailsProps {
  draft: ClientRequestDraft;
  validationErrors: Step1ValidationResult['errors'];
  onChange: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
}

const SOCIAL_FIELDS: ReadonlyArray<{
  key: keyof ClientSocialLinks;
  label: string;
  placeholder: string;
  iconBg: string;
  shortIcon: string;
}> = [
  {
    key: 'whatsappBusiness',
    label: 'WhatsApp Business',
    placeholder: '+91 98450 12345',
    iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    shortIcon: 'WA',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    placeholder: '@sharmaelectronics',
    iconBg: 'bg-pink-500/15 text-pink-600 dark:text-pink-400',
    shortIcon: 'IG',
  },
  {
    key: 'facebook',
    label: 'Facebook',
    placeholder: 'facebook.com/sharmaelectronics',
    iconBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    shortIcon: 'FB',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    placeholder: 'youtube.com/@yourchannel',
    iconBg: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    shortIcon: 'YT',
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    placeholder: 'linkedin.com/in/yourname',
    iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
    shortIcon: 'IN',
  },
  {
    key: 'twitterX',
    label: 'X / Twitter',
    placeholder: 'x.com/yourhandle',
    iconBg: 'bg-slate-500/15 text-slate-700 dark:text-zinc-300',
    shortIcon: 'X',
  },
  {
    key: 'googleBusinessProfile',
    label: 'Google Business',
    placeholder: 'g.page/r/...',
    iconBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    shortIcon: 'G',
  },
  {
    key: 'existingWebsiteOrCatalog',
    label: 'Existing Site / Catalog',
    placeholder: 'https://...',
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
    shortIcon: 'URL',
  },
];

export const Step1ClientDetails: React.FC<Step1ClientDetailsProps> = ({
  draft,
  validationErrors,
  onChange,
}) => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const setField = <K extends keyof ClientRequestDraft>(
    key: K,
    value: ClientRequestDraft[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const setSocialField = (key: keyof ClientSocialLinks, value: string) => {
    onChange((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [key]: value,
      },
    }));
  };

  const handleLogoFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setLogoError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 420, 420);
      onChange((prev) => ({
        ...prev,
        hasLogo: 'yes',
        logoDataUrl: compressed,
      }));
    } catch (err) {
      setLogoError(
        err instanceof Error ? err.message : 'Please select a PNG or JPG image.'
      );
    }
  };

  const cardClass = 'oled-card rounded-2xl p-5 sm:p-6';
  const inputBase =
    'w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/25 focus:border-amber-500 transition-colors';
  const inputNormal = `${inputBase} border-slate-200 dark:border-white/[0.1]`;
  const inputError = `${inputBase} border-rose-500 dark:border-rose-500`;
  const labelClass =
    'block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5';

  return (
    <div className="space-y-5">
      {/* Card 1: Personal & Contact */}
      <section className={cardClass} aria-labelledby="step1-personal-heading">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="step1-personal-heading"
              className="font-display text-base font-bold text-slate-900 dark:text-white"
            >
              Contact Details
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              How we share your website preview
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="req-full-name" className={labelClass}>
              Full Name <span className="text-amber-500">*</span>
            </label>
            <input
              id="req-full-name"
              type="text"
              autoComplete="name"
              value={draft.fullName}
              onChange={(e) => setField('fullName', e.target.value)}
              placeholder="e.g., Rajesh Gowda"
              data-testid="input-full-name"
              className={validationErrors.fullName ? inputError : inputNormal}
            />
            {validationErrors.fullName && (
              <p className="mt-1 text-xs text-rose-500" role="alert">
                {validationErrors.fullName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="req-mobile" className={labelClass}>
              Mobile / WhatsApp <span className="text-amber-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="req-mobile"
                type="tel"
                autoComplete="tel"
                value={draft.mobileWhatsapp}
                onChange={(e) => setField('mobileWhatsapp', e.target.value)}
                placeholder="+91 98450 00000"
                data-testid="input-mobile"
                className={`${
                  validationErrors.mobileWhatsapp ? inputError : inputNormal
                } pl-10 font-mono tabular-nums`}
              />
            </div>
            {validationErrors.mobileWhatsapp && (
              <p className="mt-1 text-xs text-rose-500" role="alert">
                {validationErrors.mobileWhatsapp}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="req-alt-phone" className={labelClass}>
              Alternate Phone
            </label>
            <input
              id="req-alt-phone"
              type="tel"
              value={draft.alternatePhone}
              onChange={(e) => setField('alternatePhone', e.target.value)}
              placeholder="Optional secondary number"
              className={`${inputNormal} font-mono tabular-nums`}
            />
          </div>

          <div>
            <label htmlFor="req-email" className={labelClass}>
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="req-email"
                type="email"
                autoComplete="email"
                value={draft.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="name@domain.com"
                className={`${inputNormal} pl-10`}
              />
            </div>
          </div>

          <div className="md:col-span-2 pt-1">
            <span className={labelClass}>Preferred Contact</span>
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              role="radiogroup"
              aria-label="Preferred contact method"
            >
              {PREFERRED_CONTACT_OPTIONS.map((opt) => {
                const selected = draft.preferredContact === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setField('preferredContact', opt.id)}
                    data-testid={`contact-method-${opt.id}`}
                    className={`min-h-[50px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ease-precision ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white shadow-[0_0_16px_rgba(245,158,11,0.12)]'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {opt.id === 'whatsapp' ? (
                        <MessageCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : opt.id === 'call' ? (
                        <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                      ) : (
                        <Mail className="w-4 h-4 text-sky-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-semibold leading-tight">
                          {opt.label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {opt.hint}
                        </div>
                      </div>
                    </div>
                    {selected && (
                      <span className="w-4 h-4 rounded-full bg-emerald-500 text-black flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: Business Details */}
      <section className={cardClass} aria-labelledby="step1-business-heading">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="step1-business-heading"
              className="font-display text-base font-bold text-slate-900 dark:text-white"
            >
              Business Profile
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Name, location, domain &amp; logo
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="req-business-name" className={labelClass}>
              Business Name <span className="text-amber-500">*</span>
            </label>
            <input
              id="req-business-name"
              type="text"
              value={draft.businessName}
              onChange={(e) => setField('businessName', e.target.value)}
              placeholder="e.g., Sharma Electronics"
              data-testid="input-business-name"
              className={validationErrors.businessName ? inputError : inputNormal}
            />
            {validationErrors.businessName && (
              <p className="mt-1 text-xs text-rose-500" role="alert">
                {validationErrors.businessName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="req-tagline" className={labelClass}>
              Tagline
            </label>
            <input
              id="req-tagline"
              type="text"
              value={draft.businessTagline}
              onChange={(e) => setField('businessTagline', e.target.value)}
              placeholder="e.g., Trusted Quality Since 1998"
              className={inputNormal}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="req-address" className={labelClass}>
              City / Address
            </label>
            <textarea
              id="req-address"
              rows={2}
              value={draft.cityVillageAddress}
              onChange={(e) => setField('cityVillageAddress', e.target.value)}
              placeholder="Shop No., Street, Town / City, PIN"
              className={inputNormal}
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <label
                htmlFor="req-maps-link"
                className="text-xs font-semibold text-slate-700 dark:text-zinc-300"
              >
                Google Maps Link
              </label>
              <InfoTooltip text="Open Google Maps, search your shop, tap Share, and paste the link here." />
            </div>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="req-maps-link"
                type="url"
                value={draft.googleMapsLink}
                onChange={(e) => setField('googleMapsLink', e.target.value)}
                placeholder="https://maps.app.goo.gl/..."
                className={`${inputNormal} pl-10 font-mono text-xs`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="req-timings" className={labelClass}>
              Working Hours
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="req-timings"
                type="text"
                value={draft.workingDaysTimings}
                onChange={(e) => setField('workingDaysTimings', e.target.value)}
                placeholder="e.g., Mon–Sat, 9 AM – 8 PM"
                className={`${inputNormal} pl-10`}
              />
            </div>
          </div>

          {/* Domain Name */}
          <div className="md:col-span-2 pt-3 border-t border-slate-200/80 dark:border-white/[0.08]">
            <div className="flex items-center gap-1.5 mb-2.5">
              <Globe className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                Domain Name
              </span>
              <InfoTooltip text="Your website address like yourshop.in or yourcompany.com." />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setField('hasDomain', 'yes')}
                data-testid="has-domain-yes"
                className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                  draft.hasDomain === 'yes'
                    ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white font-semibold'
                    : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                }`}
              >
                <span className="text-sm">I already own a domain</span>
                {draft.hasDomain === 'yes' && (
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setField('hasDomain', 'no')}
                data-testid="has-domain-no"
                className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                  draft.hasDomain === 'no'
                    ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white font-semibold'
                    : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                }`}
              >
                <span className="text-sm">Help me register one</span>
                {draft.hasDomain === 'no' && (
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
              </button>
            </div>

            {draft.hasDomain === 'yes' && (
              <div className="mt-3">
                <input
                  id="req-domain-name"
                  type="text"
                  value={draft.domainName}
                  onChange={(e) => setField('domainName', e.target.value)}
                  placeholder="e.g., sharmaelectronics.in"
                  data-testid="input-domain-name"
                  className={`${inputNormal} font-mono`}
                />
              </div>
            )}
          </div>

          {/* Business Logo */}
          <div className="md:col-span-2 pt-3 border-t border-slate-200/80 dark:border-white/[0.08]">
            <div className="flex items-center gap-1.5 mb-2.5">
              <Palette className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                Business Logo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setField('hasLogo', 'yes')}
                data-testid="has-logo-yes"
                className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                  draft.hasLogo === 'yes'
                    ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white font-semibold'
                    : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                }`}
              >
                <span className="text-sm">Upload my logo</span>
                {draft.hasLogo === 'yes' && (
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setField('hasLogo', 'no')}
                data-testid="has-logo-no"
                className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                  draft.hasLogo === 'no'
                    ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white font-semibold'
                    : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                }`}
              >
                <span className="text-sm">Design one for me</span>
                {draft.hasLogo === 'no' && (
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
              </button>
            </div>

            {draft.hasLogo === 'yes' && (
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-[#111114] border border-dashed border-slate-300 dark:border-white/15">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => void handleLogoFileChange(e)}
                  className="hidden"
                />

                {draft.logoDataUrl ? (
                  <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    <img
                      src={draft.logoDataUrl}
                      alt="Uploaded business logo"
                      referrerPolicy="no-referrer"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-slate-200/70 dark:bg-black border border-slate-300 dark:border-white/[0.08] flex items-center justify-center text-slate-400 dark:text-zinc-500 shrink-0">
                    <ImagePlus className="w-6 h-6" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    {draft.logoDataUrl ? 'Logo attached' : 'PNG, JPG or WebP'}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="h-9 inline-flex items-center gap-1.5 px-3.5 text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>{draft.logoDataUrl ? 'Replace' : 'Select Image'}</span>
                    </button>
                    {draft.logoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setField('logoDataUrl', null)}
                        className="h-9 inline-flex items-center gap-1 px-3 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  {logoError && (
                    <p className="mt-1.5 text-xs text-rose-500" role="alert">
                      {logoError}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Card 3: Social & Online Links */}
      <section className={cardClass} aria-labelledby="step1-social-heading">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Share2 className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="step1-social-heading"
              className="font-display text-base font-bold text-slate-900 dark:text-white"
            >
              Social &amp; Links
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Optional — add what you use
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SOCIAL_FIELDS.map((item) => (
            <div key={item.key}>
              <label
                htmlFor={`social-${item.key}`}
                className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
              >
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded text-[9px] font-bold font-mono shrink-0 ${item.iconBg}`}
                  aria-hidden="true"
                >
                  {item.shortIcon}
                </span>
                <span>{item.label}</span>
              </label>
              <div className="relative">
                <Link2 className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id={`social-${item.key}`}
                  type="text"
                  value={draft.socialLinks[item.key]}
                  onChange={(e) => setSocialField(item.key, e.target.value)}
                  placeholder={item.placeholder}
                  className={`${inputNormal} pl-9`}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
