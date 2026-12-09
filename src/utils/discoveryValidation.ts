import {
  DISCOVERY_COMPONENTS,
  getComponentSpec,
  getComponentsForStep,
} from '../data/discoveryCatalog';
import type {
  DiscoveryIntakeData,
  DiscoveryStepNumber,
} from '../types/discovery';
import { isValidEmailAddress } from './portalStorage';

export interface ComponentValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function isValidFlexibleUrl(raw: string): boolean {
  const cleaned = raw.trim();
  if (!cleaned) return true;
  if (/^(javascript|data|vbscript):/i.test(cleaned)) return false;
  try {
    const withProto = /^https?:\/\//i.test(cleaned)
      ? cleaned
      : `https://${cleaned}`;
    const parsed = new URL(withProto);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export function validatePhoneWithCountryCode(
  countryCode: string,
  rawNumber: string,
  required: boolean
): string | null {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) {
    return required ? 'Please enter a valid phone or WhatsApp number.' : null;
  }
  if (countryCode === '+91') {
    if (digits.length !== 10) {
      return `Please enter all 10 digits for an Indian (+91) number (${digits.length}/10 entered).`;
    }
    return null;
  }
  if (digits.length < 7 || digits.length > 15) {
    return 'Please enter between 7 and 15 digits for an international number.';
  }
  return null;
}

export const ACTIVE_DISCOVERY_PASS = 4;

export function validateDiscoveryComponent(
  componentId: number,
  data: DiscoveryIntakeData
): ComponentValidationResult {
  const spec = getComponentSpec(componentId);
  const errors: Record<string, string> = {};

  // Placeholder slots (Pass 3–4) are non-blocking so users can preview the full 10-step engine
  if (spec.implementedInPass > ACTIVE_DISCOVERY_PASS) {
    return { valid: true, errors };
  }

  switch (componentId) {
    case 1: {
      const c = data.c01;
      if (c.projectName.trim().length < 2) {
        errors.projectName =
          'Enter a short project or initiative name (at least 2 characters).';
      }
      if (!c.projectType) {
        errors.projectType = 'Select the project type that best fits your request.';
      } else if (c.projectType === 'other' && c.projectTypeOther.trim().length < 2) {
        errors.projectTypeOther = 'Specify your project type.';
      }
      if (!c.projectStage) {
        errors.projectStage = 'Select your current project stage.';
      }
      if (c.briefDescription.trim().length < 20) {
        errors.briefDescription =
          'Write a brief 3–5 sentence description of what you are building and for whom.';
      }
      if (!c.existingWebsiteStatus) {
        errors.existingWebsiteStatus =
          'Choose whether you have an existing website or are starting from scratch.';
      } else if (c.existingWebsiteStatus !== 'from_scratch') {
        if (!c.existingUrl.trim()) {
          errors.existingUrl =
            'Enter your current website URL so we can review what exists today.';
        } else if (!isValidFlexibleUrl(c.existingUrl)) {
          errors.existingUrl =
            'Enter a valid website address (for example, example.com).';
        }
      }
      if (c.problemToSolve.trim().length < 8) {
        errors.problemToSolve =
          'Describe the main business problem or opportunity this website should solve.';
      }
      if (!c.priority) {
        errors.priority = 'Choose the urgency or priority level for this project.';
      }
      if (
        c.hasFixedDeadline &&
        !c.fixedDeadlineNote.trim() &&
        !c.fixedDeadlineDate.trim()
      ) {
        errors.fixedDeadlineNote =
          'Add your fixed deadline date or explain the event/campaign driving the deadline.';
      }
      break;
    }

    case 2: {
      const c = data.c02;
      if (c.fullName.trim().length < 2) {
        errors.fullName = 'Enter the primary contact full name.';
      }
      if (c.designation.trim().length < 2) {
        errors.designation =
          'Enter your role or designation (e.g., Founder, Director, Manager).';
      }
      if (!isValidEmailAddress(c.businessEmail)) {
        errors.businessEmail =
          'Enter a valid business email address so we can send your specification.';
      }
      const primaryErr = validatePhoneWithCountryCode(
        c.primaryPhoneCode,
        c.primaryPhoneNumber,
        true
      );
      if (primaryErr) {
        errors.primaryPhoneNumber = primaryErr;
      }
      const altErr = validatePhoneWithCountryCode(
        c.alternatePhoneCode,
        c.alternatePhoneNumber,
        false
      );
      if (altErr) {
        errors.alternatePhoneNumber = altErr;
      }
      if (!c.preferredChannel) {
        errors.preferredChannel =
          'Select your preferred communication channel.';
      }
      break;
    }

    case 3: {
      const c = data.c03;
      if (!c.isFinalDecisionMaker) {
        errors.isFinalDecisionMaker =
          'Let us know whether you are the final decision-maker for scope and budget.';
      } else if (c.isFinalDecisionMaker === 'no') {
        if (c.signatoryName.trim().length < 2) {
          errors.signatoryName =
            'Enter the authorized signatory or final decision-maker name.';
        }
        if (c.signatoryDesignation.trim().length < 2) {
          errors.signatoryDesignation =
            'Enter the authorized signatory designation or role.';
        }
        if (c.signatoryContact.trim().length < 5) {
          errors.signatoryContact =
            'Enter the authorized signatory email or phone number.';
        }
      }
      if (c.deliverablesApprover.trim().length < 2) {
        errors.deliverablesApprover =
          'Specify who will provide content, consolidate feedback, and approve deliverables.';
      }
      break;
    }

    case 4: {
      const c = data.c04;
      if (c.organizationName.trim().length < 2) {
        errors.organizationName =
          'Enter your organization, company, or individual project name.';
      }
      if (c.hasDifferentBrandName && c.brandTradingName.trim().length < 2) {
        errors.brandTradingName =
          'Enter the public-facing brand or trading name.';
      }
      if (!c.organizationType) {
        errors.organizationType = 'Select your organization or entity type.';
      } else if (
        c.organizationType === 'other' &&
        c.organizationTypeOther.trim().length < 2
      ) {
        errors.organizationTypeOther = 'Specify your organization type.';
      }
      if (c.country.trim().length < 2) {
        errors.country = 'Enter the country where your organization operates.';
      }
      if (c.state.trim().length < 2) {
        errors.state = 'Enter your state or region.';
      }
      if (c.city.trim().length < 2) {
        errors.city = 'Enter your city or town.';
      }
      if (c.companyProfileUrl.trim() && !isValidFlexibleUrl(c.companyProfileUrl)) {
        errors.companyProfileUrl =
          'Enter a valid URL for your company profile or public directory link.';
      }
      break;
    }

    case 5: {
      const c = data.c05;
      if (!c.primaryIndustry) {
        errors.primaryIndustry =
          'Select the primary industry vertical that matches your business.';
      }
      if (!c.businessModel) {
        errors.businessModel = 'Select how your organization sells or operates.';
      } else if (
        c.businessModel === 'other' &&
        c.businessModelOther.trim().length < 2
      ) {
        errors.businessModelOther = 'Describe your business model.';
      }
      if (c.coreOfferingsAndRevenue.trim().length < 10) {
        errors.coreOfferingsAndRevenue =
          'Briefly describe your core products/services and how you generate revenue.';
      }
      break;
    }

    case 6: {
      const c = data.c06;
      if (!c.requiresFormalInvoice) {
        errors.requiresFormalInvoice =
          'Select whether you need a formal quotation or tax invoice.';
      } else if (c.requiresFormalInvoice === 'yes') {
        if (c.billingEntityName.trim().length < 2) {
          errors.billingEntityName =
            'Enter the legal billing entity name for the quotation or tax invoice.';
        }
        if (!isValidEmailAddress(c.billingEmail)) {
          errors.billingEmail =
            'Enter a valid billing or accounts email address.';
        }
        if (c.billingAddress.trim().length < 6) {
          errors.billingAddress =
            'Enter the registered billing address for commercial documents.';
        }
      }
      break;
    }

    case 7: {
      const c = data.c07;
      if (c.organizationOverview.trim().length < 15) {
        errors.organizationOverview =
          'Describe who you are, what you do, and whom you serve.';
      }
      if (c.primaryOfferingsBenefits.trim().length < 12) {
        errors.primaryOfferingsBenefits =
          'List your primary products or services and their main customer benefits.';
      }
      if (c.keyDifferentiators.trim().length < 10) {
        errors.keyDifferentiators =
          'Share what makes your organization different (concrete proof points help most).';
      }
      const badComp = c.competitors.find(
        (item) => item.url.trim() && !isValidFlexibleUrl(item.url)
      );
      if (badComp) {
        errors.competitors =
          'Check competitor URLs — use standard web addresses like competitor.com.';
      }
      break;
    }

    case 8: {
      const c = data.c08;
      if (!c.primaryGoal) {
        errors.primaryGoal = 'Select the primary goal for your website.';
      } else if (
        c.primaryGoal === 'other' &&
        c.primaryGoalOther.trim().length < 3
      ) {
        errors.primaryGoalOther = 'Describe your primary website goal.';
      }
      if (c.expectedOutcomes.trim().length < 10) {
        errors.expectedOutcomes =
          'Describe the expected business outcome after launching this website.';
      }
      break;
    }

    case 9: {
      const c = data.c09;
      if (c.primaryAudience.trim().length < 6) {
        errors.primaryAudience =
          'Describe your primary target audience (who visits and what they need).';
      }
      if (!c.customerType) {
        errors.customerType = 'Select your primary customer type.';
      }
      if (!c.geographicReach) {
        errors.geographicReach = 'Select your geographic reach.';
      }
      break;
    }

    case 10: {
      const c = data.c10;
      if (c.primaryLanguage.trim().length < 2) {
        errors.primaryLanguage = 'Select or enter your primary website language.';
      }
      const hasAdditional =
        c.additionalLanguages.length > 0 ||
        c.otherAdditionalLanguage.trim().length > 0;
      if (hasAdditional) {
        if (!c.multilingualCmsNeeded) {
          errors.multilingualCmsNeeded =
            'Choose whether you need multilingual CMS management.';
        }
        if (!c.translationOwner) {
          errors.translationOwner =
            'Select who will provide and maintain translated content.';
        }
        if (!c.languageSwitcherMode) {
          errors.languageSwitcherMode =
            'Select how visitors should switch languages.';
        }
      }
      break;
    }

    // PASS 2: STEP 04 (11–14)
    case 11: {
      const c = data.c11;
      if (!c.solutionCategory) {
        errors.solutionCategory =
          'Select the primary solution category that matches what you are building.';
      } else if (
        c.solutionCategory === 'other' &&
        c.solutionCategoryOther.trim().length < 2
      ) {
        errors.solutionCategoryOther = 'Specify your custom solution category.';
      }
      if (!c.siteScope) {
        errors.siteScope = 'Select your site architecture scope.';
      }
      break;
    }

    case 12: {
      const c = data.c12;
      if (c.selectedModules.length < 1) {
        errors.selectedModules =
          'Select at least one functional module so we can scope your platform accurately.';
      }
      break;
    }

    case 13:
    case 14: {
      // Optional skippable components — always valid to proceed or skip
      break;
    }

    // PASS 2: STEP 05 (15–19)
    case 15: {
      const c = data.c15;
      if (!c.hasOfficialLogo) {
        errors.hasOfficialLogo =
          'Let us know whether you have an official logo or need logo design assistance.';
      }
      if (
        c.brandGuidelinesUrl.trim() &&
        !isValidFlexibleUrl(c.brandGuidelinesUrl)
      ) {
        errors.brandGuidelinesUrl =
          'Enter a valid link for your brand guidelines document.';
      }
      break;
    }

    case 16: {
      const c = data.c16;
      if (!c.copyStatus) {
        errors.copyStatus =
          'Select the current readiness status of your website text and copy.';
      }
      if (c.contentOwnerApprover.trim().length < 2) {
        errors.contentOwnerApprover =
          'Enter the name or role of the person who owns and approves written content.';
      }
      break;
    }

    case 17: {
      // Optional skippable component
      break;
    }

    case 18: {
      // Optional skippable component — validate any non-empty URLs gently
      const c = data.c18;
      const urlFields: Array<[keyof typeof c, string]> = [
        ['instagram', 'Instagram URL'],
        ['facebook', 'Facebook URL'],
        ['linkedin', 'LinkedIn URL'],
        ['youtube', 'YouTube URL'],
        ['xTwitter', 'X (Twitter) URL'],
        ['googleBusinessProfile', 'Google Business Profile URL'],
      ];
      for (const [key, label] of urlFields) {
        const val = String(c[key] || '').trim();
        if (val && !isValidFlexibleUrl(val)) {
          errors[key] = `Enter a valid web address for ${label}.`;
        }
      }
      const badDrive = c.sharedDriveLinks.find(
        (row) => row.url.trim() && !isValidFlexibleUrl(row.url)
      );
      if (badDrive) {
        errors.sharedDriveLinks =
          'Check shared folder links — use valid Google Drive, Dropbox, or OneDrive URLs.';
      }
      break;
    }

    case 19: {
      const c = data.c19;
      if (!c.needsAssetCreationAssistance) {
        errors.needsAssetCreationAssistance =
          'Select whether you need YouBeeForge assistance creating missing brand or media assets.';
      }
      if (!c.rightsConfirmed) {
        errors.rightsConfirmed =
          'Please confirm legal permission and licenses for all materials you supply.';
      }
      break;
    }

    // PASS 2: STEP 06 (20–25)
    case 20: {
      const c = data.c20;
      if (!c.preferredDirection) {
        errors.preferredDirection =
          'Select a preferred design direction (or choose Agency Recommendation).';
      }
      const badRef = c.references.find(
        (r) => r.url.trim() && !isValidFlexibleUrl(r.url)
      );
      if (badRef) {
        errors.references =
          'Check reference URLs — use valid website addresses like stripe.com.';
      }
      break;
    }

    case 21: {
      const c = data.c21;
      if (!c.themeMode) {
        errors.themeMode =
          'Select a theme mode (Dark, Light, Dual, System Auto, or Agency Recommendation).';
      }
      break;
    }

    case 22: {
      const c = data.c22;
      const usesDark = data.c21.themeMode !== 'light';
      const usesLight = data.c21.themeMode !== 'dark';
      if (!c.useCustomColors) {
        if (usesDark && !c.darkPaletteId) {
          errors.darkPaletteId = 'Select a curated Dark palette.';
        }
        if (usesLight && !c.lightPaletteId) {
          errors.lightPaletteId = 'Select a curated Light palette.';
        }
      } else {
        if (!/^#[0-9a-fA-F]{6}$/.test(c.customPrimary.trim())) {
          errors.customPrimary = 'Enter a valid 6-digit hex color (e.g., #F59E0B).';
        }
        if (!/^#[0-9a-fA-F]{6}$/.test(c.customAccent.trim())) {
          errors.customAccent = 'Enter a valid 6-digit hex color (e.g., #10B981).';
        }
      }
      break;
    }

    case 23: {
      const c = data.c23;
      if (!c.typographyPreset) {
        errors.typographyPreset =
          'Select a typography pairing style (or choose Agency Recommendation).';
      }
      break;
    }

    case 24: {
      const c = data.c24;
      if (!c.visualStyle) {
        errors.visualStyle = 'Select a visual surface aesthetic.';
      }
      if (!c.cornerGeometry) {
        errors.cornerGeometry = 'Select a corner geometry preference.';
      }
      break;
    }

    case 25: {
      const c = data.c25;
      if (!c.priorityDevice) {
        errors.priorityDevice =
          'Select your primary device priority (or All Devices Equally).';
      }
      break;
    }

    // PASS 3: STEP 07 (26–30)
    case 26: {
      const c = data.c26;
      if (c.selectedPages.length + c.customPages.length < 1) {
        errors.selectedPages =
          'Select at least one page (or add a custom page) to define your sitemap.';
      }
      break;
    }

    case 27: {
      // Optional skippable component
      break;
    }

    case 28: {
      const c = data.c28;
      if (!c.primaryCta) {
        errors.primaryCta =
          'Select the primary conversion action (CTA) visitors should take.';
      } else if (
        c.primaryCta === 'other' &&
        c.primaryCtaOther.trim().length < 2
      ) {
        errors.primaryCtaOther = 'Specify your custom primary CTA action.';
      }
      break;
    }

    case 29: {
      const c = data.c29;
      if (!c.wireframeStatus) {
        errors.wireframeStatus =
          'Select whether your wireframes are ready, partial, or to be created by YouBeeForge.';
      }
      if (
        c.wireframeStatus === 'ready' &&
        c.wireframeReferenceUrl.trim() &&
        !isValidFlexibleUrl(c.wireframeReferenceUrl)
      ) {
        errors.wireframeReferenceUrl =
          'Enter a valid Figma, Drive, or web link for your wireframe reference.';
      }
      if (c.primaryCustomerJourney.trim().length < 12) {
        errors.primaryCustomerJourney =
          'Briefly describe the main step-by-step journey a visitor takes on your website.';
      }
      break;
    }

    case 30: {
      const c = data.c30;
      if (!c.animationIntensity) {
        errors.animationIntensity =
          'Select your preferred animation and motion intensity level.';
      }
      if (
        c.motionReferenceUrl.trim() &&
        !isValidFlexibleUrl(c.motionReferenceUrl)
      ) {
        errors.motionReferenceUrl =
          'Enter a valid reference website link for motion inspiration.';
      }
      break;
    }

    // PASS 3: STEP 08 (31–36)
    case 31: {
      const c = data.c31;
      if (!c.cmsRequired) {
        errors.cmsRequired =
          'Let us know whether you need a Content Management System (CMS) to edit content.';
      }
      if (!c.contentManager) {
        errors.contentManager =
          'Select who will manage post-launch content updates.';
      }
      break;
    }

    case 32: {
      // Optional skippable component
      break;
    }

    case 33: {
      const c = data.c33;
      if (!c.loginRequired) {
        errors.loginRequired =
          'Select whether user accounts or login access are required.';
      } else if (c.loginRequired === 'yes') {
        if (c.authMethods.length < 1) {
          errors.authMethods =
            'Select at least one authentication / sign-in method.';
        }
        if (c.userRoles.length < 1) {
          errors.userRoles =
            'Select at least one user role for account access.';
        }
      }
      break;
    }

    case 34: {
      const c = data.c34;
      if (c.adminCapabilities.length < 1) {
        errors.adminCapabilities =
          'Select at least one required Admin Panel or dashboard capability.';
      }
      break;
    }

    case 35: {
      // Optional skippable component
      break;
    }

    case 36: {
      const c = data.c36;
      if (!c.externalApiRequired) {
        errors.externalApiRequired =
          'Let us know whether external API connectivity is required.';
      } else if (
        c.externalApiRequired === 'yes' &&
        c.externalApiProviderDocs.trim().length < 3
      ) {
        errors.externalApiProviderDocs =
          'Enter the external API provider name or documentation link.';
      }
      break;
    }

    // PASS 3: STEP 09 (37–42)
    case 37: {
      const c = data.c37;
      if (!c.ownsDomain) {
        errors.ownsDomain =
          'Select whether you already own a domain or need registration assistance.';
      } else if (c.ownsDomain === 'yes') {
        if (c.existingDomainUrl.trim().length < 3) {
          errors.existingDomainUrl =
            'Enter your existing domain name (for example, yourcompany.in).';
        } else if (!isValidFlexibleUrl(c.existingDomainUrl)) {
          errors.existingDomainUrl =
            'Enter a valid domain address (for example, yourcompany.in).';
        }
      }
      break;
    }

    case 38: {
      const c = data.c38;
      if (!c.hostingArrangement) {
        errors.hostingArrangement =
          'Select your preferred hosting arrangement (or choose Recommend Suitable Option).';
      }
      break;
    }

    case 39: {
      const c = data.c39;
      if (!c.accountOwnership) {
        errors.accountOwnership =
          'Specify who will own the hosting and domain accounts.';
      }
      break;
    }

    case 40:
    case 41:
    case 42: {
      // Optional skippable components
      break;
    }

    // PASS 4: STEP 10 (43–50)
    case 43: {
      const c = data.c43;
      if (!c.estimatedBudgetBand) {
        errors.estimatedBudgetBand =
          'Select your estimated INR project budget band (or choose Need a quotation first / Prefer to discuss).';
      }
      break;
    }

    case 44: {
      const c = data.c44;
      if (!c.deliveryUrgency) {
        errors.deliveryUrgency =
          'Select your delivery urgency level so we can plan engineering capacity.';
      }
      break;
    }

    case 45: {
      const c = data.c45;
      if (!c.maintenancePreference) {
        errors.maintenancePreference =
          'Select your post-launch maintenance preference (including No ongoing maintenance if you prefer a one-time handover).';
      }
      break;
    }

    case 46: {
      // Optional skippable component
      break;
    }

    case 47: {
      // Executive summary auto-generates if not overridden; always ready for review
      break;
    }

    case 48: {
      // Mandatory interactive preview checkpoint
      break;
    }

    case 49: {
      const c = data.c49;
      if (!c.accuracyConfirmed) {
        errors.accuracyConfirmed =
          'Confirm the accuracy of your submitted project details.';
      }
      if (!c.authorityConfirmed) {
        errors.authorityConfirmed =
          'Confirm you are authorized to submit on behalf of your organization.';
      }
      if (!c.termsEulaAccepted) {
        errors.termsEulaAccepted =
          'Accept the YouBeeForge Service Terms, EULA & Privacy Notice.';
      }
      if (!c.dataProcessingConsent) {
        errors.dataProcessingConsent =
          'Confirm consent to data processing for project evaluation and communication.';
      }
      break;
    }

    case 50: {
      const c49Res = validateDiscoveryComponent(49, data);
      if (!c49Res.valid) {
        errors.legalConsents =
          'All 4 mandatory legal consents in Component 49 must be accepted before submitting.';
      }
      if (data.c02.fullName.trim().length < 2) {
        errors.fullName = 'Primary contact name (Component 02) is required.';
      }
      if (!isValidEmailAddress(data.c02.businessEmail)) {
        errors.businessEmail =
          'A valid business email (Component 02) is required.';
      }
      const phoneErr = validatePhoneWithCountryCode(
        data.c02.primaryPhoneCode,
        data.c02.primaryPhoneNumber,
        true
      );
      if (phoneErr) {
        errors.primaryPhoneNumber = phoneErr;
      }
      if (
        !data.c04.organizationName.trim() &&
        !data.c01.projectName.trim()
      ) {
        errors.organizationName =
          'Organization or project name (Component 01 / 04) is required.';
      }
      break;
    }

    default:
      break;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Evaluates completion status for every step (01–10) in the Progress Rail.
 * A step is marked complete when all of its implemented components are valid
 * (or cleanly skipped if Optional), and placeholder-only steps are marked
 * complete once visited.
 */
export function computeDiscoveryStepCompletion(
  data: DiscoveryIntakeData
): Record<DiscoveryStepNumber, boolean> {
  const result = {} as Record<DiscoveryStepNumber, boolean>;
  for (let step = 1; step <= 10; step += 1) {
    const s = step as DiscoveryStepNumber;
    const comps = getComponentsForStep(s);
    const implemented = comps.filter(
      (c) => c.implementedInPass <= ACTIVE_DISCOVERY_PASS
    );
    if (implemented.length > 0) {
      result[s] = implemented.every((c) => {
        if (!c.mandatory && data.skippedComponents[c.id]?.skipped) return true;
        return validateDiscoveryComponent(c.id, data).valid;
      });
    } else {
      result[s] = comps.every(
        (c) =>
          data.visitedComponents.includes(c.id) ||
          Boolean(data.skippedComponents[c.id]?.skipped)
      );
    }
  }
  return result;
}

export function getFirstUnfinishedComponentInStep(
  step: DiscoveryStepNumber,
  data: DiscoveryIntakeData
): number {
  const comps = getComponentsForStep(step);
  for (const comp of comps) {
    if (comp.implementedInPass <= ACTIVE_DISCOVERY_PASS) {
      const isSkipped = !comp.mandatory && data.skippedComponents[comp.id]?.skipped;
      if (!isSkipped && !validateDiscoveryComponent(comp.id, data).valid) {
        return comp.id;
      }
    }
  }
  return comps[0]?.id || 1;
}

export function countCompletedDiscoveryComponents(
  data: DiscoveryIntakeData
): number {
  return DISCOVERY_COMPONENTS.filter((c) => {
    if (c.implementedInPass > ACTIVE_DISCOVERY_PASS) {
      return (
        data.visitedComponents.includes(c.id) ||
        Boolean(data.skippedComponents[c.id]?.skipped)
      );
    }
    if (!c.mandatory && data.skippedComponents[c.id]?.skipped) return true;
    return validateDiscoveryComponent(c.id, data).valid;
  }).length;
}
