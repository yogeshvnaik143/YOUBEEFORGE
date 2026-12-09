import React from 'react';
import { Check, Lock, ShieldAlert } from 'lucide-react';
import {
  ADMIN_CAPABILITY_OPTIONS,
  AUTH_METHOD_OPTIONS,
  CLOUD_STORAGE_NEEDS_OPTIONS,
  CONTENT_MANAGER_OPTIONS,
  DATABASE_DATA_TYPE_OPTIONS,
  PLATFORM_PREFERENCE_OPTIONS,
  REALTIME_SYNC_OPTIONS,
  REPORT_EXPORT_FORMATS,
  THIRD_PARTY_INTEGRATION_OPTIONS,
  USER_ROLE_OPTIONS,
} from '../../../data/discoveryPass3Options';
import type {
  AdminCapabilityId,
  AuthMethodId,
  DatabaseDataTypeId,
  DiscoveryIntakeData,
  ReportExportFormatId,
  ThirdPartyIntegrationId,
  UserRoleId,
} from '../../../types/discovery';
import { GlossaryTooltip } from '../GlossaryTooltip';
import {
  ConditionalPanel,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_ERROR_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step08ComponentProps {
  activeComponent: 31 | 32 | 33 | 34 | 35 | 36;
  data: DiscoveryIntakeData;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
}

export const Step08BackendComponents: React.FC<Step08ComponentProps> = ({
  activeComponent,
  data,
  errors,
  touched,
  onTouch,
  onUpdate,
}) => {
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);

  // Component 31 — [Mandatory] Platform, Technology Stack & CMS
  if (activeComponent === 31) {
    const c = data.c31;
    return (
      <div className="space-y-6" data-testid="component-panel-31">
        <div>
          <FieldLabel
            label="Platform / Technology Preference"
            optional
            hint="If you have no strong preference, leave 'Recommend Best Fit' selected."
          />
          <SingleSelectCardGrid
            options={PLATFORM_PREFERENCE_OPTIONS}
            value={c.platformPreference}
            columns={2}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c31: { ...prev.c31, platformPreference: val },
              }))
            }
          />
        </div>

        <div>
          <FieldLabel
            label="Frontend / Backend Constraints or Existing Stack"
            optional
            htmlFor="c31-tech-constraints"
            hint="Note any mandatory languages, corporate IT policies, or frameworks your internal team prefers."
          />
          <input
            id="c31-tech-constraints"
            type="text"
            value={c.techStackConstraints}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c31: { ...prev.c31, techStackConstraints: e.target.value },
              }))
            }
            placeholder="e.g., Must run on React/Node.js, or integrate with existing PostgreSQL..."
            data-testid="c31-tech-constraints"
            className={FIELD_INPUT_CLASS}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Is a Content Management System (CMS) Required?
            </span>
            <span className="text-amber-500 font-bold text-xs">*</span>
            <GlossaryTooltip term="CMS" />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            Select Yes if your team wants a login dashboard to edit text, photos, packages, or blogs directly.
          </p>
          <SingleSelectCardGrid
            options={[
              {
                id: 'yes',
                label: 'Yes — CMS Editing Dashboard Needed',
                description: 'Enable self-service editing of pages, tariffs, products, or posts',
              },
              {
                id: 'no',
                label: 'No — Static / Managed Updates Only',
                description: 'Faster lean build; updates handled by developer when needed',
              },
            ]}
            value={c.cmsRequired}
            columns={2}
            onChange={(val) => {
              onTouch('cmsRequired');
              onUpdate((prev) => ({
                ...prev,
                c31: { ...prev.c31, cmsRequired: val },
              }));
            }}
          />
          <InlineFieldError message={showError('cmsRequired')} />
        </div>

        <div>
          <FieldLabel
            label="Who Manages Post-Launch Content?"
            required
            hint="Helps us calibrate editorial simplicity and staff handover training."
          />
          <SingleSelectCardGrid
            options={CONTENT_MANAGER_OPTIONS}
            value={c.contentManager}
            columns={3}
            onChange={(val) => {
              onTouch('contentManager');
              onUpdate((prev) => ({
                ...prev,
                c31: { ...prev.c31, contentManager: val },
              }));
            }}
          />
          <InlineFieldError message={showError('contentManager')} />
        </div>
      </div>
    );
  }

  // Component 32 — [Optional] Database, Data Types & Cloud Storage
  if (activeComponent === 32) {
    const c = data.c32;

    const toggleDataType = (id: DatabaseDataTypeId) => {
      onUpdate((prev) => {
        const exists = prev.c32.dataTypes.includes(id);
        return {
          ...prev,
          c32: {
            ...prev.c32,
            dataTypes: exists
              ? prev.c32.dataTypes.filter((item) => item !== id)
              : [...prev.c32.dataTypes, id],
          },
        };
      });
    };

    return (
      <div className="space-y-6" data-testid="component-panel-32">
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Expected Structured Data Types
            </span>
            <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
              Optional
            </span>
            <GlossaryTooltip term="Database" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DATABASE_DATA_TYPE_OPTIONS.map((opt) => {
              const selected = c.dataTypes.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleDataType(opt.id)}
                  aria-pressed={selected}
                  data-testid={`c32-datatype-${opt.id}`}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                    selected
                      ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {opt.label}
                    </div>
                    {opt.description && (
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                        {opt.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-amber-500 border-amber-500 text-black'
                        : 'border-slate-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>

          <ConditionalPanel active={c.dataTypes.includes('other')}>
            <FieldLabel label="Describe Other Structured Records" optional htmlFor="c32-other-data" />
            <input
              id="c32-other-data"
              type="text"
              value={c.otherDataTypeNote}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c32: { ...prev.c32, otherDataTypeNote: e.target.value },
                }))
              }
              placeholder="e.g., Insurance renewal schedules, vehicle fleet maintenance logs..."
              data-testid="c32-other-data"
              className={FIELD_INPUT_CLASS}
            />
          </ConditionalPanel>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Cloud File Storage Needs
            </span>
            <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
              Optional
            </span>
            <GlossaryTooltip term="Cloud storage" />
          </div>
          <SingleSelectCardGrid
            options={CLOUD_STORAGE_NEEDS_OPTIONS}
            value={c.cloudStorageNeed}
            columns={2}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c32: { ...prev.c32, cloudStorageNeed: val },
              }))
            }
          />
        </div>

        <div>
          <FieldLabel
            label="Expected Record Volume & 12-Month Growth"
            optional
            htmlFor="c32-volume-growth"
            hint="Approximate monthly enquiries, orders, or stored files."
          />
          <input
            id="c32-volume-growth"
            type="text"
            value={c.expectedVolumeGrowth}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c32: { ...prev.c32, expectedVolumeGrowth: e.target.value },
              }))
            }
            placeholder="e.g., ~200 enquiries/month now, scaling to 1,000+ records in Year 1"
            data-testid="c32-volume-growth"
            className={FIELD_INPUT_CLASS}
          />
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() =>
              onUpdate((prev) => ({
                ...prev,
                c32: {
                  ...prev.c32,
                  hasLegacyMigration: !prev.c32.hasLegacyMigration,
                },
              }))
            }
            aria-pressed={c.hasLegacyMigration}
            data-testid="c32-legacy-migration-toggle"
            className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
              c.hasLegacyMigration
                ? 'bg-amber-500/12 border-amber-500'
                : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
            }`}
          >
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Legacy Data Migration Required
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Check this if existing spreadsheets, WordPress databases, or CRM records must be imported.
              </p>
            </div>
            <span
              className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                c.hasLegacyMigration
                  ? 'bg-amber-500 border-amber-500 text-black'
                  : 'border-slate-300 dark:border-zinc-700'
              }`}
            >
              {c.hasLegacyMigration && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
          </button>

          <ConditionalPanel active={c.hasLegacyMigration}>
            <FieldLabel
              label="Legacy Data Source & Format Notes"
              optional
              htmlFor="c32-migration-notes"
            />
            <textarea
              id="c32-migration-notes"
              rows={3}
              value={c.legacyMigrationNotes}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c32: { ...prev.c32, legacyMigrationNotes: e.target.value },
                }))
              }
              placeholder="e.g., 850 customer records in Excel + 45 WordPress blog posts to migrate cleanly..."
              data-testid="c32-migration-notes"
              className={FIELD_TEXTAREA_CLASS}
            />
          </ConditionalPanel>
        </div>
      </div>
    );
  }

  // Component 33 — [Mandatory] User Authentication, Roles & Permissions
  if (activeComponent === 33) {
    const c = data.c33;

    const toggleAuthMethod = (id: AuthMethodId) => {
      onTouch('authMethods');
      onUpdate((prev) => {
        const exists = prev.c33.authMethods.includes(id);
        return {
          ...prev,
          c33: {
            ...prev.c33,
            authMethods: exists
              ? prev.c33.authMethods.filter((m) => m !== id)
              : [...prev.c33.authMethods, id],
          },
        };
      });
    };

    const toggleRole = (id: UserRoleId) => {
      onTouch('userRoles');
      onUpdate((prev) => {
        const exists = prev.c33.userRoles.includes(id);
        return {
          ...prev,
          c33: {
            ...prev.c33,
            userRoles: exists
              ? prev.c33.userRoles.filter((r) => r !== id)
              : [...prev.c33.userRoles, id],
          },
        };
      });
    };

    return (
      <div className="space-y-6" data-testid="component-panel-33">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Is User Login / Account Authentication Required?
            </span>
            <span className="text-amber-500 font-bold text-xs">*</span>
            <GlossaryTooltip term="Authentication" />
          </div>
          <SingleSelectCardGrid
            options={[
              {
                id: 'yes',
                label: 'Yes — User Login & Accounts Needed',
                description: 'Customers, staff, vendors, or members sign in to access features',
              },
              {
                id: 'no',
                label: 'No — Public Website Only (No User Login)',
                description: 'All pages are open to visitors; only optional internal admin panel',
              },
            ]}
            value={c.loginRequired}
            columns={2}
            onChange={(val) => {
              onTouch('loginRequired');
              onUpdate((prev) => ({
                ...prev,
                c33: { ...prev.c33, loginRequired: val },
              }));
            }}
          />
          <InlineFieldError message={showError('loginRequired')} />
        </div>

        <ConditionalPanel active={c.loginRequired === 'yes'}>
          <div className="space-y-5">
            {/* Auth Methods */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  Sign-In / Authentication Methods
                </span>
                <span className="text-amber-500 font-bold text-xs">*</span>
                <GlossaryTooltip term="MFA" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {AUTH_METHOD_OPTIONS.map((opt) => {
                  const selected = c.authMethods.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleAuthMethod(opt.id)}
                      aria-pressed={selected}
                      data-testid={`c33-auth-${opt.id}`}
                      className={`px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between gap-2 ${
                        selected
                          ? 'bg-amber-500/12 border-amber-500 text-amber-800 dark:text-amber-200'
                          : 'bg-white dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              <InlineFieldError message={showError('authMethods')} />
            </div>

            {/* User Roles */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  User Roles Required
                </span>
                <span className="text-amber-500 font-bold text-xs">*</span>
                <GlossaryTooltip term="Role-based access" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {USER_ROLE_OPTIONS.map((opt) => {
                  const selected = c.userRoles.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleRole(opt.id)}
                      aria-pressed={selected}
                      data-testid={`c33-role-${opt.id}`}
                      className={`px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between gap-1.5 ${
                        selected
                          ? 'bg-amber-500/12 border-amber-500 text-amber-800 dark:text-amber-200'
                          : 'bg-white dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {selected && <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              <InlineFieldError message={showError('userRoles')} />

              {c.userRoles.includes('custom') && (
                <input
                  type="text"
                  value={c.customRoleNames}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      c33: { ...prev.c33, customRoleNames: e.target.value },
                    }))
                  }
                  placeholder="Specify custom role names (e.g., Fleet Dispatcher, Insurance Advisor)..."
                  data-testid="c33-custom-roles"
                  className={`${FIELD_INPUT_CLASS} mt-2`}
                />
              )}
            </div>

            {/* Individual User Dashboards toggle */}
            <button
              type="button"
              onClick={() =>
                onUpdate((prev) => ({
                  ...prev,
                  c33: {
                    ...prev.c33,
                    needsIndividualDashboards: !prev.c33.needsIndividualDashboards,
                  },
                }))
              }
              aria-pressed={c.needsIndividualDashboards}
              data-testid="c33-individual-dashboards-toggle"
              className={`w-full p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
                c.needsIndividualDashboards
                  ? 'bg-amber-500/12 border-amber-500'
                  : 'bg-white dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
              }`}
            >
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Individual User / Client Dashboards
                </div>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                  Each signed-in user gets a private workspace for orders, bookings, or documents.
                </p>
              </div>
              <span
                className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                  c.needsIndividualDashboards
                    ? 'bg-amber-500 border-amber-500 text-black'
                    : 'border-slate-300 dark:border-zinc-700'
                }`}
              >
                {c.needsIndividualDashboards && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </span>
            </button>

            {/* Role Permissions Notes */}
            <div>
              <FieldLabel
                label="Role-Based Permission Rules"
                optional
                htmlFor="c33-role-notes"
                hint="Briefly outline what each role can view, edit, or approve."
              />
              <textarea
                id="c33-role-notes"
                rows={3}
                value={c.rolePermissionsNotes}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c33: { ...prev.c33, rolePermissionsNotes: e.target.value },
                  }))
                }
                placeholder="e.g., Staff can update booking status; only Admin can issue refunds or delete records."
                data-testid="c33-role-notes"
                className={FIELD_TEXTAREA_CLASS}
              />
            </div>
          </div>
        </ConditionalPanel>
      </div>
    );
  }

  // Component 34 — [Mandatory] Admin Panel & Dashboard Capabilities
  if (activeComponent === 34) {
    const c = data.c34;

    const toggleCapability = (id: AdminCapabilityId) => {
      onTouch('adminCapabilities');
      onUpdate((prev) => {
        const exists = prev.c34.adminCapabilities.includes(id);
        return {
          ...prev,
          c34: {
            ...prev.c34,
            adminCapabilities: exists
              ? prev.c34.adminCapabilities.filter((item) => item !== id)
              : [...prev.c34.adminCapabilities, id],
          },
        };
      });
    };

    const toggleReportFormat = (id: ReportExportFormatId) => {
      onUpdate((prev) => {
        const exists = prev.c34.reportExportFormats.includes(id);
        return {
          ...prev,
          c34: {
            ...prev.c34,
            reportExportFormats: exists
              ? prev.c34.reportExportFormats.filter((item) => item !== id)
              : [...prev.c34.reportExportFormats, id],
          },
        };
      });
    };

    return (
      <div className="space-y-6" data-testid="component-panel-34">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <FieldLabel
              label="Required Admin Panel Capabilities"
              required
              hint="Select all internal management tools your staff needs after launch."
            />
            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 tabular-nums shrink-0">
              {c.adminCapabilities.length} Selected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ADMIN_CAPABILITY_OPTIONS.map((opt) => {
              const selected = c.adminCapabilities.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleCapability(opt.id)}
                  aria-pressed={selected}
                  data-testid={`c34-cap-${opt.id}`}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                    selected
                      ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                      {opt.label}
                    </div>
                    {opt.description && (
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                        {opt.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-amber-500 border-amber-500 text-black'
                        : 'border-slate-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
          <InlineFieldError message={showError('adminCapabilities')} />
        </div>

        {/* Downloadable Reports */}
        <div className="space-y-2">
          <FieldLabel
            label="Downloadable Report Formats"
            optional
            hint="Choose export formats needed for accounting, reviews, or operations."
          />
          <div className="flex flex-wrap gap-2">
            {REPORT_EXPORT_FORMATS.map((fmt) => {
              const selected = c.reportExportFormats.includes(fmt.id);
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => toggleReportFormat(fmt.id)}
                  aria-pressed={selected}
                  data-testid={`c34-export-${fmt.id}`}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
                    selected
                      ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                      : 'bg-slate-50 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 text-amber-500" />}
                  <span>{fmt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Approval Workflows + Audit Logs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() =>
              onUpdate((prev) => ({
                ...prev,
                c34: {
                  ...prev.c34,
                  needsApprovalWorkflows: !prev.c34.needsApprovalWorkflows,
                },
              }))
            }
            aria-pressed={c.needsApprovalWorkflows}
            data-testid="c34-approval-workflows-toggle"
            className={`p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
              c.needsApprovalWorkflows
                ? 'bg-amber-500/12 border-amber-500'
                : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
            }`}
          >
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Multi-Step Approval Workflows
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Require manager sign-off before publishing content, quotes, or payouts.
              </p>
            </div>
            <span
              className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                c.needsApprovalWorkflows
                  ? 'bg-amber-500 border-amber-500 text-black'
                  : 'border-slate-300 dark:border-zinc-700'
              }`}
            >
              {c.needsApprovalWorkflows && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdate((prev) => ({
                ...prev,
                c34: { ...prev.c34, needsAuditLogs: !prev.c34.needsAuditLogs },
              }))
            }
            aria-pressed={c.needsAuditLogs}
            data-testid="c34-audit-logs-toggle"
            className={`p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
              c.needsAuditLogs
                ? 'bg-amber-500/12 border-amber-500'
                : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
            }`}
          >
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Administrative Audit Logs
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Keep an immutable trail of who edited prices, bookings, or user roles.
              </p>
            </div>
            <span
              className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                c.needsAuditLogs
                  ? 'bg-amber-500 border-amber-500 text-black'
                  : 'border-slate-300 dark:border-zinc-700'
              }`}
            >
              {c.needsAuditLogs && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
          </button>
        </div>

        <ConditionalPanel active={c.needsApprovalWorkflows}>
          <FieldLabel label="Approval Workflow Details" optional htmlFor="c34-approval-notes" />
          <input
            id="c34-approval-notes"
            type="text"
            value={c.approvalWorkflowNotes}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c34: { ...prev.c34, approvalWorkflowNotes: e.target.value },
              }))
            }
            placeholder="e.g., Staff drafts quote -> Manager approves -> PDF sent to customer"
            data-testid="c34-approval-notes"
            className={FIELD_INPUT_CLASS}
          />
        </ConditionalPanel>
      </div>
    );
  }

  // Component 35 — [Optional] Third-Party Integrations & Gateways
  if (activeComponent === 35) {
    const c = data.c35;

    const toggleIntegration = (id: ThirdPartyIntegrationId) => {
      onUpdate((prev) => {
        const exists = prev.c35.selectedIntegrations.includes(id);
        return {
          ...prev,
          c35: {
            ...prev.c35,
            selectedIntegrations: exists
              ? prev.c35.selectedIntegrations.filter((item) => item !== id)
              : [...prev.c35.selectedIntegrations, id],
          },
        };
      });
    };

    const setProvider = (id: ThirdPartyIntegrationId, value: string) => {
      onUpdate((prev) => ({
        ...prev,
        c35: {
          ...prev.c35,
          providerByIntegration: {
            ...prev.c35.providerByIntegration,
            [id]: value,
          },
        },
      }));
    };

    const hasPaymentGateway = c.selectedIntegrations.includes('payment_gateway');

    return (
      <div className="space-y-6" data-testid="component-panel-35">
        {/* Inline Security Badge */}
        <div
          data-testid="c35-no-secrets-badge"
          className="px-4 py-3 rounded-xl border border-amber-500/40 bg-amber-500/[0.08] flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300"
        >
          <Lock className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="font-semibold">
            Never enter live API secrets or passwords.
          </span>
          <span className="text-slate-600 dark:text-zinc-400">
            List only provider names here; keys are configured securely during onboarding.
          </span>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Select Third-Party Services &amp; Gateways
            </span>
            <GlossaryTooltip term="API" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {THIRD_PARTY_INTEGRATION_OPTIONS.map((opt) => {
              const selected = c.selectedIntegrations.includes(opt.id);
              return (
                <div
                  key={opt.id}
                  className={`p-3 rounded-xl border transition-all space-y-2.5 ${
                    selected
                      ? 'bg-amber-500/[0.07] border-amber-500/70'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleIntegration(opt.id)}
                    aria-pressed={selected}
                    data-testid={`c35-int-${opt.id}`}
                    className="w-full text-left flex items-start justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {opt.label}
                      </div>
                      {opt.description && (
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                          {opt.description}
                        </p>
                      )}
                    </div>
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                        selected
                          ? 'bg-amber-500 border-amber-500 text-black'
                          : 'border-slate-300 dark:border-zinc-700'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </button>

                  {selected && (
                    <input
                      type="text"
                      value={c.providerByIntegration[opt.id] || ''}
                      onChange={(e) => setProvider(opt.id, e.target.value)}
                      placeholder={`Preferred ${opt.label} provider (name only)...`}
                      data-testid={`c35-provider-${opt.id}`}
                      className={FIELD_INPUT_CLASS}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Conditional Payment Gateway Details */}
        <ConditionalPanel active={hasPaymentGateway}>
          <div className="space-y-4" data-testid="c35-payment-details-panel">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Payment Gateway Requirements
            </div>
            <div>
              <FieldLabel
                label="Supported Currencies"
                optional
                htmlFor="c35-currencies"
              />
              <input
                id="c35-currencies"
                type="text"
                value={c.paymentCurrencies}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c35: { ...prev.c35, paymentCurrencies: e.target.value },
                  }))
                }
                placeholder="e.g., INR (UPI / Cards / NetBanking), USD"
                data-testid="c35-currencies"
                className={FIELD_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onUpdate((prev) => ({
                    ...prev,
                    c35: {
                      ...prev.c35,
                      paymentRecurringNeeded: !prev.c35.paymentRecurringNeeded,
                    },
                  }))
                }
                aria-pressed={c.paymentRecurringNeeded}
                data-testid="c35-recurring-toggle"
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-semibold ${
                  c.paymentRecurringNeeded
                    ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-200'
                    : 'bg-white dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] text-slate-700 dark:text-zinc-300'
                }`}
              >
                <span>Recurring Subscriptions / Auto-Pay</span>
                {c.paymentRecurringNeeded && <Check className="w-3.5 h-3.5 text-amber-500" />}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdate((prev) => ({
                    ...prev,
                    c35: {
                      ...prev.c35,
                      paymentRefundWorkflowNeeded: !prev.c35.paymentRefundWorkflowNeeded,
                    },
                  }))
                }
                aria-pressed={c.paymentRefundWorkflowNeeded}
                data-testid="c35-refund-toggle"
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-semibold ${
                  c.paymentRefundWorkflowNeeded
                    ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-200'
                    : 'bg-white dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] text-slate-700 dark:text-zinc-300'
                }`}
              >
                <span>Refund / Cancellation Workflow</span>
                {c.paymentRefundWorkflowNeeded && (
                  <Check className="w-3.5 h-3.5 text-amber-500" />
                )}
              </button>
            </div>
          </div>
        </ConditionalPanel>

        <div>
          <FieldLabel
            label="Additional Integration Notes"
            optional
            htmlFor="c35-int-notes"
          />
          <textarea
            id="c35-int-notes"
            rows={2}
            value={c.integrationNotes}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c35: { ...prev.c35, integrationNotes: e.target.value },
              }))
            }
            placeholder="Any existing merchant accounts or vendor timelines to coordinate with..."
            data-testid="c35-int-notes"
            className={FIELD_TEXTAREA_CLASS}
          />
        </div>
      </div>
    );
  }

  // Component 36 — [Mandatory] External APIs, Webhooks & Real-Time Sync
  const c = data.c36;
  return (
    <div className="space-y-6" data-testid="component-panel-36">
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
            Is External API Connectivity Required?
          </span>
          <span className="text-amber-500 font-bold text-xs">*</span>
          <GlossaryTooltip term="API" />
        </div>
        <SingleSelectCardGrid
          options={[
            {
              id: 'yes',
              label: 'Yes — Connect to External / Partner APIs',
              description: 'Exchange data with third-party software, ERPs, or live inventory feeds',
            },
            {
              id: 'no',
              label: 'No — Standalone Platform Only',
              description: 'Self-contained database and backend without external API feeds',
            },
          ]}
          value={c.externalApiRequired}
          columns={2}
          onChange={(val) => {
            onTouch('externalApiRequired');
            onUpdate((prev) => ({
              ...prev,
              c36: { ...prev.c36, externalApiRequired: val },
            }));
          }}
        />
        <InlineFieldError message={showError('externalApiRequired')} />

        <ConditionalPanel active={c.externalApiRequired === 'yes'}>
          <div className="space-y-2">
            <FieldLabel
              label="External API Provider / Documentation URL"
              required
              htmlFor="c36-api-docs"
              hint="Share the provider name or public API docs URL (never share private keys)."
            />
            <input
              id="c36-api-docs"
              type="text"
              value={c.externalApiProviderDocs}
              onBlur={() => onTouch('externalApiProviderDocs')}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c36: { ...prev.c36, externalApiProviderDocs: e.target.value },
                }))
              }
              placeholder="e.g., Zoho Books API — https://www.zoho.com/books/api/v3/"
              data-testid="c36-api-docs"
              className={
                showError('externalApiProviderDocs')
                  ? FIELD_INPUT_ERROR_CLASS
                  : FIELD_INPUT_CLASS
              }
            />
            <InlineFieldError message={showError('externalApiProviderDocs')} />
            <div className="flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Keep API tokens and client secrets out of this intake form.</span>
            </div>
          </div>
        </ConditionalPanel>
      </div>

      {/* Optional Webhook Events */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <label
            htmlFor="c36-webhooks"
            className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
          >
            Webhook Events / Automated Triggers
          </label>
          <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
            Optional
          </span>
          <GlossaryTooltip term="Webhook" />
        </div>
        <input
          id="c36-webhooks"
          type="text"
          value={c.webhookEvents}
          onChange={(e) =>
            onUpdate((prev) => ({
              ...prev,
              c36: { ...prev.c36, webhookEvents: e.target.value },
            }))
          }
          placeholder="e.g., Trigger WhatsApp alert on new booking, push invoice to Google Sheets..."
          data-testid="c36-webhooks"
          className={FIELD_INPUT_CLASS}
        />
      </div>

      {/* Real-Time Multi-Device Sync */}
      <div>
        <FieldLabel
          label="Real-Time & Multi-Device Sync Expectations"
          optional
          hint="Choose how quickly changes should appear across devices."
        />
        <SingleSelectCardGrid
          options={REALTIME_SYNC_OPTIONS}
          value={c.realtimeSyncNeed}
          columns={2}
          onChange={(val) =>
            onUpdate((prev) => ({
              ...prev,
              c36: { ...prev.c36, realtimeSyncNeed: val },
            }))
          }
        />
      </div>

      {/* Live Chat / Notifications */}
      <div>
        <FieldLabel
          label="Live Chat or Instant Notification Requirements"
          optional
          htmlFor="c36-notifications"
        />
        <textarea
          id="c36-notifications"
          rows={2}
          value={c.liveChatOrNotificationsNotes}
          onChange={(e) =>
            onUpdate((prev) => ({
              ...prev,
              c36: { ...prev.c36, liveChatOrNotificationsNotes: e.target.value },
            }))
          }
          placeholder="e.g., Instant WhatsApp/email alert on enquiry submission; no live chat widget needed..."
          data-testid="c36-notifications"
          className={FIELD_TEXTAREA_CLASS}
        />
      </div>
    </div>
  );
};
