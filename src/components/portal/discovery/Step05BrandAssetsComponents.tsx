import React, { useRef, useState } from 'react';
import {
  Check,
  FileText,
  FolderOpen,
  ImagePlus,
  Info,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  COPY_SECTION_ITEMS,
  COPY_STATUS_OPTIONS,
  MEDIA_ASSET_ITEMS,
  MEDIA_READINESS_CHOICES,
} from '../../../data/discoveryPass2Options';
import { DRIVE_ASSET_CATEGORY_OPTIONS } from '../../../data/portalOptions';
import type {
  CopySectionKey,
  DiscoveryIntakeData,
  MediaAssetKey,
  MediaAssetReadiness,
} from '../../../types/discovery';
import type { DriveAssetCategoryId } from '../../../types/portal';
import { compressLogoFileToDataUrl } from '../../../utils/portalStorage';
import {
  ConditionalPanel,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_ERROR_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step05ComponentProps {
  activeComponent: 15 | 16 | 17 | 18 | 19;
  data: DiscoveryIntakeData;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export const Step05BrandAssetsComponents: React.FC<Step05ComponentProps> = ({
  activeComponent,
  data,
  errors,
  touched,
  onTouch,
  onUpdate,
  onNotify,
}) => {
  const lightLogoRef = useRef<HTMLInputElement | null>(null);
  const darkLogoRef = useRef<HTMLInputElement | null>(null);
  const brandGuideRef = useRef<HTMLInputElement | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<'light' | 'dark' | null>(
    null
  );
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);

  const handleLogoUpload = async (
    variant: 'light' | 'dark',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot(variant);
    try {
      const isPdf =
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf');
      if (isPdf) {
        onUpdate((prev) => ({
          ...prev,
          c15: {
            ...prev.c15,
            ...(variant === 'light'
              ? { logoLightFileName: file.name, logoLightDataUrl: null }
              : { logoDarkFileName: file.name, logoDarkDataUrl: null }),
          },
        }));
        onNotify(`Recorded PDF logo file: ${file.name}`, 'success');
      } else {
        const { dataUrl, fileName } = await compressLogoFileToDataUrl(file);
        onUpdate((prev) => ({
          ...prev,
          c15: {
            ...prev.c15,
            ...(variant === 'light'
              ? { logoLightFileName: fileName, logoLightDataUrl: dataUrl }
              : { logoDarkFileName: fileName, logoDarkDataUrl: dataUrl }),
          },
        }));
        onNotify(`Uploaded ${variant} logo variant (${fileName}).`, 'success');
      }
    } catch {
      onNotify(
        'Could not process that logo file. Please upload SVG, PNG, JPG, WebP, or PDF.',
        'error'
      );
    } finally {
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  // Component 15 — Brand Identity & Logo Assets
  if (activeComponent === 15) {
    const c = data.c15;
    return (
      <div className="space-y-6" data-testid="component-panel-15">
        <div className="space-y-3">
          <FieldLabel
            label="Do you have an official brand logo?"
            required
            helperText="Upload high-resolution light and dark variants if ready, or flag logo design assistance."
          />
          <SingleSelectCardGrid
            options={[
              {
                id: 'yes',
                label: 'Yes — We have an official logo',
                description: 'Upload SVG, PNG, or PDF variants below',
              },
              {
                id: 'no',
                label: 'No — Need Logo Design Assistance',
                description: 'Flag brand mark creation in our project scope',
              },
            ]}
            value={c.hasOfficialLogo}
            onChange={(hasOfficialLogo) => {
              onTouch('hasOfficialLogo');
              onUpdate((prev) => ({
                ...prev,
                c15: {
                  ...prev.c15,
                  hasOfficialLogo,
                  logoDesignAssistanceFlagged: hasOfficialLogo === 'no',
                },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2"
            testIdPrefix="c15-has-logo"
          />
          <InlineFieldError message={showError('hasOfficialLogo')} />

          {/* Conditional Logo Uploads when Yes */}
          <ConditionalPanel
            visible={c.hasOfficialLogo === 'yes'}
            title="Official Logo Files (Light & Dark Variants)"
            note="Switching to 'No' keeps uploaded previews preserved safely in background state."
            testId="c15-logo-upload-panel"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Light Background Logo */}
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-black p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                    Primary / Light-BG Logo
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    SVG / PNG / PDF
                  </span>
                </div>
                <input
                  ref={lightLogoRef}
                  type="file"
                  accept="image/*,.svg,.pdf"
                  className="hidden"
                  onChange={(e) => void handleLogoUpload('light', e)}
                />
                {c.logoLightDataUrl || c.logoLightFileName ? (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0E0E12] p-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {c.logoLightDataUrl ? (
                        <img
                          src={c.logoLightDataUrl}
                          alt="Uploaded light logo preview"
                          className="w-10 h-10 object-contain rounded bg-white p-1 border border-slate-200 shrink-0"
                        />
                      ) : (
                        <FileText className="w-8 h-8 text-amber-500 shrink-0" />
                      )}
                      <span className="text-xs font-medium text-slate-700 dark:text-zinc-300 truncate">
                        {c.logoLightFileName || 'logo-light'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate((prev) => ({
                          ...prev,
                          c15: {
                            ...prev.c15,
                            logoLightDataUrl: null,
                            logoLightFileName: '',
                          },
                        }))
                      }
                      aria-label="Remove light logo"
                      className="ybf-icon-btn h-8 w-8 rounded-lg text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={uploadingSlot === 'light'}
                    onClick={() => lightLogoRef.current?.click()}
                    data-testid="c15-upload-light-logo-btn"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 hover:border-amber-500 text-xs font-medium text-slate-600 dark:text-zinc-300 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ImagePlus className="w-4 h-4 text-amber-500" />
                    <span>
                      {uploadingSlot === 'light'
                        ? 'Processing…'
                        : 'Upload Light-BG Logo'}
                    </span>
                  </button>
                )}
              </div>

              {/* Dark Background Logo */}
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-black p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                    Dark-BG / Inverted Logo
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    Optional
                  </span>
                </div>
                <input
                  ref={darkLogoRef}
                  type="file"
                  accept="image/*,.svg,.pdf"
                  className="hidden"
                  onChange={(e) => void handleLogoUpload('dark', e)}
                />
                {c.logoDarkDataUrl || c.logoDarkFileName ? (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0E0E12] p-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {c.logoDarkDataUrl ? (
                        <img
                          src={c.logoDarkDataUrl}
                          alt="Uploaded dark logo preview"
                          className="w-10 h-10 object-contain rounded bg-zinc-950 p-1 border border-white/10 shrink-0"
                        />
                      ) : (
                        <FileText className="w-8 h-8 text-amber-500 shrink-0" />
                      )}
                      <span className="text-xs font-medium text-slate-700 dark:text-zinc-300 truncate">
                        {c.logoDarkFileName || 'logo-dark'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate((prev) => ({
                          ...prev,
                          c15: {
                            ...prev.c15,
                            logoDarkDataUrl: null,
                            logoDarkFileName: '',
                          },
                        }))
                      }
                      aria-label="Remove dark logo"
                      className="ybf-icon-btn h-8 w-8 rounded-lg text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={uploadingSlot === 'dark'}
                    onClick={() => darkLogoRef.current?.click()}
                    data-testid="c15-upload-dark-logo-btn"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 hover:border-amber-500 text-xs font-medium text-slate-600 dark:text-zinc-300 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ImagePlus className="w-4 h-4 text-amber-500" />
                    <span>
                      {uploadingSlot === 'dark'
                        ? 'Processing…'
                        : 'Upload Dark-BG Logo'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </ConditionalPanel>

          {/* Conditional Logo Assistance Notice when No */}
          <ConditionalPanel
            visible={c.hasOfficialLogo === 'no'}
            title="Logo Design Assistance Flagged"
            note="We have tagged custom brand mark & favicon design as an optional add-on in your specification."
            testId="c15-logo-assist-panel"
          >
            <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-zinc-300">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                YouBeeForge will include crisp vector SVG logo concepts (light + dark variants + favicon) in your commercial proposal.
              </span>
            </div>
            <div>
              <FieldLabel
                htmlFor="c15-logo-notes"
                label="Logo Style Ideas or Symbol Preferences"
                optionalTag
              />
              <input
                id="c15-logo-notes"
                data-testid="c15-logo-notes"
                type="text"
                value={c.logoDesignNotes}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c15: { ...prev.c15, logoDesignNotes: val },
                  }));
                }}
                placeholder="e.g., Clean monogram emblem with coastal blue & warm gold accent"
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </ConditionalPanel>
        </div>

        {/* Optional Brand Guidelines, Tagline, Existing Colors & Fonts */}
        <div className="space-y-4 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel
                htmlFor="c15-tagline"
                label="Brand Tagline / Motto"
                optionalTag
              />
              <input
                id="c15-tagline"
                data-testid="c15-tagline"
                type="text"
                value={c.tagline}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c15: { ...prev.c15, tagline: val },
                  }));
                }}
                placeholder="e.g., Trusted Local Travel, Stays & Digital Desk"
                className={FIELD_INPUT_CLASS}
              />
            </div>

            <div>
              <FieldLabel
                htmlFor="c15-guidelines-url"
                label="Brand Guidelines PDF or Link"
                optionalTag
              />
              <div className="flex gap-2">
                <input
                  id="c15-guidelines-url"
                  data-testid="c15-guidelines-url"
                  type="url"
                  value={c.brandGuidelinesUrl}
                  onBlur={() => onTouch('brandGuidelinesUrl')}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((prev) => ({
                      ...prev,
                      c15: { ...prev.c15, brandGuidelinesUrl: val },
                    }));
                  }}
                  placeholder="https://drive.google.com/..."
                  className={`${FIELD_INPUT_CLASS} ${
                    showError('brandGuidelinesUrl')
                      ? FIELD_INPUT_ERROR_CLASS
                      : ''
                  }`}
                />
                <input
                  ref={brandGuideRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.pptx"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      onUpdate((prev) => ({
                        ...prev,
                        c15: { ...prev.c15, brandGuidelinesFileName: f.name },
                      }));
                      onNotify(`Attached guidelines reference: ${f.name}`, 'info');
                    }
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => brandGuideRef.current?.click()}
                  title="Attach Brand Guidelines filename"
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-white/[0.12] bg-slate-100 dark:bg-[#111116] text-xs font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 shrink-0"
                >
                  File
                </button>
              </div>
              {c.brandGuidelinesFileName && (
                <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                  File noted: {c.brandGuidelinesFileName}
                </p>
              )}
              <InlineFieldError message={showError('brandGuidelinesUrl')} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel
                htmlFor="c15-brand-colors"
                label="Existing Brand Colors (if any)"
                optionalTag
              />
              <input
                id="c15-brand-colors"
                data-testid="c15-brand-colors"
                type="text"
                value={c.existingBrandColors}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c15: { ...prev.c15, existingBrandColors: val },
                  }));
                }}
                placeholder="e.g., Deep Navy #0F172A, Warm Sand #D97706"
                className={FIELD_INPUT_CLASS}
              />
            </div>

            <div>
              <FieldLabel
                htmlFor="c15-brand-fonts"
                label="Existing Brand Fonts (if any)"
                optionalTag
              />
              <input
                id="c15-brand-fonts"
                data-testid="c15-brand-fonts"
                type="text"
                value={c.existingBrandFonts}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c15: { ...prev.c15, existingBrandFonts: val },
                  }));
                }}
                placeholder="e.g., Inter, Montserrat, Playfair Display"
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Component 16 — Content & Copy Readiness
  if (activeComponent === 16) {
    const c = data.c16;
    const primaryName = data.c02.fullName.trim();

    const toggleSection = (key: CopySectionKey) => {
      onUpdate((prev) => ({
        ...prev,
        c16: {
          ...prev.c16,
          sectionReadiness: {
            ...prev.c16.sectionReadiness,
            [key]: !prev.c16.sectionReadiness[key],
          },
        },
      }));
    };

    return (
      <div className="space-y-6" data-testid="component-panel-16">
        <div>
          <FieldLabel
            label="Website Text & Copy Readiness"
            required
            glossaryTerm="CMS"
            helperText="Lets us plan content handover or copywriting milestones before launch."
          />
          <SingleSelectCardGrid
            options={COPY_STATUS_OPTIONS}
            value={c.copyStatus}
            onChange={(copyStatus) => {
              onTouch('copyStatus');
              onUpdate((prev) => ({
                ...prev,
                c16: { ...prev.c16, copyStatus },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2"
            testIdPrefix="c16-copy-status"
          />
          <InlineFieldError message={showError('copyStatus')} />
        </div>

        <div>
          <div className="flex items-end justify-between gap-2 mb-1.5 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <FieldLabel
                htmlFor="c16-content-owner"
                label="Content Owner & Final Copy Approver"
                required
              />
            </div>
            {primaryName && (
              <button
                type="button"
                data-testid="c16-copy-primary-btn"
                onClick={() => {
                  onTouch('contentOwnerApprover');
                  onUpdate((prev) => ({
                    ...prev,
                    c16: { ...prev.c16, contentOwnerApprover: primaryName },
                  }));
                }}
                className="mb-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 inline-flex items-center gap-1.5 transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Same as Primary Contact</span>
              </button>
            )}
          </div>
          <input
            id="c16-content-owner"
            data-testid="c16-content-owner"
            type="text"
            value={c.contentOwnerApprover}
            onBlur={() => onTouch('contentOwnerApprover')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c16: { ...prev.c16, contentOwnerApprover: val },
              }));
            }}
            placeholder="e.g., Founder or Marketing Lead"
            className={`${FIELD_INPUT_CLASS} ${
              showError('contentOwnerApprover') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('contentOwnerApprover')} />
        </div>

        <div className="space-y-3">
          <FieldLabel
            label="Section-by-Section Readiness Checklist"
            optionalTag
            helperText="Toggle the sections for which your written text is already drafted."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {COPY_SECTION_ITEMS.map((item) => {
              const ready = Boolean(c.sectionReadiness[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleSection(item.key)}
                  aria-pressed={ready}
                  data-testid={`c16-section-${item.key}`}
                  className={`text-left px-3.5 py-3 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                    ready
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold">
                      {item.label}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-zinc-400">
                      {item.hint}
                    </span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold shrink-0 ${
                      ready
                        ? 'bg-emerald-500 text-black'
                        : 'bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
                    }`}
                  >
                    {ready ? 'Ready' : 'Pending'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Component 17 — [Optional] Media Assets & Photography
  if (activeComponent === 17) {
    const c = data.c17;

    const setAssetStatus = (key: MediaAssetKey, status: MediaAssetReadiness) => {
      onUpdate((prev) => ({
        ...prev,
        c17: {
          ...prev.c17,
          readinessByAsset: {
            ...prev.c17.readinessByAsset,
            [key]: status,
          },
        },
      }));
    };

    return (
      <div className="space-y-5" data-testid="component-panel-17">
        <div className="space-y-3">
          {MEDIA_ASSET_ITEMS.map((item) => {
            const current = c.readinessByAsset[item.key] || 'na';
            return (
              <div
                key={item.key}
                data-testid={`c17-asset-row-${item.key}`}
                className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {item.hint}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {MEDIA_READINESS_CHOICES.map((choice) => {
                    const active = current === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => setAssetStatus(item.key, choice.id)}
                        data-testid={`c17-${item.key}-${choice.id}`}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                          active
                            ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold'
                            : 'border-slate-200 dark:border-white/[0.1] bg-white dark:bg-black text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-white/20'
                        }`}
                      >
                        {choice.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <FieldLabel
            htmlFor="c17-media-notes"
            label="Additional Photography or Visual Notes"
            optionalTag
          />
          <textarea
            id="c17-media-notes"
            data-testid="c17-media-notes"
            rows={2}
            value={c.mediaNotes}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c17: { ...prev.c17, mediaNotes: val },
              }));
            }}
            placeholder="e.g., We will shoot fresh vehicle & hotel room photos next week."
            className={FIELD_TEXTAREA_CLASS}
          />
        </div>
      </div>
    );
  }

  // Component 18 — [Optional] Digital Presence, Social Channels & Shared Drive Repository
  if (activeComponent === 18) {
    const c = data.c18;

    const addDriveRow = () => {
      onUpdate((prev) => ({
        ...prev,
        c18: {
          ...prev.c18,
          sharedDriveLinks: [
            ...prev.c18.sharedDriveLinks,
            {
              id: `drv-${Date.now()}-${prev.c18.sharedDriveLinks.length}`,
              category: 'photos_media',
              url: '',
              note: '',
            },
          ],
        },
      }));
    };

    const removeDriveRow = (id: string) => {
      onUpdate((prev) => ({
        ...prev,
        c18: {
          ...prev.c18,
          sharedDriveLinks: prev.c18.sharedDriveLinks.filter(
            (r) => r.id !== id
          ),
        },
      }));
    };

    const updateDriveRow = (
      id: string,
      patch: Partial<{ category: DriveAssetCategoryId; url: string; note: string }>
    ) => {
      onTouch('sharedDriveLinks');
      onUpdate((prev) => ({
        ...prev,
        c18: {
          ...prev.c18,
          sharedDriveLinks: prev.c18.sharedDriveLinks.map((row) =>
            row.id === id ? { ...row, ...patch } : row
          ),
        },
      }));
    };

    const socialFields: Array<{
      key:
        | 'instagram'
        | 'facebook'
        | 'linkedin'
        | 'youtube'
        | 'xTwitter'
        | 'whatsappBusiness'
        | 'googleBusinessProfile';
      label: string;
      placeholder: string;
    }> = [
      { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourhandle' },
      { key: 'facebook', label: 'Facebook Page', placeholder: 'https://facebook.com/yourpage' },
      { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/yourcompany' },
      { key: 'youtube', label: 'YouTube Channel', placeholder: 'https://youtube.com/@yourchannel' },
      { key: 'xTwitter', label: 'X (Twitter)', placeholder: 'https://x.com/yourhandle' },
      { key: 'whatsappBusiness', label: 'WhatsApp Business Link / Number', placeholder: 'https://wa.me/9198XXXXXXXX or +91 ...' },
      { key: 'googleBusinessProfile', label: 'Google Business Profile / Maps Link', placeholder: 'https://maps.app.goo.gl/...' },
    ];

    return (
      <div className="space-y-6" data-testid="component-panel-18">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-100/80 dark:bg-[#0D0D12] px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-zinc-400">
          <Lock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-900 dark:text-zinc-200">
              Public Profile Links Only:
            </strong>{' '}
            Never enter account passwords or private login credentials here.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {socialFields.map((sf) => (
            <div key={sf.key}>
              <FieldLabel
                htmlFor={`c18-${sf.key}`}
                label={sf.label}
                optionalTag
              />
              <input
                id={`c18-${sf.key}`}
                data-testid={`c18-${sf.key}`}
                type="text"
                value={c[sf.key]}
                onBlur={() => onTouch(sf.key)}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c18: { ...prev.c18, [sf.key]: val },
                  }));
                }}
                placeholder={sf.placeholder}
                className={`${FIELD_INPUT_CLASS} ${
                  showError(sf.key) ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError(sf.key)} />
            </div>
          ))}
        </div>

        {/* Shared Drive Repository */}
        <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-white/[0.07]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <FieldLabel
                label="Google Drive / Dropbox / OneDrive Shared Asset Links"
                optionalTag
                glossaryTerm="Cloud storage"
              />
            </div>
            <button
              type="button"
              onClick={addDriveRow}
              data-testid="c18-add-drive-btn"
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Shared Folder</span>
            </button>
          </div>

          <div
            data-testid="c18-viewer-reminder"
            className="rounded-xl border border-amber-500/30 bg-amber-50/50 dark:bg-[#0E0D0A] px-3.5 py-2.5 flex items-start gap-2 text-[11.5px] text-amber-900 dark:text-amber-200/90"
          >
            <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              <strong>Viewer-Access Reminder:</strong> Set shared folder permissions to{' '}
              <em>&ldquo;Anyone with the link → Viewer&rdquo;</em> so our design team can open your assets without access delays.
            </span>
          </div>

          {c.sharedDriveLinks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/[0.12] p-4 text-xs text-slate-500 dark:text-zinc-500 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span>
                No shared asset links added yet. Click &ldquo;Add Shared Folder&rdquo; to attach Drive, Dropbox, or OneDrive links.
              </span>
            </div>
          ) : (
            <div className="space-y-3" data-testid="c18-drive-list">
              {c.sharedDriveLinks.map((row, idx) => (
                <div
                  key={row.id}
                  className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] p-3.5 space-y-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr_auto] gap-2.5 items-center">
                    <select
                      value={row.category}
                      data-testid={`c18-drive-cat-${idx}`}
                      onChange={(e) =>
                        updateDriveRow(row.id, {
                          category: e.target.value as DriveAssetCategoryId,
                        })
                      }
                      className={`${FIELD_INPUT_CLASS} cursor-pointer`}
                    >
                      {DRIVE_ASSET_CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <input
                      type="url"
                      value={row.url}
                      data-testid={`c18-drive-url-${idx}`}
                      onChange={(e) =>
                        updateDriveRow(row.id, { url: e.target.value })
                      }
                      placeholder="https://drive.google.com/drive/folders/..."
                      className={FIELD_INPUT_CLASS}
                    />

                    <button
                      type="button"
                      onClick={() => removeDriveRow(row.id)}
                      data-testid={`c18-drive-remove-${idx}`}
                      aria-label="Remove drive link"
                      className="ybf-icon-btn h-10 w-10 rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-500 hover:text-rose-500 hover:border-rose-500/40 justify-self-end"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={row.note}
                    data-testid={`c18-drive-note-${idx}`}
                    onChange={(e) =>
                      updateDriveRow(row.id, { note: e.target.value })
                    }
                    placeholder="Optional note (e.g., High-res room photos + tariff PDF)"
                    className={FIELD_INPUT_CLASS}
                  />
                </div>
              ))}
            </div>
          )}
          <InlineFieldError message={errors.sharedDriveLinks} />
        </div>
      </div>
    );
  }

  // Component 19 — Content Rights & Asset Assistance
  const c = data.c19;
  return (
    <div className="space-y-6" data-testid="component-panel-19">
      <div className="space-y-3">
        <FieldLabel
          label="Do you need YouBeeForge assistance creating missing brand or media assets?"
          required
          helperText="Includes curated licensed photography, vector icons, custom graphics, or copy editing."
        />
        <SingleSelectCardGrid
          options={[
            {
              id: 'yes',
              label: 'Yes — Please Assist With Missing Assets',
              description: 'Include licensed media, graphics, or copy refinement',
            },
            {
              id: 'no',
              label: 'No — We Will Supply All Final Assets',
              description: 'Our team provides all final photos, logos & documents',
            },
          ]}
          value={c.needsAssetCreationAssistance}
          onChange={(needsAssetCreationAssistance) => {
            onTouch('needsAssetCreationAssistance');
            onUpdate((prev) => ({
              ...prev,
              c19: { ...prev.c19, needsAssetCreationAssistance },
            }));
          }}
          columnsClass="grid-cols-1 sm:grid-cols-2"
          testIdPrefix="c19-asset-assist"
        />
        <InlineFieldError message={showError('needsAssetCreationAssistance')} />

        <ConditionalPanel
          visible={c.needsAssetCreationAssistance === 'yes'}
          title="Asset Assistance Details"
          testId="c19-assist-details-panel"
        >
          <div>
            <FieldLabel
              htmlFor="c19-assist-details"
              label="Which Assets Should YouBeeForge Prepare?"
              optionalTag
            />
            <textarea
              id="c19-assist-details"
              data-testid="c19-assist-details"
              rows={2}
              value={c.assistanceDetails}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c19: { ...prev.c19, assistanceDetails: val },
                }));
              }}
              placeholder="e.g., Custom hero illustrations, icon set, and cleaned service copy"
              className={FIELD_TEXTAREA_CLASS}
            />
          </div>
        </ConditionalPanel>
      </div>

      {/* Mandatory Content Rights & License Confirmation */}
      <div
        className={`rounded-xl border p-4 sm:p-5 transition-colors ${
          c.rightsConfirmed
            ? 'border-emerald-500/45 bg-emerald-500/[0.08]'
            : showError('rightsConfirmed')
            ? 'border-rose-500 bg-rose-500/[0.06]'
            : 'border-slate-300 dark:border-white/[0.12] bg-slate-50/80 dark:bg-[#0B0B0E]'
        }`}
      >
        <label className="flex items-start gap-3.5 cursor-pointer">
          <button
            type="button"
            role="checkbox"
            aria-checked={c.rightsConfirmed}
            data-testid="c19-rights-checkbox"
            onClick={() => {
              onTouch('rightsConfirmed');
              onUpdate((prev) => ({
                ...prev,
                c19: { ...prev.c19, rightsConfirmed: !prev.c19.rightsConfirmed },
              }));
            }}
            className={`w-5 h-5 mt-0.5 rounded-md border inline-flex items-center justify-center shrink-0 transition-colors ${
              c.rightsConfirmed
                ? 'bg-emerald-500 border-emerald-500 text-black'
                : 'border-slate-400 dark:border-white/30 bg-white dark:bg-black'
            }`}
          >
            {c.rightsConfirmed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </button>
          <span className="space-y-1">
            <span className="flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                Mandatory Content Rights & Licensing Declaration{' '}
                <span className="text-amber-500">*</span>
              </span>
            </span>
            <span className="block text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              I confirm that our organization owns or holds valid commercial permissions and licenses for all logos, photography, videos, fonts, copy, and third-party materials supplied for this website project.
            </span>
          </span>
        </label>
        <InlineFieldError message={showError('rightsConfirmed')} />
      </div>
    </div>
  );
};
