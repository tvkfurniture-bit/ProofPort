import type { ServiceOffering, TradeFamily } from '../types';

export const GAS_API_URL: string =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GAS_API_URL) || '';

export const APP_META = {
  name: 'ProofPort',
  tagline: 'Verified Skills & Work Passport Network',
  supportEmail: 'support@proofport.network',
  pilotTargets: {
    candidates: 100,
    employers: 5
  },
  maxUploadBytes: 5 * 1024 * 1024,
  allowedMimes: ['image/jpeg', 'image/png', 'application/pdf']
} as const;

export const SOCIAL_LINKS = {
  linkedin: 'https://www.linkedin.com',
  x: 'https://x.com',
  youtube: 'https://www.youtube.com',
  whatsappCommunity: 'https://whatsapp.com'
} as const;

export const TRADE_META: Record<
  TradeFamily,
  { label: string; short: string; pilotFocus: boolean; summary: string }
> = {
  WELDER: {
    label: 'Welders (SMAW / GTAW)',
    short: 'Welding',
    pilotFocus: true,
    summary: '6G pipe welding, TIG root passes, weld coupon bend/X-ray proof & WPS adherence.'
  },
  QC_INSPECTOR: {
    label: 'QC Inspectors (VT / NDT)',
    short: 'QC & NDT',
    pilotFocus: true,
    summary: 'Visual weld gauges, ITP sign-offs, liquid penetrant & ultrasonic flaw sizing.'
  },
  MAINT_TECH: {
    label: 'Maintenance Technicians',
    short: 'Maintenance',
    pilotFocus: false,
    summary: 'Industrial motor controls, VFD troubleshooting, LOTO safety & preventive SOPs.'
  },
  QA_TESTER: {
    label: 'Software Testers (QA)',
    short: 'Software QA',
    pilotFocus: false,
    summary: 'Automated E2E & API regression suites, defect triage logs & release sign-off.'
  }
};

export const HIRING_FEE_CONSTANTS = {
  percent: 0.08,
  minFee: 250,
  maxFee: 1200,
  flatFallback: 450
} as const;

export function calculateHiringFeePreview(monthlyRate: number): number {
  if (!isFinite(monthlyRate) || monthlyRate <= 0) return HIRING_FEE_CONSTANTS.flatFallback;
  const raw = Math.round((monthlyRate * HIRING_FEE_CONSTANTS.percent + Number.EPSILON) * 100) / 100;
  return Math.max(HIRING_FEE_CONSTANTS.minFee, Math.min(HIRING_FEE_CONSTANTS.maxFee, raw));
}

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    slug: 'welder-practical-passport',
    category: 'ASSESSMENT',
    title: 'Welder Practical Verification (SMAW / GTAW)',
    subtitle: 'Evidence-backed 6G & TIG Work Passport with QR authenticity seal',
    tradeFamily: 'WELDER',
    badge: 'Pilot Launch Trade',
    priceLabel: '$35 – $120',
    billingUnit: 'per skill tier (L1–L3)',
    description:
      'Validate hands-on SMAW and GTAW pipe/plate welding competence through practical test coupons, safety compliance scoring, and accredited assessor sign-off.',
    scopeSpecs: [
      'Level 1 ($35): Root tacking, electrode handling, PPE & setup verification',
      'Level 2 ($75): 3G/5G/6G visual + bend coupon evaluation (12-month validity)',
      'Level 3 ($120): X-ray / UT zero-defect dossier with mandatory Admin audit',
      'Weighted Rubric: 50% Practical + 30% Safety (min 70%) + 20% Documentation'
    ],
    eligibility: [
      'Pipeline, structural, offshore, and fabrication welders',
      'Upload coupon photos, welder qualification records (WQR), or site logs (<= 5 MB)',
      'Supports remote evidence verification or scheduled practical site evaluation'
    ],
    benefits: [
      'Tamper-evident PP-XXXX-XXXX QR code shareable on WhatsApp & LinkedIn',
      'Automated 30-day & 7-day certification renewal alerts',
      'Priority visibility in capability-first Employer & Staffing Agency searches'
    ],
    faqs: [
      {
        q: 'How long does Welder verification stay active?',
        a: 'Standard SMAW/GTAW verified skill badges remain active for 12 months before automated renewal reminders trigger.'
      },
      {
        q: 'What if my safety score is below 70%?',
        a: 'Safety is a mandatory gate across all industrial trades. Any safety score below 70% fails the assessment regardless of composite score.'
      }
    ],
    ctaLabel: 'Build Welder Passport',
    ctaPath: '/register?role=CANDIDATE&trade=WELDER',
    relatedSlugs: ['qc-inspector-ndt-passport', 'employer-pilot-partner']
  },
  {
    slug: 'qc-inspector-ndt-passport',
    category: 'ASSESSMENT',
    title: 'QC Inspector & NDT Verification',
    subtitle: 'Visual inspection, ITP sign-off & UT/PT practical verification',
    tradeFamily: 'QC_INSPECTOR',
    badge: 'Pilot Launch Trade',
    priceLabel: '$40 – $145',
    billingUnit: 'per skill tier (L1–L3)',
    description:
      'Demonstrate calibrated inspection capability across visual weld gauging, NCR reporting, liquid penetrant (PT), and ultrasonic testing (UT) with verifiable evidence.',
    scopeSpecs: [
      'Level 1 ($40): Fillet/bridge-cam gauge readings & defect identification',
      'Level 2 ($85): Complete weld map inspection log & NCR drafting (24-mo validity)',
      'Level 3 ($145): Full ITP audit, WPS/PQR review & complex flaw sizing',
      'Includes automated expiry tracking for NDT credentials'
    ],
    eligibility: [
      'QA/QC welding inspectors, NDT technicians, and mechanical turnover inspectors',
      'Prior inspection dossiers, calibration sheets, or NDT certificates required'
    ],
    benefits: [
      'Proves real documentation precision rather than unverified CV buzzwords',
      'Employers verify your exact inspection standard and expiry status in seconds'
    ],
    faqs: [
      {
        q: 'Can employers inspect my uploaded reports?',
        a: 'Only verified evidence items are visible to active verified employers, while raw personal contact details stay masked until you consent.'
      }
    ],
    ctaLabel: 'Start QC Verification',
    ctaPath: '/register?role=CANDIDATE&trade=QC_INSPECTOR',
    relatedSlugs: ['welder-practical-passport', 'agency-pro-subscription']
  },
  {
    slug: 'maintenance-tech-passport',
    category: 'ASSESSMENT',
    title: 'Industrial Maintenance Technician Passport',
    subtitle: 'Motor controls, VFD diagnostics & Lockout-Tagout verification',
    tradeFamily: 'MAINT_TECH',
    badge: 'Extensible Trade',
    priceLabel: '$35 – $115',
    billingUnit: 'per skill tier (L1–L3)',
    description:
      'Validate zero-energy Lockout-Tagout execution, 3-phase motor troubleshooting, and preventive maintenance SOP discipline.',
    scopeSpecs: [
      'Level 1 ($35): LOTO isolation steps & insulation resistance testing',
      'Level 2 ($75): Schematic fault isolation & contactor/VFD diagnostics',
      'Level 3 ($115): PLC/VFD commissioning & preventive SOP authoring (18-mo validity)'
    ],
    eligibility: [
      'Electrical, mechanical, and plant reliability technicians',
      'Requires maintenance logs, LOTO checklists, or trade school sign-offs'
    ],
    benefits: [
      'Reduces plant onboarding safety briefings by proving LOTO rigor upfront',
      'Portable record across industrial contractors and facility operators'
    ],
    faqs: [
      {
        q: 'Are multi-trade skills supported on one Passport?',
        a: 'Yes. Candidates can hold verified badges across multiple trade families on a single portable Passport ID.'
      }
    ],
    ctaLabel: 'Create Technician Passport',
    ctaPath: '/register?role=CANDIDATE&trade=MAINT_TECH',
    relatedSlugs: ['qc-inspector-ndt-passport', 'contractor-enterprise-plan']
  },
  {
    slug: 'software-qa-passport',
    category: 'ASSESSMENT',
    title: 'Software QA & Test Automation Passport',
    subtitle: 'Deterministic E2E suites, API assertions & defect triage proof',
    tradeFamily: 'QA_TESTER',
    badge: 'Digital Trade',
    priceLabel: '$30 – $110',
    billingUnit: 'per skill tier (L1–L3)',
    description:
      'Prove hands-on QA engineering skill using real test execution reports, reproducible defect logs, and automated API regression artifacts.',
    scopeSpecs: [
      'Level 1 ($30): Reproducible defect triage & acceptance checklist evidence',
      'Level 2 ($65): Automated REST API & E2E regression suite verification',
      'Level 3 ($110): Security boundary testing & release readiness audit'
    ],
    eligibility: [
      'Manual QA analysts, SDETs, and release quality engineers',
      'Submit test run PDFs, sanitized bug logs, or repository execution links'
    ],
    benefits: [
      'Eliminates generic resume padding with inspected QA execution artifacts',
      'Supports remote evidence assessment worldwide'
    ],
    faqs: [
      {
        q: 'Do I need to expose proprietary client code?',
        a: 'No. Submit sanitized test structure reports or public portfolio test suites.'
      }
    ],
    ctaLabel: 'Build QA Passport',
    ctaPath: '/register?role=CANDIDATE&trade=QA_TESTER',
    relatedSlugs: ['agency-pro-subscription', 'employer-pilot-partner']
  },
  {
    slug: 'employer-pilot-partner',
    category: 'EMPLOYER_PLAN',
    title: 'Employer Pilot Partner Plan',
    subtitle: '90-day validation access for the first 5 technical employers',
    badge: 'Pilot Cohort (5 Slots)',
    priceLabel: '$0',
    billingUnit: '90-day pilot validation',
    description:
      'Designed for staffing agencies and industrial contractors joining our initial 100-candidate / 5-employer validation cohort to test capability-based hiring.',
    scopeSpecs: [
      'Up to 15 active candidate shortlists',
      'Full capability filter search across non-expired verified badges',
      'Calendar interview scheduling & verified post-hire feedback submission',
      'Standard hiring success fee applies only on confirmed hires'
    ],
    eligibility: [
      'Verified staffing agencies, industrial contractors, and direct technical employers',
      'Requires company registration review by ProofPort Administration'
    ],
    benefits: [
      'Zero monthly software fee during the 90-day pilot period',
      'Direct influence on trade rubric priorities and saved-search alerts'
    ],
    faqs: [
      {
        q: 'When are candidate email and phone unsealed?',
        a: 'Contact info is unsealed only when your company holds an ACTIVE verified plan and the candidate has enabled contact sharing.'
      }
    ],
    ctaLabel: 'Apply for Employer Pilot',
    ctaPath: '/register?role=EMPLOYER&plan=PILOT',
    relatedSlugs: ['agency-pro-subscription', 'contractor-enterprise-plan']
  },
  {
    slug: 'agency-pro-subscription',
    category: 'EMPLOYER_PLAN',
    title: 'Agency Pro Subscription',
    subtitle: 'High-velocity capability search & weekly talent match digests',
    badge: 'Most Popular',
    priceLabel: '$199',
    billingUnit: 'per 30 days',
    description:
      'Built for technical staffing agencies placing welders, inspectors, and technicians who need rapid, pre-vetted shortlists and zero expired certs.',
    scopeSpecs: [
      'Up to 100 active candidate shortlists',
      'AI natural-language capability search translator',
      'Automated weekly Saved Search Match Digests via email',
      'Full Drive PDF invoicing & deterministic placement tracking'
    ],
    eligibility: [
      'Verified staffing agencies and technical recruitment teams'
    ],
    benefits: [
      'Slash candidate screening time by filtering on scored practical rubrics',
      'Reduce client site rejections with verified evidence inspection'
    ],
    faqs: [
      {
        q: 'How are invoices settled?',
        a: 'Invoices are generated deterministically as PDFs in your Billing center. Submit your EFT/transfer reference for Admin confirmation.'
      }
    ],
    ctaLabel: 'Choose Agency Pro',
    ctaPath: '/register?role=EMPLOYER&plan=GROWTH',
    relatedSlugs: ['employer-pilot-partner', 'contractor-enterprise-plan']
  },
  {
    slug: 'contractor-enterprise-plan',
    category: 'EMPLOYER_PLAN',
    title: 'Contractor Enterprise Plan',
    subtitle: 'Unlimited-scale mobilization compliance for industrial contractors',
    badge: 'Mobilization Ready',
    priceLabel: '$499',
    billingUnit: 'per 30 days',
    description:
      'Full workforce mobilization support for EPC contractors managing multi-site compliance, Level-3 NDT dossiers, and high-volume trade hiring.',
    scopeSpecs: [
      'Up to 1,000 active shortlists across all trade families',
      'Access to Level-3 Master / NDT Admin-audited evidence previews',
      'Priority assessor slot coordination & custom taxonomy requests',
      'Dedicated placement ledger and multi-site compliance alerts'
    ],
    eligibility: [
      'EPC contractors, energy/marine fabricators, and multi-site operators'
    ],
    benefits: [
      'Continuous automated monitoring prevents mobilizing expired certifications',
      'Portable cross-border talent tracking across project cycles'
    ],
    faqs: [
      {
        q: 'Can we sponsor assessments for our existing workforce?',
        a: 'Yes. Candidates can book assessments and invoices can be reconciled through your company billing workflow.'
      }
    ],
    ctaLabel: 'Select Enterprise',
    ctaPath: '/register?role=EMPLOYER&plan=ENTERPRISE',
    relatedSlugs: ['agency-pro-subscription', 'training-partner-assessor']
  },
  {
    slug: 'training-partner-assessor',
    category: 'PARTNER_PROGRAM',
    title: 'Training Provider & Assessor Network',
    subtitle: 'Conduct practical evaluations & track referred cohort graduates',
    badge: 'Partner Program',
    priceLabel: 'Partner Rev-Share',
    billingUnit: 'per verified cohort',
    description:
      'Trade schools, welding institutes, and accredited inspectors can join ProofPort to issue portable digital Work Passports to graduates and conduct rubric scoring.',
    scopeSpecs: [
      'Dedicated Assessor Workbench with Calendar scheduling & AI pre-review brief',
      'Unique partner referral code tracking candidate cohort conversions',
      'Standardized 3-axis rubric (Practical, Safety, Documentation)'
    ],
    eligibility: [
      'Accredited technical training centers, CWI/CSWIP/NDT inspectors, and senior QA leads',
      'Requires credential verification by ProofPort Administration'
    ],
    benefits: [
      'Differentiate your graduates with verifiable employer-trusted credentials',
      'Track placement outcomes and partner referrals transparently'
    ],
    faqs: [
      {
        q: 'How are Level-3 certifications governed?',
        a: 'All Level-3 Master/NDT passes route automatically to a secondary ProofPort Administrator review to preserve network integrity.'
      }
    ],
    ctaLabel: 'Apply as Assessor / Partner',
    ctaPath: '/register?role=ASSESSOR',
    relatedSlugs: ['welder-practical-passport', 'qc-inspector-ndt-passport']
  }
];
