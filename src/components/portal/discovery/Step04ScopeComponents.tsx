import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  MoreHorizontal,
  Sliders,
} from 'lucide-react';
import {
  FEATURE_PRIORITY_OPTIONS,
  FUNCTIONAL_MODULES_CATALOG,
  MODULE_GROUP_LABELS,
  SITE_SCOPE_OPTIONS,
  SOLUTION_CATEGORY_OPTIONS,
  getModuleById,
  getPrimaryModuleGroupForSolution,
  getSolutionCategoryLabel,
} from '../../../data/discoveryPass2Options';
import type {
  DiscoveryIntakeData,
  FeaturePriorityLevel,
  FunctionalModuleCategoryId,
  ModulePrioritySpec,
} from '../../../types/discovery';
import {
  ConditionalPanel,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_ERROR_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step04ComponentProps {
  activeComponent: 11 | 12 | 13 | 14;
  data: DiscoveryIntakeData;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
  onJumpToComponent: (id: number) => void;
}

const ALL_MODULE_GROUPS: FunctionalModuleCategoryId[] = [
  'business_marketing',
  'ecommerce',
  'booking_reservations',
  'education_lms',
  'portals_apps',
  'publishing_community',
];

const DEFAULT_PRIORITY_SPEC: ModulePrioritySpec = {
  priority: 'must_have',
  intendedRole: 'Customer / Visitor',
  acceptanceBehavior: '',
};

export const Step04ScopeComponents: React.FC<Step04ComponentProps> = ({
  activeComponent,
  data,
  errors,
  touched,
  onTouch,
  onUpdate,
  onJumpToComponent,
}) => {
  const [showMoreModules, setShowMoreModules] = useState(false);
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);

  // Component 11 — Industry Vertical & Solution Category
  if (activeComponent === 11) {
    const c = data.c11;
    return (
      <div className="space-y-6" data-testid="component-panel-11">
        <div>
          <FieldLabel
            label="Primary Solution Category"
            required
            helperText="Your selection automatically tailors the recommended functional modules in the next step."
          />
          <SingleSelectCardGrid
            options={SOLUTION_CATEGORY_OPTIONS.map((opt) => ({
              id: opt.id,
              label: opt.label,
              description: opt.description,
            }))}
            value={c.solutionCategory}
            onChange={(solutionCategory) => {
              onTouch('solutionCategory');
              onUpdate((prev) => ({
                ...prev,
                c11: { ...prev.c11, solutionCategory },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            testIdPrefix="c11-solution"
          />
          <InlineFieldError message={showError('solutionCategory')} />

          <ConditionalPanel
            visible={c.solutionCategory === 'other'}
            title="Custom Solution Description"
            testId="c11-solution-other-panel"
          >
            <div>
              <FieldLabel
                htmlFor="c11-solution-other"
                label="Describe Your Solution Category"
                required
              />
              <input
                id="c11-solution-other"
                data-testid="c11-solution-other"
                type="text"
                value={c.solutionCategoryOther}
                onBlur={() => onTouch('solutionCategoryOther')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c11: { ...prev.c11, solutionCategoryOther: val },
                  }));
                }}
                placeholder="e.g., Hybrid Travel Desk + Insurance + Digital Point Hub"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('solutionCategoryOther')
                    ? FIELD_INPUT_ERROR_CLASS
                    : ''
                }`}
              />
              <InlineFieldError message={showError('solutionCategoryOther')} />
            </div>
          </ConditionalPanel>
        </div>

        {/* Site Scope Toggle */}
        <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]">
          <FieldLabel
            label="Site Architecture Scope"
            required
            helperText="Indicate whether this is a single unified website or spans multiple sites, brands, or tenant workspaces."
          />
          <SingleSelectCardGrid
            options={SITE_SCOPE_OPTIONS}
            value={c.siteScope}
            onChange={(siteScope) => {
              onTouch('siteScope');
              onUpdate((prev) => ({
                ...prev,
                c11: { ...prev.c11, siteScope },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            testIdPrefix="c11-site-scope"
          />
          <InlineFieldError message={showError('siteScope')} />

          <ConditionalPanel
            visible={c.siteScope !== 'single_site'}
            title="Multi-Site / Multi-Brand Context"
            testId="c11-multiscope-panel"
          >
            <div>
              <FieldLabel
                htmlFor="c11-scope-notes"
                label="Describe Branches, Sub-Brands, or Tenant Structure"
                optionalTag
              />
              <textarea
                id="c11-scope-notes"
                data-testid="c11-scope-notes"
                rows={2}
                value={c.siteScopeNotes}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c11: { ...prev.c11, siteScopeNotes: val },
                  }));
                }}
                placeholder="e.g., 1 parent brand with 4 vertical microsites sharing one admin panel."
                className={FIELD_TEXTAREA_CLASS}
              />
            </div>
          </ConditionalPanel>
        </div>
      </div>
    );
  }

  // Component 12 — Dynamic Functional Modules
  if (activeComponent === 12) {
    const c = data.c12;
    const primaryGroup = getPrimaryModuleGroupForSolution(
      data.c11.solutionCategory
    );
    const solutionLabel = getSolutionCategoryLabel(
      data.c11.solutionCategory,
      data.c11.solutionCategoryOther
    );

    const primaryModules = FUNCTIONAL_MODULES_CATALOG.filter(
      (m) => m.group === primaryGroup
    );
    const otherGroups = ALL_MODULE_GROUPS.filter((g) => g !== primaryGroup);

    const extraSelectedCount = c.selectedModules.filter((id) => {
      const mod = getModuleById(id);
      return mod && mod.group !== primaryGroup;
    }).length;

    const toggleModule = (moduleId: string) => {
      onTouch('selectedModules');
      onUpdate((prev) => {
        const exists = prev.c12.selectedModules.includes(moduleId);
        const nextSelected = exists
          ? prev.c12.selectedModules.filter((id) => id !== moduleId)
          : [...prev.c12.selectedModules, moduleId];
        return {
          ...prev,
          c12: { ...prev.c12, selectedModules: nextSelected },
        };
      });
    };

    const renderModuleGrid = (modules: typeof FUNCTIONAL_MODULES_CATALOG) => (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {modules.map((mod) => {
          const active = c.selectedModules.includes(mod.id);
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => toggleModule(mod.id)}
              aria-pressed={active}
              data-testid={`c12-module-${mod.id}`}
              className={`text-left px-4 py-3 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                active
                  ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/[0.12] text-slate-900 dark:text-white shadow-[0_0_0_1px_rgba(245,158,11,0.3)]'
                  : 'border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <span className="min-w-0">
                <span className="block text-xs sm:text-[13px] font-semibold leading-snug">
                  {mod.label}
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                  {mod.description}
                </span>
              </span>
              <span
                className={`w-5 h-5 rounded-md border inline-flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  active
                    ? 'bg-amber-500 border-amber-500 text-black'
                    : 'border-slate-300 dark:border-white/20 bg-white dark:bg-black'
                }`}
              >
                {active && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
            </button>
          );
        })}
      </div>
    );

    return (
      <div className="space-y-6" data-testid="component-panel-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
              Recommended for {solutionLabel} ({MODULE_GROUP_LABELS[primaryGroup]})
            </div>
            <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
              Select at least one functional module. Expand cross-category modules below if your platform combines multiple capabilities.
            </p>
          </div>
          <span
            data-testid="c12-selected-count"
            className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/12 border border-amber-500/35 text-amber-700 dark:text-amber-300 tabular-nums"
          >
            {c.selectedModules.length} Selected
          </span>
        </div>

        {renderModuleGrid(primaryModules)}
        <InlineFieldError message={showError('selectedModules')} />

        {/* Expandable ••• More Modules Drawer */}
        <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.07] space-y-4">
          <button
            type="button"
            onClick={() => setShowMoreModules((prev) => !prev)}
            data-testid="c12-more-modules-toggle"
            aria-expanded={showMoreModules}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.12] bg-slate-100/80 dark:bg-[#0E0E12] hover:border-amber-500/50 text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-zinc-200 flex items-center justify-between gap-2 transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <MoreHorizontal className="w-4 h-4 text-amber-500" />
              <span>More Modules (Cross-Category Capabilities)</span>
              {extraSelectedCount > 0 && (
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  +{extraSelectedCount} active
                </span>
              )}
            </span>
            {showMoreModules ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {showMoreModules && (
            <div
              data-testid="c12-more-modules-drawer"
              className="ybf-conditional-reveal space-y-6 pt-1"
            >
              {otherGroups.map((groupId) => {
                const groupMods = FUNCTIONAL_MODULES_CATALOG.filter(
                  (m) => m.group === groupId
                );
                return (
                  <div key={groupId} className="space-y-2.5">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      <Layers className="w-3.5 h-3.5 text-amber-500" />
                      <span>{MODULE_GROUP_LABELS[groupId]}</span>
                    </div>
                    {renderModuleGrid(groupMods)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Component 13 — [Optional] Feature Prioritization & Expected Behavior
  if (activeComponent === 13) {
    const selectedIds = data.c12.selectedModules;
    const prioritiesMap = data.c13.prioritiesByModule;

    const updateModuleSpec = (
      moduleId: string,
      patch: Partial<ModulePrioritySpec>
    ) => {
      onUpdate((prev) => {
        const existing =
          prev.c13.prioritiesByModule[moduleId] || DEFAULT_PRIORITY_SPEC;
        return {
          ...prev,
          c13: {
            ...prev.c13,
            prioritiesByModule: {
              ...prev.c13.prioritiesByModule,
              [moduleId]: { ...existing, ...patch },
            },
          },
        };
      });
    };

    if (selectedIds.length === 0) {
      return (
        <div
          data-testid="component-panel-13"
          className="rounded-xl border border-dashed border-slate-300 dark:border-white/[0.14] bg-slate-50/70 dark:bg-[#0B0B0E] p-6 text-center space-y-3"
        >
          <Sliders className="w-6 h-6 text-amber-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
            No functional modules selected yet
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
            Select modules in Component 12 to assign launch priority and acceptance behavior, or click Skip below.
          </p>
          <button
            type="button"
            onClick={() => onJumpToComponent(12)}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-amber-500 text-black text-xs font-semibold"
          >
            Go to Component 12
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-4" data-testid="component-panel-13">
        <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
          Prioritize the {selectedIds.length} module
          {selectedIds.length === 1 ? '' : 's'} chosen in Component 12. You can skip this screen if all selected modules are standard Phase 1 deliverables.
        </p>

        <div className="space-y-4">
          {selectedIds.map((moduleId) => {
            const mod = getModuleById(moduleId);
            if (!mod) return null;
            const spec = prioritiesMap[moduleId] || DEFAULT_PRIORITY_SPEC;
            return (
              <div
                key={moduleId}
                data-testid={`c13-priority-card-${moduleId}`}
                className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] p-4 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white">
                      {mod.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                      {mod.description}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {FEATURE_PRIORITY_OPTIONS.map((opt) => {
                      const active = spec.priority === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateModuleSpec(moduleId, {
                              priority: opt.id as FeaturePriorityLevel,
                            })
                          }
                          data-testid={`c13-prio-${moduleId}-${opt.id}`}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                            active
                              ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold'
                              : 'border-slate-200 dark:border-white/[0.1] bg-white dark:bg-black text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-white/25'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <FieldLabel
                      label="Intended User Role"
                      optionalTag
                    />
                    <input
                      type="text"
                      value={spec.intendedRole}
                      data-testid={`c13-role-${moduleId}`}
                      onChange={(e) =>
                        updateModuleSpec(moduleId, {
                          intendedRole: e.target.value,
                        })
                      }
                      placeholder="e.g., Visitor, Customer, Admin Staff"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <FieldLabel
                      label="Expected Behavior / Acceptance Note"
                      optionalTag
                    />
                    <input
                      type="text"
                      value={spec.acceptanceBehavior}
                      data-testid={`c13-behavior-${moduleId}`}
                      onChange={(e) =>
                        updateModuleSpec(moduleId, {
                          acceptanceBehavior: e.target.value,
                        })
                      }
                      placeholder="e.g., Sends WhatsApp summary + logs in admin sheet"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Component 14 — [Optional] Custom Scope, Exclusions & Scalability
  const c = data.c14;
  return (
    <div className="space-y-5" data-testid="component-panel-14">
      <div>
        <FieldLabel
          htmlFor="c14-custom-cap"
          label="Custom Capabilities Not Listed Above"
          optionalTag
          helperText="Any unique workflow, calculator, approval desk, or custom logic specific to your business."
        />
        <textarea
          id="c14-custom-cap"
          data-testid="c14-custom-cap"
          rows={3}
          value={c.customCapabilities}
          onChange={(e) => {
            const val = e.target.value;
            onUpdate((prev) => ({
              ...prev,
              c14: { ...prev.c14, customCapabilities: val },
            }));
          }}
          placeholder="e.g., Instant airport-to-Gokarna distance fare estimator or Seva Sindhu document checklist generator."
          className={FIELD_TEXTAREA_CLASS}
        />
      </div>

      <div>
        <FieldLabel
          htmlFor="c14-exclusions"
          label="Explicitly Excluded Features (Out of Scope)"
          optionalTag
          glossaryTerm="SOW"
          helperText="Clarifying what you do NOT want keeps estimates accurate and prevents scope creep."
        />
        <textarea
          id="c14-exclusions"
          data-testid="c14-exclusions"
          rows={2}
          value={c.explicitExclusions}
          onChange={(e) => {
            const val = e.target.value;
            onUpdate((prev) => ({
              ...prev,
              c14: { ...prev.c14, explicitExclusions: val },
            }));
          }}
          placeholder="e.g., No online payment gateway in Phase 1; enquiries only via WhatsApp and phone."
          className={FIELD_TEXTAREA_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <FieldLabel
            htmlFor="c14-volume"
            label="Expected Users / Products / Transactions Volume"
            optionalTag
          />
          <input
            id="c14-volume"
            data-testid="c14-volume"
            type="text"
            value={c.expectedVolume}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c14: { ...prev.c14, expectedVolume: val },
              }));
            }}
            placeholder="e.g., 5,000 monthly visitors, 120 SKUs, 300 enquiries/mo"
            className={FIELD_INPUT_CLASS}
          />
        </div>

        <div>
          <FieldLabel
            htmlFor="c14-roadmap"
            label="Future Phase Expansion Roadmap"
            optionalTag
          />
          <input
            id="c14-roadmap"
            data-testid="c14-roadmap"
            type="text"
            value={c.futureRoadmap}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c14: { ...prev.c14, futureRoadmap: val },
              }));
            }}
            placeholder="e.g., Phase 2 mobile app, automated UPI booking, CRM sync"
            className={FIELD_INPUT_CLASS}
          />
        </div>
      </div>
    </div>
  );
};
