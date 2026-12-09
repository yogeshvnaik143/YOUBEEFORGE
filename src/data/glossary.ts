import type { GlossaryTermKey } from '../types/discovery';

export interface GlossaryEntry {
  term: GlossaryTermKey;
  definition: string;
}

/**
 * Plain-language technical glossary sourced from the Website Project Intake Guide.
 * Used across inline (i) hover/tap tooltips so non-technical clients understand
 * technical options without jargon barriers.
 */
export const PLAIN_LANGUAGE_GLOSSARY: Record<GlossaryTermKey, GlossaryEntry> = {
  CMS: {
    term: 'CMS',
    definition:
      'Content Management System. Lets authorized staff update pages, images, products or articles without changing code.',
  },
  DNS: {
    term: 'DNS',
    definition:
      "The domain's configuration that directs visitors and services to the correct servers.",
  },
  Hosting: {
    term: 'Hosting',
    definition:
      'The server or cloud service where the website or application runs.',
  },
  Domain: {
    term: 'Domain',
    definition: 'The website address, such as example.com.',
  },
  API: {
    term: 'API',
    definition:
      'A defined way for one software system to request data or actions from another.',
  },
  Webhook: {
    term: 'Webhook',
    definition:
      'An automatic message sent from one system to another when a specific event happens.',
  },
  Authentication: {
    term: 'Authentication',
    definition:
      'The process of checking who a user is, such as by password or one-time code.',
  },
  Authorization: {
    term: 'Authorization',
    definition:
      'The rules that decide what an authenticated user is allowed to see or do.',
  },
  'Role-based access': {
    term: 'Role-based access',
    definition:
      'A way to grant permissions according to roles such as admin, staff or customer.',
  },
  Database: {
    term: 'Database',
    definition:
      'A structured place where application information is stored and managed.',
  },
  'Cloud storage': {
    term: 'Cloud storage',
    definition:
      'A service for storing uploaded files, images, documents or backups.',
  },
  'Staging environment': {
    term: 'Staging environment',
    definition:
      'A private test version used to review changes before the live website is updated.',
  },
  'CI/CD': {
    term: 'CI/CD',
    definition: 'Automated processes that test and deploy code changes.',
  },
  MFA: {
    term: 'MFA',
    definition:
      'Multi-factor authentication. Requires more than one proof of identity to sign in.',
  },
  SEO: {
    term: 'SEO',
    definition:
      'Search Engine Optimization. Practices that help search engines understand and list website pages.',
  },
  Analytics: {
    term: 'Analytics',
    definition:
      'Measurement of visits, actions and conversions on the website.',
  },
  SLA: {
    term: 'SLA',
    definition:
      'Service Level Agreement. A contract defining service availability, support or response commitments.',
  },
  MVP: {
    term: 'MVP',
    definition:
      'Minimum Viable Product. The smallest useful first release that can be expanded later.',
  },
  SOW: {
    term: 'SOW',
    definition:
      'Statement of Work. A document that defines agreed deliverables, scope, schedule and responsibilities.',
  },
  EULA: {
    term: 'EULA',
    definition:
      'End User Licence Agreement. Terms governing use of licensed software; not automatically the right contract for every custom website project.',
  },
};

export const GLOSSARY_TERM_KEYS = Object.keys(
  PLAIN_LANGUAGE_GLOSSARY
) as GlossaryTermKey[];
