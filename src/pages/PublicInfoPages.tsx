import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, CheckCircle2, Globe, Mail, Search, Send, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { Button, Card, FormInput, FormSelect, FormTextarea, StatusBadge } from '../components/UI';
import { BeforeAfterComparisonVisual, VerificationWorkflowVisual } from '../components/Visuals';
import {
  APP_META,
  calculateHiringFeeMultiCurrency,
  convertFromUsd,
  DEFAULT_CURRENCY,
  formatCurrencyAmount,
  HIRING_FEE_CONSTANTS,
  SERVICE_OFFERINGS,
  SUPPORTED_CURRENCIES,
  type SupportedCurrencyCode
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

// --- 2. Pricing & Deterministic Multi-Currency Calculator ---
export const PricingPage: React.FC = () => {
  const [selectedCurrency, setSelectedCurrency] = useState<SupportedCurrencyCode>(DEFAULT_CURRENCY);
  const [planCode, setPlanCode] = useState<'PILOT' | 'GROWTH' | 'ENTERPRISE'>('GROWTH');
  const [hiresCount, setHiresCount] = useState(2);
  const [monthlyRateInCurr, setMonthlyRateInCurr] = useState(4000);
  const [assessmentsSponsored, setAssessmentsSponsored] = useState(3);
  const [assessmentTierFeeUsd, setAssessmentTierFeeUsd] = useState(75);
  const [taxPercent, setTaxPercent] = useState(0);

  const currDef = SUPPORTED_CURRENCIES[selectedCurrency] || SUPPORTED_CURRENCIES.USD;

  const calc = useMemo(() => {
    const planPriceUsd = planCode === 'PILOT' ? 0 : planCode === 'GROWTH' ? 199 : 499;
    const planPriceInCurr = convertFromUsd(planPriceUsd, selectedCurrency);

    const hireResult = calculateHiringFeeMultiCurrency(monthlyRateInCurr, selectedCurrency);
    const totalHireFeesInCurr =
      Math.round((hireResult.feeInCurrency * Math.max(0, hiresCount) + Number.EPSILON) * 100) / 100;

    const perAssessmentInCurr = convertFromUsd(assessmentTierFeeUsd, selectedCurrency);
    const totalAssessmentFeesInCurr =
      Math.round((Math.max(0, assessmentsSponsored) * perAssessmentInCurr + Number.EPSILON) * 100) / 100;

    const subtotalInCurr =
      Math.round((planPriceInCurr + totalHireFeesInCurr + totalAssessmentFeesInCurr + Number.EPSILON) * 100) / 100;

    const taxAmountInCurr =
      Math.round((subtotalInCurr * (Math.max(0, Math.min(50, taxPercent)) / 100) + Number.EPSILON) * 100) / 100;

    const grandTotalInCurr = Math.round((subtotalInCurr + taxAmountInCurr + Number.EPSILON) * 100) / 100;

    return {
      planPriceInCurr,
      perHireFeeInCurr: hireResult.feeInCurrency,
      totalHireFeesInCurr,
      perAssessmentInCurr,
      totalAssessmentFeesInCurr,
      subtotalInCurr,
      taxAmountInCurr,
      grandTotalInCurr
    };
  }, [selectedCurrency, planCode, hiresCount, monthlyRateInCurr, assessmentsSponsored, assessmentTierFeeUsd, taxPercent]);

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cobalt-100 bg-cobalt-50 px-3.5 py-1 text-xs font-semibold text-cobalt-700 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-300">
            <Globe className="h-3.5 w-3.5" />
            <span>Supported Major Currencies: USD, EUR, GBP, CAD, AUD, SGD, AED</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Transparent Global Pricing &amp; Fees
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Zero hidden FX fees. View and calculate employer plans, assessment tiers, and hiring success fees in your
            preferred operating currency.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Currency Selector Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="font-display text-sm font-bold text-slate-900 dark:text-white">Active Operating Currency</p>
            <p className="text-xs text-slate-500">Switch currency to re-denominate fee cards and the live calculator</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(SUPPORTED_CURRENCIES) as SupportedCurrencyCode[]).map((code) => {
              const item = SUPPORTED_CURRENCIES[code];
              const isSelected = selectedCurrency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSelectedCurrency(code)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    isSelected
                      ? 'bg-cobalt-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {item.symbol} {item.code}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing Cards with Converted Figures */}
        <div className="grid gap-6 lg:grid-cols-3">
          {SERVICE_OFFERINGS.filter((o) => o.category === 'EMPLOYER_PLAN').map((plan) => {
            const rawUsdPrice = plan.slug === 'employer-pilot-partner' ? 0 : plan.slug === 'agency-pro-subscription' ? 199 : 499;
            const convertedPrice = convertFromUsd(rawUsdPrice, selectedCurrency);
            const priceDisplay =
              rawUsdPrice === 0
                ? 'Free / 0'
                : `${currDef.symbol}${convertedPrice.toFixed(2)} ${currDef.code}`;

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
                    {priceDisplay}{' '}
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

        {/* Interactive Multi-Currency Fee Calculator */}
        <Card
          title={`Deterministic Fee & Cost Calculator (${currDef.name})`}
          subtitle={`Calculations are deterministic and match ProofPort BillingService.gs rules in ${currDef.code}`}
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
                <option value="GROWTH">
                  Agency Pro ({formatCurrencyAmount(199, selectedCurrency)} / 30 days)
                </option>
                <option value="ENTERPRISE">
                  Contractor Enterprise ({formatCurrencyAmount(499, selectedCurrency)} / 30 days)
                </option>
              </FormSelect>
              <FormInput
                label="Confirmed Hires"
                type="number"
                min={0}
                value={hiresCount}
                onChange={(e) => setHiresCount(Number(e.target.value))}
              />
              <FormInput
                label={`Agreed Monthly Rate (${currDef.code})`}
                type="number"
                min={0}
                value={monthlyRateInCurr}
                helper={`8% fee clamped to USD $${HIRING_FEE_CONSTANTS.minFeeUsd}–$${HIRING_FEE_CONSTANTS.maxFeeUsd} equivalent`}
                onChange={(e) => setMonthlyRateInCurr(Number(e.target.value))}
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
                value={assessmentTierFeeUsd}
                onChange={(e) => setAssessmentTierFeeUsd(Number(e.target.value))}
              >
                <option value={35}>Level 1 Foundation ({formatCurrencyAmount(35, selectedCurrency)})</option>
                <option value={75}>Level 2 Practical Trade ({formatCurrencyAmount(75, selectedCurrency)})</option>
                <option value={120}>Level 3 Master / NDT ({formatCurrencyAmount(120, selectedCurrency)})</option>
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
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                  Deterministic Total ({currDef.code})
                </h3>
                <span className="font-mono text-xs font-semibold text-cobalt-600 dark:text-sky-400">
                  Rate: 1 USD = {currDef.rateToUsd} {currDef.code}
                </span>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">Subscription Plan</dt>
                  <dd className="font-mono font-semibold">
                    {currDef.symbol}{calc.planPriceInCurr.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">
                    Placement Fee ({hiresCount} × {currDef.symbol}{calc.perHireFeeInCurr.toFixed(2)})
                  </dt>
                  <dd className="font-mono font-semibold">
                    {currDef.symbol}{calc.totalHireFeesInCurr.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">
                    Assessments ({assessmentsSponsored} × {currDef.symbol}{calc.perAssessmentInCurr.toFixed(2)})
                  </dt>
                  <dd className="font-mono font-semibold">
                    {currDef.symbol}{calc.totalAssessmentFeesInCurr.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-800">
                  <dt className="text-slate-600 dark:text-slate-300">Subtotal</dt>
                  <dd className="font-mono font-semibold">
                    {currDef.symbol}{calc.subtotalInCurr.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">Tax ({taxPercent}%)</dt>
                  <dd className="font-mono font-semibold">
                    {currDef.symbol}{calc.taxAmountInCurr.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between border-t-2 border-cobalt-600 pt-3 text-base font-extrabold text-cobalt-700 dark:border-sky-400 dark:text-sky-300">
                  <dt>Total Due ({currDef.code})</dt>
                  <dd className="font-mono">
                    {currDef.symbol}{calc.grandTotalInCurr.toFixed(2)} {currDef.code}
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
        <Card title="Human Governance &amp; Multi-Currency" subtitle="Zero fake badges or hidden FX fees">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Every skill badge requires structured evidence and human assessment. Invoices and hiring fees are calculated
            deterministically in major global currencies (USD, EUR, GBP, CAD, AUD, SGD, AED) with zero currency markup.
          </p>
        </Card>
      </div>
    </section>
  </PublicLayout>
);

// --- 4. FAQ Page ---
const ALL_FAQS = [
  {
    cat: 'Currencies & Billing',
    q: 'Which currencies does ProofPort support?',
    a: 'ProofPort supports 7 major global currencies: USD ($), EUR (€), GBP (£), CAD (C$), AUD (A$), SGD (S$), and AED. Calculations are deterministic with zero currency conversion fees.'
  },
  {
    cat: 'Candidates',
    q: 'How much does creating a Work Passport cost?',
    a: 'Registering and building your Passport profile and uploading initial work evidence is free. Fees apply only when booking scored Level 1–3 practical assessments (which can also be sponsored by training providers or employers).'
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
    q: 'How do hiring success fees work across different currencies?',
    a: 'When an employer confirms a hire, the agreed monthly rate in their local currency converts deterministically to baseline USD to clamp the 8% fee ($250 to $1,200 USD equivalent), and issues the invoice in their chosen operating currency.'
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
        h: '2. Deterministic Multi-Currency Fees',
        p: 'Assessment, subscription, and hiring success fees are calculated deterministically in supported currencies (USD, EUR, GBP, CAD, AUD, SGD, AED) and issued as Drive PDF invoices. Payments are settled externally and confirmed by an Administrator.'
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
