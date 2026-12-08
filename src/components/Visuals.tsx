import React from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud
} from 'lucide-react';

export const ProofPortLogo: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <rect width="36" height="36" rx="9" className="fill-cobalt-600 dark:fill-sky-500" />
    <path
      d="M18 6l9 4v7.5c0 5.6-3.8 10.6-9 12.5-5.2-1.9-9-6.9-9-12.5V10l9-4z"
      fill="none"
      stroke="currentColor"
      className="text-white dark:text-slate-950"
      strokeWidth="2.2"
    />
    <path
      d="M13.8 18.2l3 3 5.7-5.9"
      fill="none"
      stroke="currentColor"
      className="text-emerald-400 dark:text-slate-950"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Deterministic SVG verification matrix generated from a Passport Verification Code.
 */
export const PassportQrSvg: React.FC<{ code: string; size?: number }> = ({ code, size = 88 }) => {
  const gridSize = 11;
  const cells: boolean[] = [];
  let seed = 2166136261;
  for (let i = 0; i < code.length; i++) {
    seed ^= code.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      // Finder corners
      const topLeft = r < 3 && c < 3;
      const topRight = r < 3 && c >= gridSize - 3;
      const bottomLeft = r >= gridSize - 3 && c < 3;
      if (topLeft || topRight || bottomLeft) {
        const isBorder =
          (r === 0 || r === 2 || r === gridSize - 1 || r === gridSize - 3) ||
          (c === 0 || c === 2 || c === gridSize - 1 || c === gridSize - 3);
        const isCenter = (r === 1 && c === 1) || (r === 1 && c === gridSize - 2) || (r === gridSize - 2 && c === 1);
        cells.push(isBorder || isCenter);
      } else {
        seed ^= r * 31 + c * 17;
        seed = Math.imul(seed, 16777619);
        cells.push((Math.abs(seed) % 10) > 4);
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${gridSize} ${gridSize}`}
      className="rounded-lg border border-slate-200 bg-white p-1.5 dark:border-slate-700"
      role="img"
      aria-label={`Verification seal for ${code}`}
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const x = idx % gridSize;
        const y = Math.floor(idx / gridSize);
        return <rect key={idx} x={x} y={y} width={0.92} height={0.92} rx={0.15} fill="#0f172a" />;
      })}
    </svg>
  );
};

/**
 * Hero product preview mockup (clearly labeled as illustrative passport structure).
 */
export const HeroPassportMockup: React.FC = () => (
  <div className="relative mx-auto w-full max-w-lg">
    {/* Subtle ambient glow */}
    <div
      className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-cobalt-600/15 via-verified-500/10 to-sky-400/15 blur-2xl"
      aria-hidden="true"
    />
    <div className="relative rounded-2xl border border-slate-200/90 bg-white p-5 shadow-elevated dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-cobalt-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cobalt-700 dark:bg-sky-950 dark:text-sky-300">
            Illustrative Passport Preview
          </span>
          <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            6G Pipe Welder &amp; VT Inspector
          </h3>
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">ID: PP-SAMPLE-9482 • Validated Evidence</p>
        </div>
        <PassportQrSvg code="PP-SAMPLE-9482" size={64} />
      </div>

      {/* Rubric breakdown */}
      <div className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">Practical Weld Coupon (50%)</span>
          <span className="font-mono font-bold text-verified-600 dark:text-teal-400">Rubric Verified</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full w-[92%] rounded-full bg-verified-600 dark:bg-teal-400" />
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">Safety &amp; PPE Gate (30%, min 70%)</span>
          <span className="font-mono font-bold text-cobalt-600 dark:text-sky-400">Gate Passed</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full w-[96%] rounded-full bg-cobalt-600 dark:bg-sky-400" />
        </div>
      </div>

      {/* Verified badge chips */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900 dark:bg-emerald-950/40">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>WLD-6G-SMAW • L2</span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">Active • Expiry tracked</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
            <FileCheck2 className="h-4 w-4 text-cobalt-600 dark:text-sky-400" />
            <span>Evidence Vault</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Drive-isolated PDF &amp; coupon proof</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs text-white dark:bg-slate-950">
        <span className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          Contact unsealed only on consent
        </span>
        <span className="font-mono text-[11px] text-emerald-400">QR VERIFIABLE</span>
      </div>
    </div>
  </div>
);

/**
 * Before vs After comparison visual (Keyword CV vs ProofPort Passport).
 */
export const BeforeAfterComparisonVisual: React.FC = () => (
  <div className="grid gap-6 md:grid-cols-2">
    <div className="rounded-2xl border border-red-200/80 bg-red-50/40 p-6 dark:border-red-900/50 dark:bg-red-950/20">
      <div className="flex items-center gap-2 text-sm font-bold text-red-700 dark:text-red-400">
        <AlertCircle className="h-5 w-5" />
        <span>Before: Unverified Keyword CVs</span>
      </div>
      <div className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <div className="rounded-xl border border-red-200/70 bg-white/80 p-3 dark:border-red-900/40 dark:bg-slate-900/60">
          <p className="font-medium">"10 years 6G welding &amp; QC inspection"</p>
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">Zero test coupon photos, zero rubric scores</p>
        </div>
        <div className="rounded-xl border border-red-200/70 bg-white/80 p-3 dark:border-red-900/40 dark:bg-slate-900/60">
          <p className="font-medium">Manual phone reference chasing</p>
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">Delays mobilization &amp; misses expired certificates</p>
        </div>
        <div className="rounded-xl border border-red-200/70 bg-white/80 p-3 dark:border-red-900/40 dark:bg-slate-900/60">
          <p className="font-medium">Skills lost between contracts</p>
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">Workers re-tested from scratch at every site</p>
        </div>
      </div>
    </div>

    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/20">
      <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-5 w-5" />
        <span>After: ProofPort Work Passport</span>
      </div>
      <div className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <div className="rounded-xl border border-emerald-200 bg-white p-3 dark:border-emerald-900/50 dark:bg-slate-900/80">
          <p className="font-medium">Scored Practical + Safety Rubric</p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">50% Practical, 30% Safety gate, 20% Documentation</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-3 dark:border-emerald-900/50 dark:bg-slate-900/80">
          <p className="font-medium">Automated Expiry &amp; QR Verification</p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">Daily sweep flags 30d/7d renewals &amp; blocks expired certs</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-3 dark:border-emerald-900/50 dark:bg-slate-900/80">
          <p className="font-medium">Portable Cross-Border Identity</p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">Verified employer feedback stays linked to the worker</p>
        </div>
      </div>
    </div>
  </div>
);

/**
 * Connected 3-step verification workflow diagram.
 */
export const VerificationWorkflowVisual: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Capture Evidence & Skill Claims',
      desc: 'Upload weld coupons, NDT certificates, or test logs into isolated Google Drive storage.',
      icon: UploadCloud
    },
    {
      num: '02',
      title: 'Practical Assessment & Audit',
      desc: 'Accredited assessors schedule via Calendar & score Practical, Safety, and Docs rubrics.',
      icon: ClipboardCheck
    },
    {
      num: '03',
      title: 'Capability Search & Verified Hire',
      desc: 'Employers filter on active verified badges, shortlist, confirm hires & leave verified ratings.',
      icon: ShieldCheck
    }
  ];

  return (
    <div className="relative grid gap-6 md:grid-cols-3">
      {steps.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.num} className="surface-card relative rounded-2xl p-6 shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt-600 dark:bg-sky-950 dark:text-sky-400">
                <Icon className="h-6 w-6" />
              </div>
              <span className="font-mono text-xs font-bold text-slate-400">STEP {s.num}</span>
            </div>
            <h4 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">{s.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.desc}</p>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Distinct bespoke visual mockup for each alternating feature section.
 */
export const FeatureIllustration: React.FC<{ kind: 'evidence' | 'rubric' | 'expiry' | 'search' }> = ({ kind }) => {
  if (kind === 'evidence') {
    return (
      <div className="surface-card rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Evidence Vault (Private Drive)</span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            MIME + Size Guarded
          </span>
        </div>
        <div className="mt-4 space-y-2.5">
          {[
            { name: '6G_Root_Coupon_Inspection.jpg', type: 'WORK_PHOTO', status: 'VERIFIED' },
            { name: 'ASME_IX_Qualification_Record.pdf', type: 'CERTIFICATION', status: 'VERIFIED' },
            { name: 'Large_Site_Video_Packet (Form)', type: 'QA_REPORT', status: 'PENDING' }
          ].map((item) => (
            <div key={item.name} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/70">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-medium text-slate-800 dark:text-slate-100">{item.name}</p>
                <p className="text-[11px] text-slate-500">{item.type}</p>
              </div>
              <span
                className={`ml-2 shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  item.status === 'VERIFIED'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'rubric') {
    return (
      <div className="surface-card rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Assessor Rubric Engine</span>
          <span className="font-mono text-xs font-bold text-cobalt-600 dark:text-sky-400">L3 Admin Audited</span>
        </div>
        <div className="mt-4 space-y-3">
          <div className="flex justify-between text-xs font-semibold">
            <span>Practical Execution (50%)</span>
            <span className="font-mono">Weighted Score</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-cobalt-50 p-3 dark:bg-sky-950/60">
              <p className="font-mono text-xs text-slate-500">L1</p>
              <p className="mt-1 text-xs font-bold text-cobalt-700 dark:text-sky-300">Foundation</p>
            </div>
            <div className="rounded-xl bg-verified-50 p-3 dark:bg-teal-950/60">
              <p className="font-mono text-xs text-slate-500">L2</p>
              <p className="mt-1 text-xs font-bold text-verified-700 dark:text-teal-300">Practical Trade</p>
            </div>
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/50">
              <p className="font-mono text-xs text-slate-500">L3</p>
              <p className="mt-1 text-xs font-bold text-amber-800 dark:text-amber-300">Master + Admin Gate</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'expiry') {
    return (
      <div className="surface-card rounded-2xl p-5 shadow-card">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <BellRing className="h-4 w-4 text-amber-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Daily Automated Compliance Sweep</span>
        </div>
        <div className="mt-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 dark:border-amber-900 dark:bg-amber-950/40">
            <span className="font-medium text-amber-900 dark:text-amber-200">30-Day Renewal Notice</span>
            <span className="font-mono text-[11px] text-amber-700 dark:text-amber-400">Gmail + In-App</span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2.5 dark:border-red-900 dark:bg-red-950/40">
            <span className="font-medium text-red-900 dark:text-red-200">Past-Due Cert Auto-Lock</span>
            <span className="font-mono text-[11px] text-red-700 dark:text-red-400">Marked EXPIRED</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="surface-card rounded-2xl p-5 shadow-card">
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
        <Sparkles className="h-4 w-4 text-cobalt-600 dark:text-sky-400" />
        <span className="text-xs text-slate-600 dark:text-slate-300">
          "6G Pipe Welder with active NDT visual cert available immediately"
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {['Trade: WELDER', 'Min Level: 2', 'Expired: Excluded', 'Availability: IMMEDIATE'].map((chip) => (
          <span
            key={chip}
            className="rounded-lg bg-cobalt-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-cobalt-700 dark:bg-sky-950 dark:text-sky-300"
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  );
};

/**
 * Enterprise Capability Search & Verification Queue preview mockup.
 */
export const DashboardShowcaseVisual: React.FC = () => (
  <div className="surface-card overflow-hidden rounded-2xl shadow-elevated">
    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
      </div>
      <span className="font-mono text-[11px] text-slate-500">Employer Hub • Capability Search Interface Preview</span>
      <Search className="h-4 w-4 text-slate-400" />
    </div>
    <div className="grid gap-4 p-5 md:grid-cols-3">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">1. Filter by Proof</p>
        <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
          <li>• Trade Family &amp; Skill Code</li>
          <li>• Verified Level (L1 / L2 / L3)</li>
          <li>• Minimum Rubric Score (%)</li>
          <li>• Excludes Expired Badges</li>
        </ul>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">2. Inspect &amp; Shortlist</p>
        <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
          <li>• View Verified Evidence PDFs</li>
          <li>• Contact Masked Until Consent</li>
          <li>• Auto Calendar Interview Invites</li>
          <li>• Weekly Saved-Search Digests</li>
        </ul>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">3. Hire &amp; Rate</p>
        <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
          <li>• Admin-Approved Placement Gate</li>
          <li>• Deterministic Drive PDF Invoice</li>
          <li>• Post-Hire Quality/Safety Rating</li>
          <li>• Feeds Worker's Portable Trust</li>
        </ul>
      </div>
    </div>
  </div>
);
