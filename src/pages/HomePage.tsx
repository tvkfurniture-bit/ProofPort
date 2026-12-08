import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  GraduationCap,
  Search,
  ShieldCheck,
  Users,
  Wrench
} from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { Button, Card, StatusBadge } from '../components/UI';
import {
  BeforeAfterComparisonVisual,
  DashboardShowcaseVisual,
  FeatureIllustration,
  HeroPassportMockup,
  VerificationWorkflowVisual
} from '../components/Visuals';
import { SERVICE_OFFERINGS, TRADE_META } from '../config/constants';
import { api } from '../services/api';
import type { PublicPricingAndStats, TradeFamily } from '../types';

const HOME_FAQS = [
  {
    q: 'How is a ProofPort Work Passport different from a CV or LinkedIn profile?',
    a: 'Anyone can type skills onto a CV. ProofPort ties each claimed competency to timestamped work evidence stored in isolated Google Drive folders, practical rubric scores from accredited assessors, and verified post-hire employer feedback.'
  },
  {
    q: 'Which technical roles are supported during the initial pilot?',
    a: 'We are launching our 100-candidate / 5-employer validation cohort focused on Welders (SMAW/GTAW) and QC Inspectors (VT/NDT), with Maintenance Technicians and Software Testers pre-configured in our skill taxonomy.'
  },
  {
    q: 'How do you prevent expired certificates from slipping through?',
    a: 'Every verified badge carries an explicit expiry date. Automated daily sweeps send 30-day and 7-day renewal alerts and automatically lock expired credentials to EXPIRED so employers never mobilize non-compliant workers.'
  },
  {
    q: 'Is candidate personal contact information publicly exposed?',
    a: 'No. Public /verify/:code checks show only verified badges, rubric status, and anonymized display names. Candidate phone and email remain masked until an employer holds an active verified subscription and candidate consent.'
  }
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [verifyCode, setVerifyCode] = useState('');
  const [overviewTab, setOverviewTab] = useState<'candidate' | 'employer'>('candidate');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [liveStats, setLiveStats] = useState<PublicPricingAndStats['pilotStats'] | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getPricingAndStats()
      .then((res) => {
        if (active && res.pilotStats) setLiveStats(res.pilotStats);
      })
      .catch(() => {
        // Honest fallback: display open pilot targets without inventing live numbers
      });
    return () => {
      active = false;
    };
  }, []);

  const handleQuickVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = verifyCode.trim().toUpperCase();
    if (cleaned) navigate(`/verify/${encodeURIComponent(cleaned)}`);
    else navigate('/verify');
  };

  const tradeCards: Array<{ key: TradeFamily; slug: string }> = [
    { key: 'WELDER', slug: 'welder-practical-passport' },
    { key: 'QC_INSPECTOR', slug: 'qc-inspector-ndt-passport' },
    { key: 'MAINT_TECH', slug: 'maintenance-tech-passport' },
    { key: 'QA_TESTER', slug: 'software-qa-passport' }
  ];

  return (
    <PublicLayout>
      {/* 2. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-cobalt-100 bg-cobalt-50 px-3.5 py-1 text-xs font-bold text-cobalt-700 dark:border-sky-900 dark:bg-sky-950/70 dark:text-sky-300">
              <ShieldCheck className="h-4 w-4 text-verified-600 dark:text-teal-400" />
              Pilot Cohort Open: Welders &amp; QC Inspectors (100 Candidates • 5 Employers)
            </span>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl sm:leading-[1.1]">
              Hire Proven Capability. Never Guess from a Keyword CV.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              ProofPort gives technical workers a portable, evidence-backed Work Passport validated by practical
              assessments, scored safety rubrics, and verified employer feedback—so agencies and contractors deploy
              site-ready talent fast.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/register?role=CANDIDATE">
                <Button size="lg" icon={<Award className="h-5 w-5" />}>
                  Build Your Verified Passport
                </Button>
              </Link>
              <Link to="/register?role=EMPLOYER&plan=PILOT">
                <Button size="lg" variant="secondary" icon={<Building2 className="h-5 w-5" />}>
                  Join 5-Employer Pilot
                </Button>
              </Link>
            </div>

            {/* Instant Public QR / Passport Verification Search */}
            <form onSubmit={handleQuickVerify} className="mt-8 flex max-w-md flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="Verify Passport ID (e.g. PP-XXXX-XXXX)"
                  aria-label="Enter Passport Verification Code"
                  className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <Button type="submit" variant="verified" size="md">
                Verify Code
              </Button>
            </form>
          </div>

          <div className="lg:col-span-6">
            <HeroPassportMockup />
          </div>
        </div>
      </section>

      {/* 3. Trust Indicators & Honest Live Pilot Progress */}
      <section className="border-b border-slate-200 bg-slate-50 py-8 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="surface-card rounded-xl px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Candidate Pilot Cohort</p>
            <p className="mt-1 font-display text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {liveStats ? `${liveStats.candidatesOnboarded} / ${liveStats.candidatePilotTarget}` : '0 / 100 Target'}
            </p>
            <p className="text-xs text-slate-500">Live verified sheet count</p>
          </div>
          <div className="surface-card rounded-xl px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Employer Pilot Slots</p>
            <p className="mt-1 font-display text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {liveStats ? `${liveStats.activeVerifiedEmployers} / ${liveStats.employerPilotTarget}` : '0 / 5 Target'}
            </p>
            <p className="text-xs text-slate-500">Verified active hiring partners</p>
          </div>
          <div className="surface-card rounded-xl px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Safety Gate Standard</p>
            <p className="mt-1 font-display text-xl font-extrabold text-verified-600 dark:text-teal-400">70% Minimum</p>
            <p className="text-xs text-slate-500">Mandatory safety rubric threshold</p>
          </div>
          <div className="surface-card rounded-xl px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Level-3 Governance</p>
            <p className="mt-1 font-display text-xl font-extrabold text-cobalt-600 dark:text-sky-400">Dual Audited</p>
            <p className="text-xs text-slate-500">Assessor + Admin sign-off</p>
          </div>
        </div>
      </section>

      {/* 4. Problem Identification & Solution Presentation */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Why Keyword CVs Break Technical Hiring
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Staffing agencies and contractors lose weeks chasing expired paper certificates and re-testing tradespeople.
            ProofPort converts scattered proof into one auditable network.
          </p>
        </div>
        <div className="mt-10">
          <BeforeAfterComparisonVisual />
        </div>
      </section>

      {/* 5. Product Overview Switcher */}
      <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                Built for Both Sides of Capability Trust
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                Switch views to explore how candidates assemble proof and how employers filter verified workers.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOverviewTab('candidate')}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  overviewTab === 'candidate'
                    ? 'bg-white text-cobalt-700 shadow-sm dark:bg-slate-800 dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Candidate Passport
              </button>
              <button
                type="button"
                onClick={() => setOverviewTab('employer')}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  overviewTab === 'employer'
                    ? 'bg-white text-cobalt-700 shadow-sm dark:bg-slate-800 dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Employer Search
              </button>
            </div>
          </div>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-2">
            {overviewTab === 'candidate' ? (
              <>
                <Card title="Portable Digital Skill Identity" subtitle="Owned by the worker across borders and contracts">
                  <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified-600" />
                      <span>Claim competencies from standardized trade rubrics and attach coupon/cert proof.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified-600" />
                      <span>Use the AI Work-Log Drafter to structure past project notes before assessment.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified-600" />
                      <span>Share your QR verification link via WhatsApp or LinkedIn with zero contact leaks.</span>
                    </li>
                  </ul>
                  <div className="mt-6">
                    <Link to="/register?role=CANDIDATE">
                      <Button>Create Free Candidate Passport</Button>
                    </Link>
                  </div>
                </Card>
                <HeroPassportMockup />
              </>
            ) : (
              <>
                <Card title="Capability-First Talent Discovery" subtitle="Search demonstrated scores instead of unverified buzzwords">
                  <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600 dark:text-sky-400" />
                      <span>Filter by verified Level (1–3), minimum rubric score, and active non-expired certs.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600 dark:text-sky-400" />
                      <span>Translate plain-English mobilization needs into capability filters with AI search.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600 dark:text-sky-400" />
                      <span>Schedule site/video interviews with Calendar invites and receive weekly match digests.</span>
                    </li>
                  </ul>
                  <div className="mt-6">
                    <Link to="/register?role=EMPLOYER&plan=PILOT">
                      <Button variant="verified">Join Employer Pilot</Button>
                    </Link>
                  </div>
                </Card>
                <DashboardShowcaseVisual />
              </>
            )}
          </div>
        </div>
      </section>

      {/* 6. Key Features (4 Alternating Image-Text Sections) */}
      <section className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Automated Verification Infrastructure
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Every workflow minimizes manual administrative overhead while preserving strict human audit checkpoints.
          </p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <StatusBadge status="ACTIVE" className="mb-3" />
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              Private Evidence Vault &amp; Large-Packet Intake
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Candidates upload weld test coupons, calibration sheets, and PDF certificates directly into isolated Google
              Drive folders (MIME-checked up to 5 MB) or link oversized video dossiers via Google Forms.
            </p>
          </div>
          <FeatureIllustration kind="evidence" />
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <FeatureIllustration kind="rubric" />
          </div>
          <div className="order-1 lg:order-2">
            <StatusBadge status="VERIFIED" className="mb-3" />
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              Deterministic Rubrics &amp; Level-3 Admin Dual-Check
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Accredited assessors score Practical Execution (50%), Safety Compliance (30%, mandatory 70% floor), and
              Documentation (20%). Master Level-3 badges automatically require secondary Administrator sign-off.
            </p>
          </div>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <StatusBadge status="SCHEDULED" className="mb-3" />
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              Zero-Effort Certification Expiry Governance
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Daily scheduled sweeps alert candidates 30 and 7 days prior to badge expiration and automatically flag
              lapsed credentials so compliance teams never get caught off guard.
            </p>
          </div>
          <FeatureIllustration kind="expiry" />
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <FeatureIllustration kind="search" />
          </div>
          <div className="order-1 lg:order-2">
            <StatusBadge status="PILOT" className="mb-3" />
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              Natural-Language Capability Matching
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Describe your project crew need in plain English and let our Gemini-powered query translator map your
              prompt to verified skill badges, proficiency levels, and immediate availability.
            </p>
          </div>
        </div>
      </section>

      {/* 7. How It Works Visual Workflow */}
      <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              How Verification Works End-to-End
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Three transparent steps from raw trade proof to verified cross-border hire.
            </p>
          </div>
          <div className="mt-10">
            <VerificationWorkflowVisual />
          </div>
          <div className="mt-8 text-center">
            <Link to="/how-it-works">
              <Button variant="secondary" icon={<ArrowRight className="h-4 w-4" />}>
                Explore Detailed Role Journeys
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Benefits & Measurable Outcomes */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          Designed for Every Network Participant
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Users,
              title: 'Staffing Agencies',
              desc: 'Shortlist pre-assessed tradespeople in minutes and deliver client-ready verification dossiers.'
            },
            {
              icon: Building2,
              title: 'Industrial Contractors',
              desc: 'Verify active safety & NDT credentials before site mobilization and eliminate repeat trade tests.'
            },
            {
              icon: Wrench,
              title: 'Technical Workers',
              desc: 'Keep verified proof, rubric scores, and employer ratings in one portable passport you own.'
            },
            {
              icon: GraduationCap,
              title: 'Training Providers',
              desc: 'Conduct scored practical assessments and track cohort placement outcomes via referral codes.'
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt-600 dark:bg-sky-950 dark:text-sky-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 9. Dashboard Showcase */}
      <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Enterprise Command Workbenches
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Dedicated role workspaces for Candidates, Employers, Assessors, and Administrators—all backed by a single
              auditable ledger.
            </p>
          </div>
          <div className="mt-10">
            <DashboardShowcaseVisual />
          </div>
        </div>
      </section>

      {/* 10. Use Cases & Trade Role Families */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Role Families &amp; Pilot Standards
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Launching with Welders and QC Inspectors, extensible across maintenance and QA roles.
            </p>
          </div>
          <Link to="/services" className="text-sm font-semibold text-cobalt-600 hover:underline dark:text-sky-400">
            Browse all offerings →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {tradeCards.map(({ key, slug }) => {
            const meta = TRADE_META[key];
            return (
              <Card key={key} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-cobalt-600 dark:text-sky-400">{meta.short}</span>
                    {meta.pilotFocus && <StatusBadge status="PILOT" />}
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">{meta.label}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{meta.summary}</p>
                </div>
                <Link
                  to={`/services/${slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-cobalt-600 hover:underline dark:text-sky-400"
                >
                  <span>View rubric &amp; fees</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 11. Pricing & Subscription Plans */}
      <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Deterministic, Transparent Pricing
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Predictable employer subscriptions, tiered practical assessment fees, and capped placement fees.
            </p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {SERVICE_OFFERINGS.filter((o) => o.category === 'EMPLOYER_PLAN').map((plan) => (
              <Card key={plan.slug} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-cobalt-600 dark:text-sky-400">
                      {plan.badge}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {plan.title}
                  </h3>
                  <p className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                    {plan.priceLabel}{' '}
                    <span className="text-sm font-normal text-slate-500">/ {plan.billingUnit}</span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    {plan.scopeSpecs.map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified-600" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 flex gap-2">
                  <Link to={`/services/${plan.slug}`} className="flex-1">
                    <Button variant="secondary" className="w-full">
                      Details
                    </Button>
                  </Link>
                  <Link to={plan.ctaPath} className="flex-1">
                    <Button className="w-full">Select</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/pricing" className="text-sm font-semibold text-cobalt-600 hover:underline dark:text-sky-400">
              Open interactive Assessment &amp; Hiring Fee Calculator →
            </Link>
          </div>
        </div>
      </section>

      {/* 12. Testimonials & Pilot Case Studies (Strictly Honest Placeholders — Zero Fake Quotes) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            Transparent Pilot Policy
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Verified Employer &amp; Candidate Case Studies
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            We never publish fabricated testimonials. Verified quotes and placement outcomes appear here only after real
            pilot engagements are confirmed.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              slot: 'Pilot Slot 01 — Staffing Agency',
              desc: 'Reserved for verified screening-time and placement feedback from our first staffing partner.'
            },
            {
              slot: 'Pilot Slot 02 — Industrial Contractor',
              desc: 'Reserved for mobilization compliance and weld/QC onboarding results from our first EPC contractor.'
            },
            {
              slot: 'Pilot Slot 03 — Training Cohort',
              desc: 'Reserved for graduate assessment pass-rate and hiring feedback from our first training provider.'
            }
          ].map((item) => (
            <div
              key={item.slot}
              className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6 dark:border-slate-700 dark:bg-slate-900/40"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <FileCheck2 className="h-4 w-4" />
                <span>Placeholder • Pending Real Data</span>
              </div>
              <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">{item.slot}</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 13. Frequently Asked Questions */}
      <section className="border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="surface-card overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-sm font-bold text-slate-900 dark:text-white sm:text-base"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-6 text-center">
            <Link to="/faq" className="text-sm font-semibold text-cobalt-600 hover:underline dark:text-sky-400">
              Read all FAQs →
            </Link>
          </div>
        </div>
      </section>

      {/* 14. Strong Final Conversion CTA */}
      <section className="bg-cobalt-600 py-14 text-white dark:bg-slate-900">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:text-left lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
              Ready to Replace Guesswork with Verified Proof?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-sky-100 sm:text-base">
              Join the initial 100-candidate &amp; 5-employer validation network today—or look up any existing Passport ID.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/register?role=CANDIDATE">
              <Button variant="verified" size="lg">
                Create Passport
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="secondary" size="lg">
                Request Employer Pilot
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
