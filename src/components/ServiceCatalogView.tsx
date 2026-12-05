import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_SERVICE_PRESETS, SERVICE_CATEGORIES } from '../data/defaults';
import type { ServiceBillingCycle, ServicePreset } from '../types/studio';
import { formatINR } from '../utils/billing';

interface ServiceCatalogViewProps {
  presets: ServicePreset[];
  onChangePresets: (next: ServicePreset[]) => void;
  onAddPresetToActiveBill: (preset: ServicePreset) => void;
}

const BILLING_CYCLES: ServiceBillingCycle[] = ['One-Time', 'Monthly', 'Yearly', 'Per Task'];

export const ServiceCatalogView: React.FC<ServiceCatalogViewProps> = ({
  presets,
  onChangePresets,
  onAddPresetToActiveBill,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Add New Preset form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<string>('Web Development');
  const [newPrice, setNewPrice] = useState<string>('1500');
  const [newCycle, setNewCycle] = useState<ServiceBillingCycle>('One-Time');
  const [newDescription, setNewDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Inline Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<ServicePreset | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(SERVICE_CATEGORIES);
    for (const p of presets) {
      if (p.category) set.add(p.category);
    }
    return ['All', ...Array.from(set)];
  }, [presets]);

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return presets.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [presets, searchQuery, categoryFilter]);

  const handleAddPreset = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = newName.trim();
    const numericPrice = Math.max(0, Number(newPrice) || 0);
    if (!cleanName) {
      setFormError('Please enter a service item name.');
      return;
    }

    const created: ServicePreset = {
      id: `srv-${Date.now()}`,
      name: cleanName,
      category: newCategory.trim() || 'Web Development',
      defaultPriceInr: numericPrice,
      billingCycle: newCycle,
      description: newDescription.trim(),
    };

    onChangePresets([...presets, created]);
    setNewName('');
    setNewPrice('1500');
    setNewDescription('');
    setFormError(null);
  };

  const handleStartEdit = (preset: ServicePreset) => {
    setEditingId(preset.id);
    setEditDraft({ ...preset });
  };

  const handleSaveEdit = () => {
    if (!editDraft || !editDraft.name.trim()) return;
    onChangePresets(
      presets.map((p) =>
        p.id === editDraft.id
          ? {
              ...editDraft,
              name: editDraft.name.trim(),
              defaultPriceInr: Math.max(0, Number(editDraft.defaultPriceInr) || 0),
            }
          : p
      )
    );
    setEditingId(null);
    setEditDraft(null);
  };

  const handleDelete = (id: string) => {
    onChangePresets(presets.filter((p) => p.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditDraft(null);
    }
  };

  const handleMove = (id: string, direction: -1 | 1) => {
    const idx = presets.findIndex((p) => p.id === id);
    if (idx === -1) return;
    const target = idx + direction;
    if (target < 0 || target >= presets.length) return;
    const next = [...presets];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    onChangePresets(next);
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/25 focus:border-amber-500 transition-colors';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 no-print">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1F1F1F] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Service Catalog &amp; Pricing Presets
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Add, edit, delete, or reorder reusable INR service rates. Every item appears as a 1-click preset inside the Billing Studio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangePresets([...DEFAULT_SERVICE_PRESETS])}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-zinc-300 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restore 10 Default Presets
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 4 Cols: Add New Preset Form */}
        <section className="lg:col-span-4 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl p-5 lg:sticky lg:top-20">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Add New Preset Item
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 mb-4">
            Saved permanently in localStorage for rapid quoting and billing.
          </p>

          <form onSubmit={handleAddPreset} className="space-y-3.5" noValidate>
            <div>
              <label
                htmlFor="preset-name-input"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1"
              >
                Item Name
              </label>
              <input
                id="preset-name-input"
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setFormError(null);
                }}
                placeholder="e.g. Landing Page Redesign"
                data-testid="catalog-new-name"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="preset-category-select"
                  className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1"
                >
                  Category
                </label>
                <select
                  id="preset-category-select"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className={inputClass}
                >
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="preset-cycle-select"
                  className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1"
                >
                  Billing Cycle
                </label>
                <select
                  id="preset-cycle-select"
                  value={newCycle}
                  onChange={(e) => setNewCycle(e.target.value as ServiceBillingCycle)}
                  className={inputClass}
                >
                  {BILLING_CYCLES.map((cycle) => (
                    <option key={cycle} value={cycle}>
                      {cycle}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="preset-price-input"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1"
              >
                Default Price (₹ INR)
              </label>
              <input
                id="preset-price-input"
                type="number"
                min={0}
                step={50}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                data-testid="catalog-new-price"
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="preset-desc-input"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1"
              >
                Description
              </label>
              <textarea
                id="preset-desc-input"
                rows={3}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Brief scope included in this package..."
                className={inputClass}
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}

            <button
              type="submit"
              data-testid="catalog-add-btn"
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Preset Item</span>
            </button>
          </form>
        </section>

        {/* Right 8 Cols: Editable & Reorderable Preset List */}
        <section className="lg:col-span-8 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-[#1F1F1F] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search presets by name or category..."
                aria-label="Search service presets"
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#121212] text-slate-900 dark:text-zinc-100 border border-slate-200 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter presets by category"
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-[#121212] text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:border-amber-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {filteredPresets.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No matching service presets
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                Adjust your filter or add a new service preset on the left.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-[#1F1F1F]">
              {filteredPresets.map((preset) => {
                const fullIndex = presets.findIndex((p) => p.id === preset.id);
                const isEditing = editingId === preset.id && editDraft !== null;

                if (isEditing && editDraft) {
                  return (
                    <div key={preset.id} className="p-4 bg-slate-50/70 dark:bg-[#121212] space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-6">
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                            Item Name
                          </label>
                          <input
                            type="text"
                            value={editDraft.name}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, name: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                            Price (₹ INR)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={editDraft.defaultPriceInr}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                defaultPriceInr: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className={`${inputClass} font-mono tabular-nums`}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                            Cycle
                          </label>
                          <select
                            value={editDraft.billingCycle}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                billingCycle: e.target.value as ServiceBillingCycle,
                              })
                            }
                            className={inputClass}
                          >
                            {BILLING_CYCLES.map((cycle) => (
                              <option key={cycle} value={cycle}>
                                {cycle}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                            Category
                          </label>
                          <select
                            value={editDraft.category}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, category: e.target.value })
                            }
                            className={inputClass}
                          >
                            {SERVICE_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-8">
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                            Description
                          </label>
                          <input
                            type="text"
                            value={editDraft.description}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, description: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setEditDraft(null);
                          }}
                          className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 bg-white dark:bg-[#0A0A0A] border border-slate-300 dark:border-[#1F1F1F] rounded-lg"
                        >
                          <X className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="min-h-[34px] inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Save Changes
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={preset.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-[#121212] transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-500">
                        <span className="font-mono text-slate-400 dark:text-zinc-600 tabular-nums">
                          {String(fullIndex + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{preset.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{preset.billingCycle}</span>
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                        {preset.name}
                      </div>
                      {preset.description && (
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                          {preset.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums mr-1">
                        {formatINR(preset.defaultPriceInr)}
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddPresetToActiveBill(preset)}
                        className="min-h-[34px] px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 rounded-lg transition-colors whitespace-nowrap"
                      >
                        + Add to Bill
                      </button>

                      <div className="flex items-center border border-slate-200 dark:border-[#1F1F1F] rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => handleMove(preset.id, -1)}
                          disabled={fullIndex <= 0}
                          aria-label={`Move ${preset.name} up`}
                          className="p-1.5 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#181818] disabled:opacity-30 transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMove(preset.id, 1)}
                          disabled={fullIndex >= presets.length - 1}
                          aria-label={`Move ${preset.name} down`}
                          className="p-1.5 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#181818] disabled:opacity-30 border-l border-slate-200 dark:border-[#1F1F1F] transition-colors"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(preset)}
                        aria-label={`Edit ${preset.name}`}
                        className="p-2 text-slate-500 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-[#181818] rounded-lg transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(preset.id)}
                        aria-label={`Delete ${preset.name}`}
                        className="p-2 text-slate-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
