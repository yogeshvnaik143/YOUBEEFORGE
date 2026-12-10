import { createBlankProject } from '../data/defaults';
import {
  FUNCTIONAL_MODULES_CATALOG,
  SOLUTION_CATEGORY_OPTIONS,
} from '../data/discoveryPass2Options';
import { getMaintenancePreferenceLabel } from '../data/discoveryPass4Options';
import type { SubmittedClientRequest } from '../types/portal';
import type { BillingLineItem, ProjectRecord } from '../types/studio';
import { generateProjectId } from './billing';
import { resolveIntakeMode } from './portalStorage';

export function formatIndianPhoneDisplay(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '').slice(-10);
  return digits ? `+91 ${digits}` : (raw || '').trim();
}

export function buildStructuredLineItemsFromRequest(
  req: SubmittedClientRequest
): BillingLineItem[] {
  const stamp = Date.now();
  const isEnterprise =
    resolveIntakeMode(req) === 'enterprise' && Boolean(req.payload.discovery);
  const disc = isEnterprise ? req.payload.discovery : undefined;
  const solutionFromDiscovery = disc?.c11.solutionCategory
    ? disc.c11.solutionCategory === 'other'
      ? disc.c11.solutionCategoryOther.trim() || 'Custom Web Application'
      : SOLUTION_CATEGORY_OPTIONS.find(
          (s) => s.id === disc.c11.solutionCategory
        )?.label || ''
    : '';

  const projectType =
    solutionFromDiscovery ||
    req.brief.quickGlance.projectType?.trim() ||
    'Enterprise Web Engineering';
  const pages = req.brief.quickGlance.pagesList || [];
  const discoveryModules = disc?.c12.selectedModules?.length
    ? disc.c12.selectedModules.map(
        (id) => FUNCTIONAL_MODULES_CATALOG.find((m) => m.id === id)?.label || id
      )
    : [];
  const features =
    discoveryModules.length > 0
      ? discoveryModules
      : req.brief.quickGlance.mustHaveFeatures || [];
  const needsDomain =
    disc?.c37.ownsDomain === 'no' ||
    disc?.c37.ownsDomain === 'need_assistance' ||
    req.payload.hasDomain === 'no';
  const needsLogo =
    disc?.c15.hasOfficialLogo === 'no' || req.payload.hasLogo === 'no';

  const parsedQuote = Number(
    String(req.quotedAmountInr || '').replace(/[^\d.]/g, '')
  );
  const hasExplicitQuote = Number.isFinite(parsedQuote) && parsedQuote > 0;

  // Construct logical billable scope line items
  const scopeEntries: Array<{
    description: string;
    sacCode: string;
    quantity: number;
    defaultRate: number;
  }> = [
    {
      description: `${projectType} — Core Architecture & UI Engineering (${Math.max(
        pages.length,
        1
      )} ${pages.length === 1 ? 'Page' : 'Pages'})`,
      sacCode: '998314',
      quantity: 1,
      defaultRate: 15000,
    },
  ];

  if (features.length > 0) {
    const primaryFeatures = features.slice(0, 4);
    const overflowCount = features.length - primaryFeatures.length;
    primaryFeatures.forEach((feat) => {
      scopeEntries.push({
        description: `Functional Module: ${feat}`,
        sacCode: '998314',
        quantity: 1,
        defaultRate: 2000,
      });
    });
    if (overflowCount > 0) {
      scopeEntries.push({
        description: `Additional Feature Integrations (${overflowCount} modules)`,
        sacCode: '998314',
        quantity: overflowCount,
        defaultRate: 1500,
      });
    }
  }

  if (needsDomain) {
    scopeEntries.push({
      description: 'Domain Registration & DNS SSL Provisioning (1 Year)',
      sacCode: '998315',
      quantity: 1,
      defaultRate: 1500,
    });
  }

  if (needsLogo) {
    scopeEntries.push({
      description: 'Brand Identity & Vector Logo Design',
      sacCode: '998391',
      quantity: 1,
      defaultRate: 2500,
    });
  }

  if (
    disc?.c45.maintenancePreference &&
    disc.c45.maintenancePreference !== 'no_maintenance' &&
    disc.c45.maintenancePreference !== 'on_demand'
  ) {
    scopeEntries.push({
      description: `Post-Launch Maintenance & SLA (${getMaintenancePreferenceLabel(
        disc.c45.maintenancePreference
      )})`,
      sacCode: '998313',
      quantity: 1,
      defaultRate: 3000,
    });
  }

  if (!hasExplicitQuote) {
    return scopeEntries.map((entry, idx) => ({
      id: `li-${stamp}-${idx}`,
      description: entry.description,
      sacCode: entry.sacCode,
      quantity: entry.quantity,
      rate: entry.defaultRate,
    }));
  }

  // When Admin has entered an explicit quoted amount, proportionally align line items
  // so their exact total equals the Quoted Amount without rounding drift.
  const defaultSum = scopeEntries.reduce(
    (sum, item) => sum + item.defaultRate * item.quantity,
    0
  );
  if (scopeEntries.length === 1 || defaultSum <= 0) {
    return [
      {
        id: `li-${stamp}-0`,
        description: scopeEntries[0].description,
        sacCode: scopeEntries[0].sacCode,
        quantity: 1,
        rate: Math.round(parsedQuote),
      },
    ];
  }

  const targetTotal = Math.round(parsedQuote);
  const addonEntries = scopeEntries.slice(1);
  let allocatedAddons = 0;

  const addonItems: BillingLineItem[] = addonEntries.map((entry, idx) => {
    const share = (entry.defaultRate * entry.quantity) / defaultSum;
    const allocatedRow = Math.max(
      0,
      Math.round((targetTotal * share) / (entry.quantity * 100)) * 100
    );
    const maxAllowedPerUnit = Math.floor(
      Math.max(0, targetTotal - allocatedAddons - 1000) / entry.quantity
    );
    const safeRate = Math.min(allocatedRow, Math.max(0, maxAllowedPerUnit));
    allocatedAddons += safeRate * entry.quantity;
    return {
      id: `li-${stamp}-${idx + 1}`,
      description: entry.description,
      sacCode: entry.sacCode,
      quantity: entry.quantity,
      rate: safeRate,
    };
  });

  const coreRate = Math.max(0, targetTotal - allocatedAddons);
  return [
    {
      id: `li-${stamp}-0`,
      description: scopeEntries[0].description,
      sacCode: scopeEntries[0].sacCode,
      quantity: 1,
      rate: coreRate,
    },
    ...addonItems,
  ];
}

export function buildProjectFromIntakeRequest(
  req: SubmittedClientRequest,
  existingProjects: ProjectRecord[],
  options?: { baseProject?: ProjectRecord }
): ProjectRecord {
  const base =
    options?.baseProject ??
    createBlankProject(generateProjectId(existingProjects));

  const rawPhone =
    req.payload.businessPhone?.trim() ||
    req.payload.mobileWhatsapp?.trim() ||
    '';

  const pagesSummary = req.brief.quickGlance.pagesList.join(', ') || 'Home';
  const featuresSummary =
    req.brief.quickGlance.mustHaveFeatures.join(', ') || 'Standard';

  const trackTag =
    resolveIntakeMode(req) === 'express' ? 'EXPRESS' : 'ENTERPRISE';

  return {
    ...base,
    linkedRequestId: req.requestId,
    clientName: req.payload.fullName.trim(),
    businessName: req.payload.businessName.trim(),
    clientAddress: req.payload.cityVillageAddress.trim(),
    clientCityCountry: req.payload.cityVillageAddress.trim() || 'India',
    clientPhone: formatIndianPhoneDisplay(rawPhone),
    clientEmail: req.payload.email.trim(),
    websiteName: req.payload.businessName.trim() || 'Client Website',
    domainName:
      req.payload.hasDomain === 'yes' ? req.payload.domainName.trim() : '',
    projectCategory: req.brief.quickGlance.projectType || 'Corporate Website',
    lineItems: buildStructuredLineItemsFromRequest(req),
    notes: `[${trackTag}] Client Request ${req.requestId} · Pages: ${pagesSummary} · Scope: ${featuresSummary}`,
    updatedAt: new Date().toISOString(),
  };
}
