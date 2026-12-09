import React from 'react';
import { CalendarClock, ShieldCheck, UserCheck } from 'lucide-react';
import type {
  DiscoveryIntakeData,
  ExistingWebsiteStatusOption,
  PreferredCommsChannel,
  ProjectPriorityOption,
  ProjectStageOption,
  ProjectTypeOption,
} from '../../../types/discovery';
import {
  ConditionalPanel,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_ERROR_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  IntlPhoneInput,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step01ComponentProps {
  activeComponent: 1 | 2 | 3;
  data: DiscoveryIntakeData;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
}

const PROJECT_TYPE_OPTIONS: Array<{
  id: ProjectTypeOption;
  label: string;
  description: string;
}> = [
  { id: 'new_website', label: 'New Website', description: 'Brand-new public site' },
  { id: 'redesign', label: 'Website Redesign', description: 'Visual & UX refresh' },
  { id: 'redevelopment', label: 'Redevelopment', description: 'New platform rebuild' },
  { id: 'ecommerce', label: 'E-Commerce Store', description: 'Catalog, cart & payments' },
  { id: 'web_app', label: 'Web Application', description: 'Interactive workflows' },
  { id: 'portal', label: 'Customer / Member Portal', description: 'Login & dashboards' },
  { id: 'saas', label: 'SaaS Product', description: 'Subscription software' },
  { id: 'landing_page', label: 'Campaign Landing Page', description: 'Focused conversion page' },
  { id: 'other', label: 'Other', description: 'Specify custom type' },
];

const PROJECT_STAGE_OPTIONS: Array<{
  id: ProjectStageOption;
  label: string;
}> = [
  { id: 'idea', label: 'Idea / Early Concept' },
  { id: 'requirements', label: 'Requirements Gathering' },
  { id: 'design_started', label: 'Design Already Started' },
  { id: 'dev_started', label: 'Development Started' },
  { id: 'replacing_existing', label: 'Replacing Existing Site' },
];

const EXISTING_SITE_OPTIONS: Array<{
  id: ExistingWebsiteStatusOption;
  label: string;
  description: string;
}> = [
  {
    id: 'live',
    label: 'Live Website Exists',
    description: 'Currently active on a domain',
  },
  {
    id: 'under_dev',
    label: 'Under Development',
    description: 'Staging or partial build exists',
  },
  {
    id: 'from_scratch',
    label: 'Starting From Scratch',
    description: 'No current website yet',
  },
];

const PRIORITY_OPTIONS: Array<{
  id: ProjectPriorityOption;
  label: string;
  description: string;
}> = [
  { id: 'critical', label: 'Critical', description: 'Immediate business dependency' },
  { id: 'high', label: 'High', description: 'Near-term planned launch' },
  { id: 'normal', label: 'Normal', description: 'Standard paced schedule' },
  { id: 'exploratory', label: 'Exploratory', description: 'Evaluating scope & budget' },
];

const CHANNEL_OPTIONS: Array<{
  id: PreferredCommsChannel;
  label: string;
  description: string;
}> = [
  { id: 'whatsapp', label: 'WhatsApp', description: 'Quick updates & approvals' },
  { id: 'phone', label: 'Phone Call', description: 'Direct voice discussions' },
  { id: 'email', label: 'Business Email', description: 'Formal written threads' },
  { id: 'google_meet', label: 'Google Meet', description: 'Scheduled video walk-throughs' },
];

export const Step01OverviewComponents: React.FC<Step01ComponentProps> = ({
  activeComponent,
  data,
  errors,
  touched,
  onTouch,
  onUpdate,
}) => {
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);

  if (activeComponent === 1) {
    const c = data.c01;
    const hasExistingSite =
      c.existingWebsiteStatus === 'live' ||
      c.existingWebsiteStatus === 'under_dev';

    return (
      <div className="space-y-6" data-testid="component-panel-01">
        {/* Project Name */}
        <div>
          <FieldLabel
            htmlFor="c01-project-name"
            label="Project or Initiative Name"
            required
            helperText="Use a clear working title (for example, 'Atmabala Gokarna Booking Portal' or 'Apex Clinic Website')."
          />
          <input
            id="c01-project-name"
            data-testid="c01-project-name"
            type="text"
            value={c.projectName}
            onBlur={() => onTouch('projectName')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c01: { ...prev.c01, projectName: val },
              }));
            }}
            placeholder="e.g., Horizon Dental Care Website"
            aria-invalid={Boolean(showError('projectName'))}
            className={`${FIELD_INPUT_CLASS} ${
              showError('projectName') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('projectName')} />
        </div>

        {/* Project Type */}
        <div>
          <FieldLabel
            label="Project Type"
            required
            helperText="Choose the option that closest describes what you are commissioning."
          />
          <SingleSelectCardGrid
            options={PROJECT_TYPE_OPTIONS}
            value={c.projectType}
            onChange={(projectType) => {
              onTouch('projectType');
              onUpdate((prev) => ({
                ...prev,
                c01: { ...prev.c01, projectType },
              }));
            }}
            testIdPrefix="c01-project-type"
          />
          <InlineFieldError message={showError('projectType')} />

          {c.projectType === 'other' && (
            <div className="mt-3">
              <FieldLabel
                htmlFor="c01-project-type-other"
                label="Specify Project Type"
                required
              />
              <input
                id="c01-project-type-other"
                data-testid="c01-project-type-other"
                type="text"
                value={c.projectTypeOther}
                onBlur={() => onTouch('projectTypeOther')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c01: { ...prev.c01, projectTypeOther: val },
                  }));
                }}
                placeholder="Describe your custom project type"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('projectTypeOther') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('projectTypeOther')} />
            </div>
          )}
        </div>

        {/* Current Stage */}
        <div>
          <FieldLabel
            label="Current Project Stage"
            required
            glossaryTerm="MVP"
            helperText="Helps us tailor discovery, wireframes, and delivery milestones."
          />
          <SingleSelectCardGrid
            options={PROJECT_STAGE_OPTIONS}
            value={c.projectStage}
            onChange={(projectStage) => {
              onTouch('projectStage');
              onUpdate((prev) => ({
                ...prev,
                c01: { ...prev.c01, projectStage },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            testIdPrefix="c01-project-stage"
          />
          <InlineFieldError message={showError('projectStage')} />
        </div>

        {/* Brief Description */}
        <div>
          <FieldLabel
            htmlFor="c01-brief-description"
            label="Brief Project Summary (3–5 Sentences)"
            required
            helperText="In plain language, explain what you want to build, who will use it, and what success looks like."
          />
          <textarea
            id="c01-brief-description"
            data-testid="c01-brief-description"
            rows={4}
            value={c.briefDescription}
            onBlur={() => onTouch('briefDescription')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c01: { ...prev.c01, briefDescription: val },
              }));
            }}
            placeholder="We want a clean, fast website where customers can explore our services, check availability, and request a callback or booking..."
            aria-invalid={Boolean(showError('briefDescription'))}
            className={`${FIELD_TEXTAREA_CLASS} ${
              showError('briefDescription') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('briefDescription')} />
        </div>

        {/* Existing Website Status + Conditional Preservation */}
        <div className="space-y-3">
          <FieldLabel
            label="Existing Website Status"
            required
            helperText="If you already have a site live or in progress, we'll collect its URL and what to keep or improve."
          />
          <SingleSelectCardGrid
            options={EXISTING_SITE_OPTIONS}
            value={c.existingWebsiteStatus}
            onChange={(existingWebsiteStatus) => {
              onTouch('existingWebsiteStatus');
              onUpdate((prev) => ({
                ...prev,
                c01: { ...prev.c01, existingWebsiteStatus },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-3"
            testIdPrefix="c01-existing-status"
          />
          <InlineFieldError message={showError('existingWebsiteStatus')} />

          <ConditionalPanel
            visible={hasExistingSite}
            title="Existing Website Context"
            note="If you switch back to 'Starting From Scratch', any details entered here stay preserved safely in the background."
            testId="c01-existing-site-panel"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel
                  htmlFor="c01-existing-url"
                  label="Current Website URL"
                  required
                />
                <input
                  id="c01-existing-url"
                  data-testid="c01-existing-url"
                  type="url"
                  value={c.existingUrl}
                  onBlur={() => onTouch('existingUrl')}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((prev) => ({
                      ...prev,
                      c01: { ...prev.c01, existingUrl: val },
                    }));
                  }}
                  placeholder="https://yourcompany.com"
                  className={`${FIELD_INPUT_CLASS} ${
                    showError('existingUrl') ? FIELD_INPUT_ERROR_CLASS : ''
                  }`}
                />
                <InlineFieldError message={showError('existingUrl')} />
              </div>

              <div>
                <FieldLabel
                  htmlFor="c01-current-platform"
                  label="Current Platform / Tool"
                  optionalTag
                  glossaryTerm="CMS"
                />
                <input
                  id="c01-current-platform"
                  data-testid="c01-current-platform"
                  type="text"
                  value={c.currentPlatform}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((prev) => ({
                      ...prev,
                      c01: { ...prev.c01, currentPlatform: val },
                    }));
                  }}
                  placeholder="e.g., WordPress, Shopify, Wix, Custom HTML"
                  className={FIELD_INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <FieldLabel
                htmlFor="c01-retain-improve"
                label="What Works Today vs. What Should Improve?"
                optionalTag
              />
              <textarea
                id="c01-retain-improve"
                data-testid="c01-retain-improve"
                rows={2}
                value={c.retainOrImprove}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c01: { ...prev.c01, retainOrImprove: val },
                  }));
                }}
                placeholder="e.g., Keep existing blog articles and Google ranking; improve mobile speed and enquiry conversion."
                className={FIELD_TEXTAREA_CLASS}
              />
            </div>
          </ConditionalPanel>
        </div>

        {/* Main Problem or Opportunity */}
        <div>
          <FieldLabel
            htmlFor="c01-problem-solve"
            label="Primary Problem or Opportunity to Solve"
            required
            helperText="What business bottleneck or growth opportunity triggered this project right now?"
          />
          <textarea
            id="c01-problem-solve"
            data-testid="c01-problem-solve"
            rows={3}
            value={c.problemToSolve}
            onBlur={() => onTouch('problemToSolve')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c01: { ...prev.c01, problemToSolve: val },
              }));
            }}
            placeholder="e.g., Customers currently call repeatedly for basic tariff and availability questions; we want clear self-service pages and structured leads."
            aria-invalid={Boolean(showError('problemToSolve'))}
            className={`${FIELD_TEXTAREA_CLASS} ${
              showError('problemToSolve') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('problemToSolve')} />
        </div>

        {/* Priority & Conditional Fixed Deadline */}
        <div className="space-y-4">
          <div>
            <FieldLabel
              label="Project Urgency / Priority"
              required
            />
            <SingleSelectCardGrid
              options={PRIORITY_OPTIONS}
              value={c.priority}
              onChange={(priority) => {
                onTouch('priority');
                onUpdate((prev) => ({
                  ...prev,
                  c01: { ...prev.c01, priority },
                }));
              }}
              columnsClass="grid-cols-2 lg:grid-cols-4"
              testIdPrefix="c01-priority"
            />
            <InlineFieldError message={showError('priority')} />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] p-4">
            <label className="flex items-start justify-between gap-3 cursor-pointer">
              <span className="flex items-start gap-2.5">
                <CalendarClock className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <span>
                  <span className="block text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-zinc-200">
                    Is there a fixed external deadline?
                  </span>
                  <span className="block text-[11.5px] text-slate-500 dark:text-zinc-400">
                    Enable if launch is tied to an event, exhibition, season, or regulatory date.
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                data-testid="c01-fixed-deadline-toggle"
                checked={c.hasFixedDeadline}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onUpdate((prev) => ({
                    ...prev,
                    c01: { ...prev.c01, hasFixedDeadline: checked },
                  }));
                }}
                className="w-5 h-5 mt-0.5 accent-amber-500 rounded cursor-pointer shrink-0"
              />
            </label>
          </div>

          <ConditionalPanel
            visible={c.hasFixedDeadline}
            title="Fixed Deadline Details"
            testId="c01-fixed-deadline-panel"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel
                  htmlFor="c01-deadline-date"
                  label="Target Hard Deadline Date"
                  optionalTag
                />
                <input
                  id="c01-deadline-date"
                  data-testid="c01-deadline-date"
                  type="date"
                  value={c.fixedDeadlineDate}
                  onBlur={() => onTouch('fixedDeadlineNote')}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((prev) => ({
                      ...prev,
                      c01: { ...prev.c01, fixedDeadlineDate: val },
                    }));
                  }}
                  className={FIELD_INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel
                  htmlFor="c01-deadline-note"
                  label="Event or Campaign Driving Deadline"
                  required
                />
                <input
                  id="c01-deadline-note"
                  data-testid="c01-deadline-note"
                  type="text"
                  value={c.fixedDeadlineNote}
                  onBlur={() => onTouch('fixedDeadlineNote')}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((prev) => ({
                      ...prev,
                      c01: { ...prev.c01, fixedDeadlineNote: val },
                    }));
                  }}
                  placeholder="e.g., Peak tourist season launch / trade expo"
                  className={`${FIELD_INPUT_CLASS} ${
                    showError('fixedDeadlineNote') ? FIELD_INPUT_ERROR_CLASS : ''
                  }`}
                />
              </div>
            </div>
            <InlineFieldError message={showError('fixedDeadlineNote')} />
          </ConditionalPanel>
        </div>
      </div>
    );
  }

  if (activeComponent === 2) {
    const c = data.c02;

    return (
      <div className="space-y-6" data-testid="component-panel-02">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              htmlFor="c02-full-name"
              label="Full Name"
              required
            />
            <input
              id="c02-full-name"
              data-testid="c02-full-name"
              type="text"
              autoComplete="name"
              value={c.fullName}
              onBlur={() => onTouch('fullName')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c02: { ...prev.c02, fullName: val },
                }));
              }}
              placeholder="e.g., Rajesh Kulkarni"
              className={`${FIELD_INPUT_CLASS} ${
                showError('fullName') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('fullName')} />
          </div>

          <div>
            <FieldLabel
              htmlFor="c02-designation"
              label="Role / Designation"
              required
            />
            <input
              id="c02-designation"
              data-testid="c02-designation"
              type="text"
              value={c.designation}
              onBlur={() => onTouch('designation')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c02: { ...prev.c02, designation: val },
                }));
              }}
              placeholder="e.g., Founder, Managing Partner, Operations Lead"
              className={`${FIELD_INPUT_CLASS} ${
                showError('designation') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('designation')} />
          </div>
        </div>

        <div>
          <FieldLabel
            htmlFor="c02-business-email"
            label="Business Email Address"
            required
            helperText="Used to deliver your specification PDF and verify future revision requests."
          />
          <input
            id="c02-business-email"
            data-testid="c02-business-email"
            type="email"
            autoComplete="email"
            value={c.businessEmail}
            onBlur={() => onTouch('businessEmail')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c02: { ...prev.c02, businessEmail: val },
              }));
            }}
            placeholder="name@organization.com"
            className={`${FIELD_INPUT_CLASS} ${
              showError('businessEmail') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('businessEmail')} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <IntlPhoneInput
            id="c02-primary-phone"
            testId="c02-primary-phone"
            label="Primary Phone / WhatsApp"
            required
            countryCode={c.primaryPhoneCode}
            phoneNumber={c.primaryPhoneNumber}
            error={
              touched.primaryPhoneNumber || c.primaryPhoneNumber.length > 0
                ? errors.primaryPhoneNumber
                : undefined
            }
            onChangeCode={(primaryPhoneCode) =>
              onUpdate((prev) => ({
                ...prev,
                c02: { ...prev.c02, primaryPhoneCode },
              }))
            }
            onChangeNumber={(primaryPhoneNumber) => {
              onTouch('primaryPhoneNumber');
              onUpdate((prev) => ({
                ...prev,
                c02: { ...prev.c02, primaryPhoneNumber },
              }));
            }}
          />

          <IntlPhoneInput
            id="c02-alt-phone"
            testId="c02-alt-phone"
            label="Alternate Phone / WhatsApp"
            optionalTag
            countryCode={c.alternatePhoneCode}
            phoneNumber={c.alternatePhoneNumber}
            error={
              c.alternatePhoneNumber.length > 0
                ? errors.alternatePhoneNumber
                : undefined
            }
            onChangeCode={(alternatePhoneCode) =>
              onUpdate((prev) => ({
                ...prev,
                c02: { ...prev.c02, alternatePhoneCode },
              }))
            }
            onChangeNumber={(alternatePhoneNumber) =>
              onUpdate((prev) => ({
                ...prev,
                c02: { ...prev.c02, alternatePhoneNumber },
              }))
            }
          />
        </div>

        <div>
          <FieldLabel
            label="Preferred Communication Channel"
            required
          />
          <SingleSelectCardGrid
            options={CHANNEL_OPTIONS}
            value={c.preferredChannel}
            onChange={(preferredChannel) => {
              onTouch('preferredChannel');
              onUpdate((prev) => ({
                ...prev,
                c02: { ...prev.c02, preferredChannel },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            testIdPrefix="c02-channel"
          />
          <InlineFieldError message={showError('preferredChannel')} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              htmlFor="c02-contact-hours"
              label="Preferred Contact Hours"
              optionalTag
            />
            <input
              id="c02-contact-hours"
              data-testid="c02-contact-hours"
              type="text"
              value={c.contactHours}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c02: { ...prev.c02, contactHours: val },
                }));
              }}
              placeholder="e.g., Mon–Sat, 10:00 AM – 6:30 PM"
              className={FIELD_INPUT_CLASS}
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="c02-timezone"
              label="Timezone"
              optionalTag
            />
            <input
              id="c02-timezone"
              data-testid="c02-timezone"
              type="text"
              value={c.timezone}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c02: { ...prev.c02, timezone: val },
                }));
              }}
              placeholder="Asia/Kolkata (IST, UTC+5:30)"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // Component 03 — Decision-Making, Stakeholders & NDA
  const c = data.c03;
  const primaryContactLabel = data.c02.fullName.trim()
    ? `${data.c02.fullName.trim()}${
        data.c02.designation.trim() ? ` (${data.c02.designation.trim()})` : ''
      }`
    : '';

  return (
    <div className="space-y-6" data-testid="component-panel-03">
      {/* Final Decision-Maker Toggle */}
      <div className="space-y-3">
        <FieldLabel
          label="Are you the final decision-maker for project scope and commercial budget?"
          required
          glossaryTerm="SOW"
          helperText="Clear approval authority avoids late rework and speeds up sign-off."
        />
        <SingleSelectCardGrid
          options={[
            {
              id: 'yes',
              label: 'Yes — I approve scope & budget',
              description: 'Primary contact is the authorized signatory',
            },
            {
              id: 'no',
              label: 'No — Another signatory approves',
              description: 'Provide the final approver details below',
            },
          ]}
          value={c.isFinalDecisionMaker}
          onChange={(isFinalDecisionMaker) => {
            onTouch('isFinalDecisionMaker');
            onUpdate((prev) => ({
              ...prev,
              c03: { ...prev.c03, isFinalDecisionMaker },
            }));
          }}
          columnsClass="grid-cols-1 sm:grid-cols-2"
          testIdPrefix="c03-decision-maker"
        />
        <InlineFieldError message={showError('isFinalDecisionMaker')} />

        <ConditionalPanel
          visible={c.isFinalDecisionMaker === 'no'}
          title="Authorized Signatory / Final Decision-Maker"
          note="Switching back to 'Yes' hides this panel without erasing what you typed."
          testId="c03-signatory-panel"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel
                htmlFor="c03-signatory-name"
                label="Authorized Signatory Name"
                required
              />
              <input
                id="c03-signatory-name"
                data-testid="c03-signatory-name"
                type="text"
                value={c.signatoryName}
                onBlur={() => onTouch('signatoryName')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c03: { ...prev.c03, signatoryName: val },
                  }));
                }}
                placeholder="e.g., Suresh Naik"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('signatoryName') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('signatoryName')} />
            </div>

            <div>
              <FieldLabel
                htmlFor="c03-signatory-designation"
                label="Signatory Designation"
                required
              />
              <input
                id="c03-signatory-designation"
                data-testid="c03-signatory-designation"
                type="text"
                value={c.signatoryDesignation}
                onBlur={() => onTouch('signatoryDesignation')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c03: { ...prev.c03, signatoryDesignation: val },
                  }));
                }}
                placeholder="e.g., Managing Director / Trustee"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('signatoryDesignation')
                    ? FIELD_INPUT_ERROR_CLASS
                    : ''
                }`}
              />
              <InlineFieldError message={showError('signatoryDesignation')} />
            </div>
          </div>

          <div>
            <FieldLabel
              htmlFor="c03-signatory-contact"
              label="Signatory Email or Phone"
              required
            />
            <input
              id="c03-signatory-contact"
              data-testid="c03-signatory-contact"
              type="text"
              value={c.signatoryContact}
              onBlur={() => onTouch('signatoryContact')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c03: { ...prev.c03, signatoryContact: val },
                }));
              }}
              placeholder="e.g., director@company.com or +91 98XXXXXXXX"
              className={`${FIELD_INPUT_CLASS} ${
                showError('signatoryContact') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('signatoryContact')} />
          </div>
        </ConditionalPanel>
      </div>

      {/* Deliverables & Feedback Approver */}
      <div>
        <div className="flex items-end justify-between gap-2 mb-1.5 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <FieldLabel
              htmlFor="c03-approver"
              label="Content Provider & Deliverables Approver"
              required
              helperText="Who will provide copy/assets, consolidate team feedback, and approve design & launch milestones?"
            />
          </div>
          {primaryContactLabel && (
            <button
              type="button"
              data-testid="c03-copy-primary-btn"
              onClick={() => {
                onTouch('deliverablesApprover');
                onUpdate((prev) => ({
                  ...prev,
                  c03: { ...prev.c03, deliverablesApprover: primaryContactLabel },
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
          id="c03-approver"
          data-testid="c03-approver"
          type="text"
          value={c.deliverablesApprover}
          onBlur={() => onTouch('deliverablesApprover')}
          onChange={(e) => {
            const val = e.target.value;
            onUpdate((prev) => ({
              ...prev,
              c03: { ...prev.c03, deliverablesApprover: val },
            }));
          }}
          placeholder="e.g., Marketing Lead — Priya Deshmukh"
          className={`${FIELD_INPUT_CLASS} ${
            showError('deliverablesApprover') ? FIELD_INPUT_ERROR_CLASS : ''
          }`}
        />
        <InlineFieldError message={showError('deliverablesApprover')} />
      </div>

      {/* Other Stakeholders */}
      <div>
        <FieldLabel
          htmlFor="c03-other-stakeholders"
          label="Other Key Stakeholders or Reviewers"
          optionalTag
          helperText="List co-founders, IT contacts, or department heads who will review milestones."
        />
        <textarea
          id="c03-other-stakeholders"
          data-testid="c03-other-stakeholders"
          rows={2}
          value={c.otherStakeholders}
          onChange={(e) => {
            const val = e.target.value;
            onUpdate((prev) => ({
              ...prev,
              c03: { ...prev.c03, otherStakeholders: val },
            }));
          }}
          placeholder="e.g., Accounts head for billing review, branch manager for service tariffs"
          className={FIELD_TEXTAREA_CLASS}
        />
      </div>

      {/* Optional NDA Toggle */}
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] p-4">
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <span className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <span>
                <span className="block text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-zinc-200">
                  Mutual Non-Disclosure Agreement (NDA) Required?
                </span>
                <span className="block text-[11.5px] text-slate-500 dark:text-zinc-400">
                  Optional. Toggle on if a formal confidentiality agreement must be executed before sharing proprietary material.
                </span>
              </span>
            </span>
            <input
              type="checkbox"
              data-testid="c03-nda-toggle"
              checked={c.ndaRequired}
              onChange={(e) => {
                const checked = e.target.checked;
                onUpdate((prev) => ({
                  ...prev,
                  c03: { ...prev.c03, ndaRequired: checked },
                }));
              }}
              className="w-5 h-5 mt-0.5 accent-amber-500 rounded cursor-pointer shrink-0"
            />
          </label>
        </div>

        <ConditionalPanel
          visible={c.ndaRequired}
          title="Confidentiality / NDA Notes"
          testId="c03-nda-panel"
        >
          <div>
            <FieldLabel
              htmlFor="c03-nda-notes"
              label="NDA Format or Special Requirements"
              optionalTag
            />
            <textarea
              id="c03-nda-notes"
              data-testid="c03-nda-notes"
              rows={2}
              value={c.ndaNotes}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c03: { ...prev.c03, ndaNotes: val },
                }));
              }}
              placeholder="e.g., Please send YouBeeForge mutual NDA template, or we will share our company NDA."
              className={FIELD_TEXTAREA_CLASS}
            />
          </div>
        </ConditionalPanel>
      </div>
    </div>
  );
};
