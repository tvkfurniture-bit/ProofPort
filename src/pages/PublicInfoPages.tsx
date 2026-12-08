import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, CheckCircle2, Mail, Search, Send, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { Button, Card, FormInput, FormSelect, FormTextarea, StatusBadge } from '../components/UI';
import { BeforeAfterComparisonVisual, VerificationWorkflowVisual } from '../components/Visuals';
import {
  APP_META,
  HIRING_FEE_CONSTANTS,
  SERVICE_OFFERINGS
} from '../config/constants';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

// --- 1. How It Works ---
export const HowItWorksPage: React.FC = () => (
  <PublicLayout>
    <section className="border-b border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <StatusBadge status="ACTIVE" className="mb-3" />
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          How ProofPort Validates Real Technical Capability
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Every Work Passport is backed by evidence stored in isolated Google Drive vaults, deterministic rubric
          scoring, automated expiry monitoring, and verified post-hire feedback.
        </p>
      </div>
    </section>

    <section className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <VerificationWorkflowVisual />

      <div className="grid gap-6 md:grid-cols-3">
        <Card title="1. Candidate Journey" subtitle="Workers own their portable skill proof">
          <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            <li>1. Register &amp; receive unique <code className="font-mono">PP-XXXX-XXXX</code> ID.</li>
            <li>2. Claim competencies from trade rubrics &amp; attach test/cert files.</li>
            <li>3. Book practical assessment &amp; earn scored badges.</li>
            <li>4. Share QR passport via WhatsApp or LinkedIn; receive renewal alerts.</li>
          </ol>
        </Card>
        <Card title="2. Employer &amp; Agency Journey" subtitle="Filter by proof, not resume fluff">
          <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            <li>1. Register organization &amp; pass Admin company check.</li>
            <li>2. Search verified non-expired badges &amp; rubric scores.</li>
            <li>3. Shortlist, unseal consented contact details &amp; book interviews.</li>
            <li>4. Confirm hire &amp; submit verified post-placement rating.</li>
          </ol>
        </Card>
        <Card title="3. Assessor &amp; Governance" subtitle="Strict human-in-the-loop integrity">
          <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            <li>1. Review isolated Drive evidence &amp; AI pre-review checklist.</li>
            <li>2. Conduct practical site or remote evaluation via Calendar.</li>
            <li>3. Score Practical (50%), Safety (30%), Docs (20%).</li>
            <li>4. Level-3 Master/NDT badges route to secondary Admin approval.</li>
          </ol>
        </Card>
      </div>

      <BeforeAfterComparisonVisual />
    </section>
  </PublicLayout>
);

// --- 2. Pricing & Deterministic Fee Calculator ---
export const PricingPage: React.FC = () => {
  const [platformCurrency, setPlatformCurrency] = useState('USD');
  const [platformSymbol, setPlatformSymbol] = useState('$');
  const [planCode, setPlanCode] = useState<'PILOT' | 'GROWTH' | 'ENTERPRISE'>('GROWTH');
  const [hiresCount, setHiresCount] = useState(2);
  const [monthlyRate, setMonthlyRate] = useState(4000);
  const [assessmentsSponsored, setAssessmentsSponsored] = useState(3);
  const [assessmentTierFee, setAssessmentTierFee] = useState(75);
  const [taxPercent, setTaxPercent] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .getPricingAndStats()
      .then((res) => {
        if (active && res.currency) {
          setPlatformCurrency(res.currency);
          setPlatformSymbol(res.currencySymbol || '$');
        }
      })
      .catch(() => {
        // Fall back gracefully to defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const calc = useMemo(() => {
    const planPrice = planCode === 'PILOT' ? 0 : planCode === 'GROWTH' ? 199 : 499;

    let perHireFee = HIRING_FEE_CONSTANTS.flatFallbackUsd;
    if (isFinite(monthlyRate) && monthlyRate > 0) {
      const raw = monthlyRate * HIRING_FEE_CONSTANTS.percent;
      perHireFee = Math.max(HIRING_FEE_CONSTANTS.minFeeUsd, Math.min(HIRING_FEE_CONSTANTS.maxFeeUsd, raw));
    }
    perHireFee = Math.round((perHireFee + Number.EPSILON) * 100) / 100;

    const totalHireFees = Math.round((perHireFee * Math.max(0, hiresCount) + Number.EPSILON) * 100) / 100;
    const totalAssessmentFees =
      Math.round((Math.max(0, assessmentsSponsored) * assessmentTierFee + Number.EPSILON) * 100) / 100;

    const subtotal = Math.round((planPrice + totalHireFees + totalAssessmentFees + Number.EPSILON) * 100) / 100;
    const taxAmount =
      Math.round((subtotal * (Math.max(0, Math.min(50, taxPercent)) / 100) + Number.EPSILON) * 100) / 100;
    const grandTotal = Math.round((subtotal + taxAmount + Number.EPSILON) * 100) / 100;

    return {
      planPrice,
      perHireFee,
      totalHireFees,
      totalAssessmentFees,
      subtotal,
      taxAmount,
      grandTotal
    };
  }, [planCode, hiresCount, monthlyRate, assessmentsSponsored, assessmentTierFee, taxPercent]);

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-cobalt-100 bg-cobalt-50 px-3.5 py-1 text-xs font-bold text-cobalt-700 dark:border-sky-900 dark:bg-sky-950/70 dark:text-sky-300">
            <ShieldCheck className="h-4 w-4" />
            <span>Platform Currency: {platformCurrency} ({platformSymbol})</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Transparent, Deterministic Pricing
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Zero hidden fees. Employer subscription plans, assessment tiers, and capped hiring success fees follow
            exact, auditable calculation rules denominated in {platformCurrency}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {SERVICE_OFFERINGS.filter((o) => o.category === 'EMPLOYER_PLAN').map((plan) => {
            const priceVal = plan.slug === 'employer-pilot-partner' ? 0 : plan.slug === 'agency-pro-subscription' ? 199 : 499;
            const priceLabel = priceVal === 0 ? 'Free' : `${platformSymbol}${priceVal} ${platformCurrency}`;

            return (
              <Card key={plan.slug} className="flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-cobalt-600 dark:text-sky-400">
                    {plan.badge}
                  </span>
                  <h2 className="mt-2 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {plan.title}
                  </h2>
                  <p className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                    {priceLabel}{' '}
                    <span className="text-xs font-normal text-slate-500">/ {plan.billingUnit}</span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    {plan.scopeSpecs.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified-600" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6">
                  <Link to={plan.ctaPath}>
                    <Button className="w-full">{plan.ctaLabel}</Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Interactive Deterministic Fee Calculator in Admin Platform Currency */}
        <Card
          title={`Deterministic Fee & Cost Calculator (${platformCurrency})`}
          subtitle={`Matches ProofPort BillingService rules denominated in ${platformCurrency}`}
          action={<Calculator className="h-5 w-5 text-cobalt-600 dark:text-sky-400" />}
        >
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <FormSelect
                label="Employer Subscription Plan"
                value={planCode}
                onChange={(e) => setPlanCode(e.target.value as typeof planCode)}
              >
                <option value="PILOT">Pilot Partner (Free / 90 days)</option>
                <option value="GROWTH">Agency Pro ({platformSymbol}199 / 30 days)</option>
                <option value="ENTERPRISE">Contractor Enterprise ({platformSymbol}499 / 30 days)</option>
              </FormSelect>
              <FormInput
                label="Confirmed Hires"
                type="number"
                min={0}
                value={hiresCount}
                onChange={(e) => setHiresCount(Number(e.target.value))}
              />
              <FormInput
                label={`Agreed Monthly Worker Rate (${platformCurrency})`}
                type="number"
                min={0}
                value={monthlyRate}
                helper={`8% placement fee clamped to ${platformSymbol}${HIRING_FEE_CONSTANTS.minFeeUsd}–${platformSymbol}${HIRING_FEE_CONSTANTS.maxFeeUsd}`}
                onChange={(e) => setMonthlyRate(Number(e.target.value))}
              />
              <FormInput
                label="Sponsored Assessments"
                type="number"
                min={0}
                value={assessmentsSponsored}
                onChange={(e) => setAssessmentsSponsored(Number(e.target.value))}
              />
              <FormSelect
                label="Assessment Tier"
                value={assessmentTierFee}
                onChange={(e) => setAssessmentTierFee(Number(e.target.value))}
              >
                <option value={35}>Level 1 Foundation ({platformSymbol}35 {platformCurrency})</option>
                <option value={75}>Level 2 Practical Trade ({platformSymbol}75 {platformCurrency})</option>
                <option value={120}>Level 3 Master / NDT ({platformSymbol}120 {platformCurrency})</option>
              </FormSelect>
              <FormInput
                label="Applicable Tax Rate (%)"
                type="number"
                min={0}
                max={50}
                value={taxPercent}
                onChange={(e) => setTaxPercent(Number(e.target.value))}
              />
            </div>

            <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-900 lg:col-span-5">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                Deterministic Breakdown ({platformCurrency})
              </h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">Subscription Plan</dt>
                  <dd className="font-mono font-semibold">
                    {platformSymbol}{calc.planPrice.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">
                    Placement Fee ({hiresCount} × {platformSymbol}{calc.perHireFee.toFixed(2)})
                  </dt>
                  <dd className="font-mono font-semibold">
                    {platformSymbol}{calc.totalHireFees.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">
                    Assessments ({assessmentsSponsored} × {platformSymbol}{assessmentTierFee})
                  </dt>
                  <dd className="font-mono font-semibold">
                    {platformSymbol}{calc.totalAssessmentFees.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-800">
                  <dt className="text-slate-600 dark:text-slate-300">Subtotal</dt>
                  <dd className="font-mono font-semibold">
                    {platformSymbol}{calc.subtotal.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">Tax ({taxPercent}%)</dt>
                  <dd className="font-mono font-semibold">
                    {platformSymbol}{calc.taxAmount.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between border-t-2 border-cobalt-600 pt-3 text-base font-extrabold text-cobalt-700 dark:border-sky-400 dark:text-sky-300">
                  <dt>Estimated Total</dt>
                  <dd className="font-mono">
                    {platformSymbol}{calc.grandTotal.toFixed(2)} {platformCurrency}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
};

// --- 3. About Page ---
export const AboutPage: React.FC = () => (
  <PublicLayout>
    <section className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div>
        <StatusBadge status="PILOT" className="mb-3" />
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Building Cross-Border Trust for Technical Talent
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          ProofPort was designed to solve a costly mismatch in technical hiring: skilled tradespeople and specialists
          have hands-on competence that paper CVs fail to prove, while staffing agencies and contractors spend excessive
          time re-verifying credentials across every project.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Card title="Phase-1 Validation Wedge" subtitle="100 Candidates • 5 Employers">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            We focus initially on Welders and QC Inspectors—high-consequence roles where weld quality, NDT precision,
            and safety compliance matter immediately—before expanding across Maintenance and QA Testing.
          </p>
        </Card>
        <Card title="Human Governance &amp; Privacy" subtitle="Zero fake badges or contact scraping">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Every skill badge requires structured evidence and human assessment. Master Level-3 credentials and confirmed
            hires undergo mandatory Administrator review, and candidate contacts stay protected behind active consent.
          </p>
        </Card>
      </div>
    </section>
  </PublicLayout>
);

// --- 4. FAQ Page ---
const ALL_FAQS = [
  {
    cat: 'Candidates',
    q: 'How much does creating a Work Passport cost?',
    a: 'Registering, building your Passport profile, and uploading initial work evidence is free. Fees apply only when booking scored practical assessments (which can also be sponsored by training providers or employers).'
  },
  {
    cat: 'Candidates',
    q: 'What file types and sizes can I upload to the Evidence Vault?',
    a: 'Direct web uploads accept JPEG, PNG, and PDF files up to 5 MB stored privately in Google Drive. Larger inspection videos or packets can be submitted via our linked Google Form packet option.'
  },
  {
    cat: 'Employers',
    q: 'How do employers verify a candidate passport without creating an account?',
    a: 'Any third party can visit /verify and enter a candidate’s PP-XXXX-XXXX verification code (or scan their QR seal) to confirm active verified badges and expiry dates without exposing private phone/email data.'
  },
  {
    cat: 'Employers',
    q: 'How do hiring success fees work?',
    a: 'When an employer confirms a hire and an Administrator approves the placement, a deterministic fee (8% of first-month rate, capped between 250 and 1,200 in the platform currency, or 450 flat if rate is unspecified) is invoiced as a Drive PDF.'
  },
  {
    cat: 'Security',
    q: 'How are invoices paid and confirmed?',
    a: 'ProofPort issues deterministic PDF invoices in the platform operating currency. Customers settle via EFT/bank transfer and submit their payment reference in-app for Administrator confirmation.'
  }
];

export const FaqPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const filtered = ALL_FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase()) ||
      f.cat.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PublicLayout>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h1>
        <div className="relative mt-6 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter questions..."
            aria-label="Filter FAQs"
            className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="mt-8 space-y-4">
          {filtered.map((item) => (
            <Card key={item.q}>
              <span className="font-mono text-[11px] font-bold uppercase text-cobalt-600 dark:text-sky-400">
                {item.cat}
              </span>
              <h2 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">{item.q}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
            </Card>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
};

// --- 5. Contact & Lead Capture Page ---
export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [recordType, setRecordType] = useState<'LEAD' | 'SUPPORT'>('LEAD');
  const [subject, setSubject] = useState('Employer Pilot Cohort Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.submitPublicLead({
        name,
        email,
        subject,
        message,
        recordType,
        utmSource: 'contact_page'
      });
      setSubmittedTicket(res.ticketId);
      setMessage('');
      showToast({ type: 'success', title: 'Inquiry Received', message: `Reference ${res.ticketId} logged.` });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: err instanceof Error ? err.message : 'Unable to submit form.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Connect with ProofPort
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Interested in joining the 5-Employer Pilot, onboarding a Training Center cohort, or requesting support?
              Submissions log directly into our Support &amp; Lead workflow with automated follow-ups.
            </p>
            <div className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-cobalt-600 dark:text-sky-400" />
                <span>{APP_META.supportEmail}</span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-verified-600" />
                <span>Automated Day-3 &amp; Day-7 pilot follow-up active</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card title="Send Inquiry or Support Request">
              {submittedTicket ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/40">
                  <p className="font-display text-base font-bold text-emerald-800 dark:text-emerald-300">
                    Thank you! Reference ID: {submittedTicket}
                  </p>
                  <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">
                    Your inquiry has been recorded in our operational queue.
                  </p>
                  <Button className="mt-4" size="sm" variant="secondary" onClick={() => setSubmittedTicket(null)}>
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormInput
                      label="Your Name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                    />
                    <FormInput
                      label="Work Email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormSelect
                      label="Inquiry Type"
                      value={recordType}
                      onChange={(e) => setRecordType(e.target.value as 'LEAD' | 'SUPPORT')}
                    >
                      <option value="LEAD">Pilot / Partnership / Employer Lead</option>
                      <option value="SUPPORT">Technical Support</option>
                    </FormSelect>
                    <FormInput
                      label="Subject"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                  </div>
                  <FormTextarea
                    label="Message"
                    rows={4}
                    required
                    minLength={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your trade roles, hiring volume, or question..."
                  />
                  <Button type="submit" loading={submitting} icon={<Send className="h-4 w-4" />}>
                    Submit Inquiry
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

// --- 6. Legal Pages ---
const LegalWrapper: React.FC<{ title: string; updated: string; sections: Array<{ h: string; p: string }> }> = ({
  title,
  updated,
  sections
}) => (
  <PublicLayout>
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">{title}</h1>
      <p className="mt-1 font-mono text-xs text-slate-500">Effective: {updated}</p>
      <div className="mt-8 space-y-6">
        {sections.map((s) => (
          <Card key={s.h} title={s.h}>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.p}</p>
          </Card>
        ))}
      </div>
    </article>
  </PublicLayout>
);

export const PrivacyPage: React.FC = () => (
  <LegalWrapper
    title="Privacy &amp; Consent Policy"
    updated="2026-01-01"
    sections={[
      {
        h: '1. Data Collection & Isolated Storage',
        p: 'ProofPort stores structured profile, skill, and ledger records in Google Sheets and uploaded evidence documents inside private Google Drive folders accessible strictly via server-side authorization.'
      },
      {
        h: '2. Candidate Contact Masking & Public Verification',
        p: 'Public Passport checks (/verify/:code) expose only anonymized display names and verified skill badges when publicConsent is enabled. Direct phone and email remain masked until an employer holds an active verified plan and candidate consent.'
      },
      {
        h: '3. AI Processing Safeguards',
        p: 'Before transmitting notes to Google Gemini, ProofPort strips email addresses and phone numbers server-side.'
      }
    ]}
  />
);

export const TermsPage: React.FC = () => (
  <LegalWrapper
    title="Terms &amp; Conditions"
    updated="2026-01-01"
    sections={[
      {
        h: '1. Evidence Authenticity',
        p: 'Candidates and assessors warrant that uploaded work proof and rubric evaluations are genuine. Falsified credentials result in immediate account suspension and audit logging.'
      },
      {
        h: '2. Deterministic Pricing & Invoicing',
        p: 'Assessment, subscription, and hiring success fees are calculated deterministically in the platform operating currency and issued as Drive PDF invoices. Payments are settled externally and confirmed by an Administrator.'
      }
    ]}
  />
);

export const CookiesPage: React.FC = () => (
  <LegalWrapper
    title="Cookie &amp; Browser Storage Notice"
    updated="2026-01-01"
    sections={[
      {
        h: 'Zero Token Browser Storage',
        p: 'ProofPort stores authenticated session tokens strictly in application memory—never in cookies, localStorage, or sessionStorage. Only your non-sensitive Light/Dark UI theme preference is saved locally.'
      }
    ]}
  />
);
