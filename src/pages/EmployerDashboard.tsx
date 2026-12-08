import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BellPlus,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  Search,
  Sparkles,
  Star,
  Trash2,
  UserCheck
} from 'lucide-react';
import { AppShellLayout } from '../components/Layout';
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  FormInput,
  FormSelect,
  FormTextarea,
  KpiCard,
  Modal,
  SkeletonBlock,
  StatusBadge
} from '../components/UI';
import { calculateHiringFeePreview, TRADE_META } from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type {
  CandidateSearchResult,
  EmployerFeedbackRecord,
  EmployerHubBundle,
  EngagementRecord,
  EvidenceRecord,
  PassportRecord,
  SubscriptionTier,
  VerifiedSkillRecord
} from '../types';

type TabKey = 'search' | 'pipeline' | 'saved' | 'billing';

export const EmployerDashboard: React.FC = () => {
  const { token } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<TabKey>('search');
  const [hub, setHub] = useState<EmployerHubBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Search filters
  const [nlQuery, setNlQuery] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [tradeFamily, setTradeFamily] = useState('ALL');
  const [skillId, setSkillId] = useState('');
  const [minLevel, setMinLevel] = useState(0);
  const [minRubricScore, setMinRubricScore] = useState(0);
  const [location, setLocation] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState('ANY');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CandidateSearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  // Save search modal
  const [saveSearchOpen, setSaveSearchOpen] = useState(false);
  const [saveLabel, setSaveLabel] = useState('');

  // Inspect passport modal
  const [inspected, setInspected] = useState<{
    passport: PassportRecord;
    displayName: string;
    contactUnsealed: boolean;
    contact: { email: string; phone: string };
    verifiedSkills: VerifiedSkillRecord[];
    verifiedEvidence: EvidenceRecord[];
    feedback: EmployerFeedbackRecord[];
  } | null>(null);

  // Evidence preview modal
  const [previewDoc, setPreviewDoc] = useState<{ title: string; mimeType: string; base64Data: string } | null>(null);

  // Interview / Engagement modal
  const [interviewTarget, setInterviewTarget] = useState<{ passportId: string; code: string } | null>(null);
  const [roleTitle, setRoleTitle] = useState('');
  const [interviewDate, setInterviewDate] = useState('');

  // Confirm Hire modal
  const [hireTarget, setHireTarget] = useState<EngagementRecord | null>(null);
  const [hireRole, setHireRole] = useState('');
  const [hireMonthlyRate, setHireMonthlyRate] = useState(3500);

  // Feedback modal
  const [feedbackTarget, setFeedbackTarget] = useState<EngagementRecord | null>(null);
  const [fbQuality, setFbQuality] = useState(5);
  const [fbSafety, setFbSafety] = useState(5);
  const [fbReliability, setFbReliability] = useState(5);
  const [fbComment, setFbComment] = useState('');

  // Payment ref modal
  const [payInvoiceId, setPayInvoiceId] = useState<string | null>(null);
  const [payRef, setPayRef] = useState('');

  const runSearch = useCallback(
    async (overrideFilters?: Record<string, unknown>) => {
      if (!token) return;
      setSearching(true);
      try {
        const res = await api.searchCandidates(
          token,
          overrideFilters || {
            tradeFamily,
            skillId,
            minLevel,
            minRubricScore,
            location,
            availabilityStatus,
            query
          }
        );
        setSearchResults(res.candidates || []);
      } catch (err) {
        showToast({ type: 'error', title: 'Search Error', message: err instanceof Error ? err.message : '' });
      } finally {
        setSearching(false);
      }
    },
    [token, tradeFamily, skillId, minLevel, minRubricScore, location, availabilityStatus, query, showToast]
  );

  const loadHub = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await api.getEmployerHub(token);
      setHub(data);
    } catch (err) {
      showToast({ type: 'error', title: 'Load Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    loadHub();
    runSearch({ tradeFamily: 'ALL', minLevel: 0, availabilityStatus: 'ANY' });
  }, [loadHub]);

  const handleAiTranslate = async () => {
    if (!token || nlQuery.trim().length < 4) return;
    setAiBusy(true);
    try {
      const res = await api.aiTranslateEmployerQuery(token, nlQuery);
      const f = res.filters;
      setTradeFamily(f.tradeFamily || 'ALL');
      setMinLevel(Number(f.minLevel || 0));
      setAvailabilityStatus(f.availabilityStatus || 'ANY');
      setLocation(f.location || '');
      setQuery(f.query || '');
      showToast({
        type: 'info',
        title: res.usedAi ? 'AI Filters Applied' : 'Smart Keyword Filters Applied'
      });
      await runSearch(f);
    } catch (err) {
      showToast({ type: 'error', title: 'Translation Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setAiBusy(false);
    }
  };

  const handleInspect = async (passportId: string) => {
    if (!token) return;
    setBusy(true);
    try {
      const res = await api.inspectPassport(token, passportId);
      setInspected(res);
    } catch (err) {
      showToast({ type: 'error', title: 'Inspection Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleViewEvidence = async (evidenceId: string, title: string) => {
    if (!token) return;
    try {
      const res = await api.getEvidenceFile(token, evidenceId);
      if (res.mode === 'EXTERNAL_URL' && res.externalFormRef) {
        window.open(res.externalFormRef, '_blank', 'noopener,noreferrer');
      } else if (res.base64Data) {
        setPreviewDoc({ title, mimeType: res.mimeType, base64Data: res.base64Data });
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Document Restricted', message: err instanceof Error ? err.message : '' });
    }
  };

  const handleShortlist = async (passportId: string) => {
    if (!token) return;
    try {
      await api.updateEngagement(token, { passportId, stage: 'SHORTLISTED' });
      showToast({ type: 'success', title: 'Candidate Shortlisted' });
      await loadHub();
    } catch (err) {
      showToast({ type: 'error', title: 'Shortlist Failed', message: err instanceof Error ? err.message : '' });
    }
  };

  const handleRequestInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !interviewTarget) return;
    setBusy(true);
    try {
      await api.updateEngagement(token, {
        passportId: interviewTarget.passportId,
        stage: 'INTERVIEW_REQUESTED',
        roleTitle,
        interviewDate: interviewDate ? new Date(interviewDate).toISOString() : undefined
      });
      setInterviewTarget(null);
      setRoleTitle('');
      setInterviewDate('');
      showToast({ type: 'success', title: 'Interview Request Sent' });
      await loadHub();
    } catch (err) {
      showToast({ type: 'error', title: 'Request Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmHire = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !hireTarget) return;
    const ok = await confirmAction({
      title: 'Confirm Hire & Trigger Success Fee?',
      message: `Confirm hiring ${hireTarget.verificationCode} for "${hireRole}"? Estimated deterministic fee: $${calculateHiringFeePreview(hireMonthlyRate).toFixed(2)} USD (subject to Admin approval).`,
      confirmLabel: 'Submit Hire for Admin Approval'
    });
    if (!ok) return;

    setBusy(true);
    try {
      await api.confirmHire(token, {
        engagementId: hireTarget.engagementId,
        roleTitle: hireRole,
        agreedMonthlyRate: hireMonthlyRate
      });
      setHireTarget(null);
      showToast({ type: 'success', title: 'Hire Submitted', message: 'Pending Admin confirmation & invoicing.' });
      await loadHub();
    } catch (err) {
      showToast({ type: 'error', title: 'Hire Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !feedbackTarget) return;
    setBusy(true);
    try {
      await api.submitEmployerFeedback(token, {
        engagementId: feedbackTarget.engagementId,
        qualityScore: fbQuality,
        safetyScore: fbSafety,
        reliabilityScore: fbReliability,
        comment: fbComment
      });
      setFeedbackTarget(null);
      setFbComment('');
      showToast({ type: 'success', title: 'Verified Feedback Published' });
      await loadHub();
    } catch (err) {
      showToast({ type: 'error', title: 'Feedback Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    try {
      await api.saveSearch(token, {
        label: saveLabel,
        tradeFamily,
        minLevel: Math.max(1, minLevel || 1),
        location,
        digestEnabled: true
      });
      setSaveSearchOpen(false);
      setSaveLabel('');
      showToast({ type: 'success', title: 'Search Alert Saved', message: 'Weekly match digests enabled.' });
      await loadHub();
    } catch (err) {
      showToast({ type: 'error', title: 'Save Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleRequestPlan = async (tier: SubscriptionTier) => {
    if (!token) return;
    setBusy(true);
    try {
      const res = await api.requestSubscription(token, tier);
      showToast({
        type: 'success',
        title: 'Subscription Invoice Issued',
        message: res.invoice ? `Invoice ${res.invoice.invoiceId} created.` : 'Plan updated.'
      });
      await loadHub();
      setTab('billing');
    } catch (err) {
      showToast({ type: 'error', title: 'Plan Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitPaymentRef = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !payInvoiceId) return;
    setBusy(true);
    try {
      await api.submitPaymentRef(token, payInvoiceId, payRef);
      setPayInvoiceId(null);
      setPayRef('');
      showToast({ type: 'success', title: 'Payment Reference Logged', message: 'Awaiting Admin approval.' });
      await loadHub();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    if (!token) return;
    try {
      const res = await api.getInvoicePdf(token, invoiceId);
      const a = document.createElement('a');
      a.href = res.base64Data;
      a.download = res.fileName;
      a.click();
    } catch (err) {
      showToast({ type: 'error', title: 'PDF Unavailable', message: err instanceof Error ? err.message : '' });
    }
  };

  if (loading || !hub) {
    return (
      <AppShellLayout title="Employer &amp; Agency Hub" subtitle="Loading company workspace...">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
          </div>
          <SkeletonBlock className="h-80" />
        </div>
      </AppShellLayout>
    );
  }

  const { company, engagements, savedSearches, invoices, taxonomy } = hub;
  const hiredCount = engagements.filter((e) => e.stage === 'HIRED').length;

  return (
    <AppShellLayout
      title={`${company.companyName} — Employer Hub`}
      subtitle={`${company.companyType.replace(/_/g, ' ')} • Plan: ${company.subscriptionTier} (${company.subscriptionStatus})`}
    >
      {/* Verification / Subscription Banner */}
      {(company.verificationStatus !== 'VERIFIED' || company.subscriptionStatus !== 'ACTIVE') && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <strong>Action Notice:</strong> Company verification is{' '}
          <span className="font-mono font-bold">{company.verificationStatus}</span> and subscription status is{' '}
          <span className="font-mono font-bold">{company.subscriptionStatus}</span>. Activate a Pilot or Agency plan in
          the <strong>Subscription &amp; Billing</strong> tab (and await Admin approval) to unseal candidate contacts,
          schedule interviews, and confirm hires.
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Company Status"
          value={company.verificationStatus}
          hint={company.country || 'Verified Registry'}
          icon={<Building2 className="h-5 w-5" />}
          tone={company.verificationStatus === 'VERIFIED' ? 'verified' : 'amber'}
        />
        <KpiCard
          label="Subscription"
          value={company.subscriptionTier}
          hint={`Status: ${company.subscriptionStatus}`}
          icon={<CreditCard className="h-5 w-5" />}
          tone={company.subscriptionStatus === 'ACTIVE' ? 'verified' : 'amber'}
        />
        <KpiCard
          label="Active Pipeline"
          value={engagements.length}
          hint="Shortlists & interviews"
          icon={<Briefcase className="h-5 w-5" />}
          tone="cobalt"
        />
        <KpiCard
          label="Confirmed Hires"
          value={hiredCount}
          hint={`${savedSearches.length} saved search alert(s)`}
          icon={<UserCheck className="h-5 w-5" />}
          tone="verified"
        />
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { key: 'search', label: 'Capability Search' },
          { key: 'pipeline', label: `Shortlists & Hires (${engagements.length})` },
          { key: 'saved', label: `Saved Alerts (${savedSearches.length})` },
          { key: 'billing', label: `Subscription & Invoices (${invoices.length})` }
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as TabKey)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              tab === t.key
                ? 'bg-cobalt-600 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Capability Search */}
      {tab === 'search' && (
        <div className="mt-6 space-y-6">
          <Card
            title="AI &amp; Capability-First Talent Search"
            subtitle="Searches strictly across active, non-expired verified badges"
            action={
              <Button size="sm" variant="secondary" onClick={() => setSaveSearchOpen(true)} icon={<BellPlus className="h-3.5 w-3.5" />}>
                Save Search Alert
              </Button>
            }
          >
            {/* AI NL Prompt */}
            <div className="mb-5 flex flex-col gap-2 rounded-xl border border-cobalt-100 bg-cobalt-50/50 p-3.5 dark:border-sky-900 dark:bg-sky-950/30 sm:flex-row">
              <div className="flex flex-1 items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-cobalt-600 dark:text-sky-400" />
                <input
                  type="text"
                  value={nlQuery}
                  onChange={(e) => setNlQuery(e.target.value)}
                  placeholder="Describe need: e.g. Need Level 2 6G pipe welder available immediately..."
                  aria-label="Natural language hiring query"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-white"
                />
              </div>
              <Button size="sm" loading={aiBusy} onClick={handleAiTranslate}>
                Translate &amp; Search
              </Button>
            </div>

            {/* Structured Filters */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <FormSelect label="Trade Family" value={tradeFamily} onChange={(e) => setTradeFamily(e.target.value)}>
                <option value="ALL">All Trades</option>
                {Object.entries(TRADE_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.short}
                  </option>
                ))}
              </FormSelect>
              <FormSelect label="Specific Skill" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
                <option value="">Any Verified Skill</option>
                {taxonomy.map((t) => (
                  <option key={t.skillId} value={t.skillId}>
                    {t.skillCode} — {t.title}
                  </option>
                ))}
              </FormSelect>
              <FormSelect label="Min Level" value={minLevel} onChange={(e) => setMinLevel(Number(e.target.value))}>
                <option value={0}>Any Level</option>
                <option value={1}>Level 1+</option>
                <option value={2}>Level 2+</option>
                <option value={3}>Level 3 Master</option>
              </FormSelect>
              <FormInput
                label="Min Score (%)"
                type="number"
                min={0}
                max={100}
                value={minRubricScore}
                onChange={(e) => setMinRubricScore(Number(e.target.value))}
              />
              <FormSelect
                label="Availability"
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value)}
              >
                <option value="ANY">Any</option>
                <option value="IMMEDIATE">Immediate</option>
                <option value="2_WEEKS">2 Weeks</option>
              </FormSelect>
              <FormInput
                label="Location Filter"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or region"
              />
            </div>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:max-w-xs">
                <FormInput
                  label="Keyword / Passport Code"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. PP-XXXX or ASME"
                />
              </div>
              <div className="flex justify-end pt-5 sm:pt-0">
                <Button loading={searching} onClick={() => runSearch()} icon={<Search className="h-4 w-4" />}>
                  Run Capability Search
                </Button>
              </div>
            </div>
          </Card>

          {/* Search Results */}
          {searching ? (
            <div className="grid gap-4 md:grid-cols-2">
              <SkeletonBlock className="h-44" />
              <SkeletonBlock className="h-44" />
            </div>
          ) : searchResults.length === 0 ? (
            <EmptyState
              title="No Candidates Match Current Filters"
              description="Try broadening your trade family, lowering minimum level, or checking back as candidates complete practical assessments."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {searchResults.map((cand) => (
                <Card key={cand.passportId} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-cobalt-600 dark:text-sky-400">
                          {cand.verificationCode}
                        </span>
                        <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                          {cand.displayName}
                        </h3>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                          {cand.headline} • {cand.yearsExperience} yrs • {cand.location || 'Location N/A'}
                        </p>
                      </div>
                      <StatusBadge status={cand.availabilityStatus} />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {cand.verifiedBadges.length === 0 ? (
                        <span className="text-xs text-slate-400">No active verified badges yet</span>
                      ) : (
                        cand.verifiedBadges.map((b) => (
                          <span
                            key={b.recordId}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          >
                            <Award className="h-3 w-3" />
                            {b.skillCode} L{b.verifiedLevel} ({b.rubricScore}%)
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-xs text-slate-500">
                      Rating: {cand.overallRating ? `${cand.overallRating}/5` : 'New'}
                    </span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => handleInspect(cand.passportId)} icon={<Eye className="h-3.5 w-3.5" />}>
                        Inspect
                      </Button>
                      <Button size="sm" onClick={() => handleShortlist(cand.passportId)} icon={<Bookmark className="h-3.5 w-3.5" />}>
                        Shortlist
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Pipeline & Hires */}
      {tab === 'pipeline' && (
        <div className="mt-6">
          <Card title="Candidate Shortlists, Interviews &amp; Confirmed Hires">
            <DataTable
              rows={engagements}
              searchPlaceholder="Search shortlisted workers or roles..."
              columns={[
                {
                  key: 'candidate',
                  header: 'Candidate',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{r.candidateName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{r.verificationCode}</p>
                      {r.candidateEmail && <p className="text-[11px] text-verified-600">{r.candidateEmail}</p>}
                    </div>
                  )
                },
                {
                  key: 'role',
                  header: 'Role & Rate',
                  render: (r) => (
                    <div>
                      <p className="text-xs font-medium">{r.roleTitle}</p>
                      {r.successFeeAmount > 0 && (
                        <p className="font-mono text-[11px] text-slate-500">Fee: ${Number(r.successFeeAmount).toFixed(2)}</p>
                      )}
                    </div>
                  )
                },
                {
                  key: 'stage',
                  header: 'Stage',
                  sortValue: (r) => r.stage,
                  render: (r) => <StatusBadge status={r.stage} />
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (r) => (
                    <div className="flex flex-wrap gap-1.5">
                      {['SHORTLISTED', 'INTERVIEW_REQUESTED', 'OFFERED'].includes(r.stage) && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setInterviewTarget({ passportId: r.passportId, code: r.verificationCode || '' });
                              setRoleTitle(r.roleTitle);
                            }}
                          >
                            Interview
                          </Button>
                          <Button
                            size="sm"
                            variant="verified"
                            onClick={() => {
                              setHireTarget(r);
                              setHireRole(r.roleTitle);
                            }}
                          >
                            Confirm Hire
                          </Button>
                        </>
                      )}
                      {r.stage === 'HIRED' && (
                        <Button
                          size="sm"
                          onClick={() => setFeedbackTarget(r)}
                          icon={<Star className="h-3.5 w-3.5" />}
                        >
                          Leave Feedback
                        </Button>
                      )}
                    </div>
                  )
                }
              ]}
            />
          </Card>
        </div>
      )}

      {/* TAB 3: Saved Alerts */}
      {tab === 'saved' && (
        <div className="mt-6">
          <Card title="Saved Search Weekly Match Digests">
            {savedSearches.length === 0 ? (
              <EmptyState
                title="No Saved Alerts"
                description="Save a capability filter from the Search tab to get weekly email digests when matching talent gets verified."
              />
            ) : (
              <div className="space-y-3">
                {savedSearches.map((s) => (
                  <div key={s.searchId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900 dark:text-white">{s.label}</p>
                      <p className="font-mono text-xs text-slate-500">
                        Trade: {s.tradeFamily} • Min Level: L{s.minLevel} {s.location ? `• ${s.location}` : ''}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        if (!token) return;
                        await api.deleteSavedSearch(token, s.searchId);
                        loadHub();
                      }}
                      icon={<Trash2 className="h-4 w-4 text-red-600" />}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 4: Subscription & Invoices */}
      {tab === 'billing' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            {Object.values(hub.plans).map((p) => {
              const isCurrent = company.subscriptionTier === p.code && company.subscriptionStatus === 'ACTIVE';
              return (
                <Card key={p.code}>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base font-bold text-slate-900 dark:text-white">{p.name}</span>
                    {isCurrent && <StatusBadge status="ACTIVE" />}
                  </div>
                  <p className="mt-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                    ${p.monthlyPrice} <span className="text-xs font-normal text-slate-500">/ {p.durationDays}d</span>
                  </p>
                  <p className="mt-2 text-xs text-slate-500">Up to {p.maxActiveShortlists} active shortlists</p>
                  <Button
                    className="mt-4 w-full"
                    size="sm"
                    variant={isCurrent ? 'secondary' : 'primary'}
                    loading={busy}
                    onClick={() => handleRequestPlan(p.code)}
                  >
                    {isCurrent ? 'Renew Plan' : `Select ${p.name}`}
                  </Button>
                </Card>
              );
            })}
          </div>

          <Card title="Company Invoices &amp; Payments">
            {invoices.length === 0 ? (
              <EmptyState title="No Invoices Yet" description="Select a plan or confirm a hire to generate deterministic PDF invoices." />
            ) : (
              <div className="space-y-3">
                {invoices.map((inv) => (
                  <div key={inv.invoiceId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold">{inv.invoiceId}</span>
                        <StatusBadge status={inv.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{inv.description}</p>
                      <p className="mt-0.5 font-mono text-sm font-bold">${Number(inv.totalAmount).toFixed(2)} {inv.currency}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {inv.drivePdfId && (
                        <Button size="sm" variant="secondary" onClick={() => handleDownloadInvoice(inv.invoiceId)} icon={<Download className="h-3.5 w-3.5" />}>
                          PDF
                        </Button>
                      )}
                      {inv.status === 'ISSUED' && (
                        <Button size="sm" onClick={() => setPayInvoiceId(inv.invoiceId)}>
                          Submit Payment Ref
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Inspect Passport Modal */}
      <Modal
        open={Boolean(inspected)}
        onClose={() => setInspected(null)}
        title={inspected ? `${inspected.displayName} (${inspected.passport.verificationCode})` : 'Passport'}
        subtitle={inspected?.passport.headline}
        maxWidth="max-w-3xl"
      >
        {inspected && (
          <div className="space-y-5">
            <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900">
              <p className="font-bold text-slate-900 dark:text-white">
                Contact Access: {inspected.contactUnsealed ? 'Unsealed (Consented)' : 'Masked'}
              </p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                Email: {inspected.contact.email} • Phone: {inspected.contact.phone}
              </p>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold">Verified Skill Badges</h4>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {inspected.verifiedSkills.map((sk) => (
                  <div key={sk.recordId} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                    <div className="flex justify-between">
                      <span className="font-mono font-bold">{sk.skillCode} L{sk.verifiedLevel}</span>
                      <StatusBadge status={sk.status} />
                    </div>
                    <p className="mt-1 font-semibold">{sk.skillTitle}</p>
                    <p className="mt-1 text-slate-500">Rubric: {sk.rubricScore}% • Exp: {sk.expiresAt?.slice(0, 10)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold">Verified Evidence Files</h4>
              {inspected.verifiedEvidence.length === 0 ? (
                <p className="mt-1 text-xs text-slate-500">No verified evidence files.</p>
              ) : (
                <div className="mt-2 space-y-2">
                  {inspected.verifiedEvidence.map((ev) => (
                    <div key={ev.evidenceId} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                      <div>
                        <p className="font-semibold">{ev.title}</p>
                        <p className="text-slate-500">{ev.evidenceType} • {ev.issuerName}</p>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => handleViewEvidence(ev.evidenceId, ev.title)}>
                        Inspect Proof
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Evidence Preview Modal with Direct Download Fallback */}
      <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={previewDoc?.title || 'Document'} maxWidth="max-w-3xl">
        {previewDoc && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <a href={previewDoc.base64Data} download={previewDoc.title || 'evidence_document'}>
                <Button size="sm" variant="secondary" icon={<Download className="h-3.5 w-3.5" />}>
                  Download Document
                </Button>
              </a>
            </div>
            {previewDoc.mimeType === 'application/pdf' ? (
              <iframe title={previewDoc.title} src={previewDoc.base64Data} className="h-[60vh] w-full rounded-xl border" />
            ) : (
              <img src={previewDoc.base64Data} alt={previewDoc.title} className="mx-auto max-h-[60vh] rounded-xl object-contain" />
            )}
          </div>
        )}
      </Modal>

      {/* Interview Request Modal */}
      <Modal open={Boolean(interviewTarget)} onClose={() => setInterviewTarget(null)} title={`Schedule Interview (${interviewTarget?.code || ''})`}>
        <form onSubmit={handleRequestInterview} className="space-y-4">
          <FormInput label="Role Title" required value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} />
          <FormInput label="Proposed Interview Date/Time (Calendar Invite)" type="datetime-local" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} />
          <Button type="submit" loading={busy} className="w-full">
            Send Interview Request
          </Button>
        </form>
      </Modal>

      {/* Confirm Hire Modal */}
      <Modal open={Boolean(hireTarget)} onClose={() => setHireTarget(null)} title="Confirm Verified Hire">
        <form onSubmit={handleConfirmHire} className="space-y-4">
          <FormInput label="Confirmed Role Title" required value={hireRole} onChange={(e) => setHireRole(e.target.value)} />
          <FormInput
            label="Agreed Monthly Rate (USD)"
            type="number"
            min={0}
            value={hireMonthlyRate}
            helper={`Deterministic Placement Fee (8%, min $250 / max $1200): $${calculateHiringFeePreview(hireMonthlyRate).toFixed(2)} USD`}
            onChange={(e) => setHireMonthlyRate(Number(e.target.value))}
          />
          <Button type="submit" loading={busy} variant="verified" className="w-full">
            Submit Hire for Admin Approval
          </Button>
        </form>
      </Modal>

      {/* Verified Feedback Modal */}
      <Modal open={Boolean(feedbackTarget)} onClose={() => setFeedbackTarget(null)} title="Submit Verified Employer Feedback">
        <form onSubmit={handleSubmitFeedback} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <FormInput label="Quality (1–5)" type="number" min={1} max={5} value={fbQuality} onChange={(e) => setFbQuality(Number(e.target.value))} />
            <FormInput label="Safety (1–5)" type="number" min={1} max={5} value={fbSafety} onChange={(e) => setFbSafety(Number(e.target.value))} />
            <FormInput label="Reliability (1–5)" type="number" min={1} max={5} value={fbReliability} onChange={(e) => setFbReliability(Number(e.target.value))} />
          </div>
          <FormTextarea
            label="Performance Review Comment"
            rows={3}
            required
            minLength={10}
            value={fbComment}
            onChange={(e) => setFbComment(e.target.value)}
            placeholder="Describe workmanship, safety discipline, and site reliability..."
          />
          <Button type="submit" loading={busy} className="w-full" icon={<CheckCircle2 className="h-4 w-4" />}>
            Publish Verified Rating
          </Button>
        </form>
      </Modal>

      {/* Save Search Modal */}
      <Modal open={saveSearchOpen} onClose={() => setSaveSearchOpen(false)} title="Save Capability Alert">
        <form onSubmit={handleSaveSearch} className="space-y-4">
          <FormInput
            label="Alert Label"
            required
            value={saveLabel}
            onChange={(e) => setSaveLabel(e.target.value)}
            placeholder="e.g. Offshore 6G Welders (L2+)"
          />
          <Button type="submit" loading={busy} className="w-full">
            Enable Weekly Digest
          </Button>
        </form>
      </Modal>

      {/* Payment Reference Modal */}
      <Modal open={Boolean(payInvoiceId)} onClose={() => setPayInvoiceId(null)} title={`Submit Payment Reference (${payInvoiceId || ''})`}>
        <form onSubmit={handleSubmitPaymentRef} className="space-y-4">
          <FormInput
            label="Bank / EFT / Pilot Reference"
            required
            minLength={3}
            value={payRef}
            onChange={(e) => setPayRef(e.target.value)}
          />
          <Button type="submit" loading={busy} className="w-full">
            Submit for Admin Approval
          </Button>
        </form>
      </Modal>
    </AppShellLayout>
  );
};
