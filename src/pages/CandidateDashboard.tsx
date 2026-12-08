import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  MessageCircle,
  Plus,
  Share2,
  Sparkles,
  Star,
  Trash2,
  UploadCloud,
  Users
} from 'lucide-react';
import { AppShellLayout } from '../components/Layout';
import {
  Button,
  Card,
  DonutProgressChart,
  EmptyState,
  FormInput,
  FormSelect,
  FormTextarea,
  KpiCard,
  Modal,
  SkeletonBlock,
  StatusBadge
} from '../components/UI';
import { PassportQrSvg } from '../components/Visuals';
import { TRADE_META } from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, fileToBase64Payload } from '../services/api';
import type {
  AvailabilityStatus,
  CandidateDashboardBundle,
  EvidenceType,
  TradeFamily
} from '../types';

type TabKey = 'passport' | 'evidence' | 'assessments' | 'opportunities' | 'referrals';

export const CandidateDashboard: React.FC = () => {
  const { token } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<TabKey>('passport');
  const [bundle, setBundle] = useState<CandidateDashboardBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Passport edit state
  const [headline, setHeadline] = useState('');
  const [primaryTrade, setPrimaryTrade] = useState<TradeFamily>('WELDER');
  const [yearsExperience, setYearsExperience] = useState(0);
  const [location, setLocation] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>('IMMEDIATE');
  const [publicConsent, setPublicConsent] = useState(true);
  const [contactShareOnShortlist, setContactShareOnShortlist] = useState(true);

  // Claim skill & AI drafter state
  const [claimSkillId, setClaimSkillId] = useState('');
  const [claimLevel, setClaimLevel] = useState(2);
  const [claimNotes, setClaimNotes] = useState('');
  const [aiNotes, setAiNotes] = useState('');
  const [aiDrafts, setAiDrafts] = useState<
    Array<{ skillId: string; skillCode: string; title: string; recommendedLevel: number; draftSummary: string }>
  >([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Evidence upload state
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<EvidenceType>('WORK_PHOTO');
  const [evRecordId, setEvRecordId] = useState('');
  const [evIssuer, setEvIssuer] = useState('');
  const [evIssueDate, setEvIssueDate] = useState('');
  const [evExpiryDate, setEvExpiryDate] = useState('');
  const [evExternalRef, setEvExternalRef] = useState('');
  const [evFile, setEvFile] = useState<File | null>(null);

  // Preview modal
  const [previewDoc, setPreviewDoc] = useState<{ title: string; mimeType: string; base64Data: string } | null>(null);

  // Assessment booking state
  const [bookRecordId, setBookRecordId] = useState('');
  const [bookLevel, setBookLevel] = useState(2);
  const [bookMode, setBookMode] = useState<'REMOTE_EVIDENCE' | 'PRACTICAL_SITE'>('REMOTE_EVIDENCE');
  const [bookDate, setBookDate] = useState('');
  const [bookRemarks, setBookRemarks] = useState('');

  // Payment ref modal
  const [payInvoiceId, setPayInvoiceId] = useState<string | null>(null);
  const [payRefInput, setPayRefInput] = useState('');

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await api.getCandidateDashboard(token);
      setBundle(data);
      const p = data.passport;
      setHeadline(p.headline || '');
      setPrimaryTrade(p.primaryTrade || 'WELDER');
      setYearsExperience(Number(p.yearsExperience || 0));
      setLocation(p.location || '');
      setAvailabilityStatus(p.availabilityStatus || 'IMMEDIATE');
      setPublicConsent(p.publicConsent === true || p.publicConsent === 'TRUE');
      setContactShareOnShortlist(p.contactShareOnShortlist === true || p.contactShareOnShortlist === 'TRUE');
      if (data.taxonomy.length > 0 && !claimSkillId) {
        setClaimSkillId(data.taxonomy[0].skillId);
      }
      if (data.skills.length > 0 && !bookRecordId) {
        setBookRecordId(data.skills[0].recordId);
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to load dashboard',
        message: err instanceof Error ? err.message : ''
      });
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSavePassport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    try {
      await api.updatePassport(token, {
        headline,
        primaryTrade,
        yearsExperience,
        location,
        availabilityStatus,
        publicConsent,
        contactShareOnShortlist
      });
      showToast({ type: 'success', title: 'Passport Updated' });
      await loadData();
    } catch (err) {
      showToast({ type: 'error', title: 'Save Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleClaimSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !claimSkillId) return;
    setBusy(true);
    try {
      await api.claimSkill(token, { skillId: claimSkillId, claimedLevel: claimLevel, notes: claimNotes });
      setClaimNotes('');
      showToast({ type: 'success', title: 'Skill Claim Added', message: 'Upload evidence or book assessment next.' });
      await loadData();
    } catch (err) {
      showToast({ type: 'error', title: 'Claim Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleAiDraft = async () => {
    if (!token || aiNotes.trim().length < 15) {
      showToast({ type: 'warning', title: 'Enter at least 15 characters of work notes' });
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.aiDraftCompetencies(token, aiNotes);
      setAiDrafts(res.suggestions || []);
      showToast({
        type: 'info',
        title: res.usedAi ? 'AI Draft Ready' : 'Deterministic Match Ready',
        message: res.notice
      });
    } catch (err) {
      showToast({ type: 'error', title: 'AI Assistant Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setAiLoading(false);
    }
  };

  const handleUploadEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    try {
      let filePayload: { fileBase64?: string; mimeType?: string } = {};
      if (evFile) {
        const encoded = await fileToBase64Payload(evFile);
        filePayload = { fileBase64: encoded.fileBase64, mimeType: encoded.mimeType };
      }
      await api.uploadEvidence(token, {
        title: evTitle,
        evidenceType: evType,
        recordId: evRecordId,
        issuerName: evIssuer,
        issueDate: evIssueDate,
        expiryDate: evExpiryDate,
        externalFormRef: evExternalRef || undefined,
        ...filePayload
      });
      setEvTitle('');
      setEvIssuer('');
      setEvIssueDate('');
      setEvExpiryDate('');
      setEvExternalRef('');
      setEvFile(null);
      showToast({ type: 'success', title: 'Evidence Uploaded & Queued for Review' });
      await loadData();
    } catch (err) {
      showToast({ type: 'error', title: 'Upload Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handlePreviewEvidence = async (evidenceId: string, title: string) => {
    if (!token) return;
    try {
      const res = await api.getEvidenceFile(token, evidenceId);
      if (res.mode === 'EXTERNAL_URL' && res.externalFormRef) {
        window.open(res.externalFormRef, '_blank', 'noopener,noreferrer');
      } else if (res.base64Data) {
        setPreviewDoc({ title, mimeType: res.mimeType, base64Data: res.base64Data });
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Preview Error', message: err instanceof Error ? err.message : '' });
    }
  };

  const handleDeleteEvidence = async (evidenceId: string, title: string) => {
    if (!token) return;
    const confirmed = await confirmAction({
      title: 'Delete Unverified Evidence?',
      message: `Remove "${title}" permanently from your Evidence Vault and Drive folder?`,
      confirmLabel: 'Delete Evidence',
      danger: true
    });
    if (!confirmed) return;

    try {
      await api.deleteEvidence(token, evidenceId);
      showToast({ type: 'info', title: 'Evidence Deleted' });
      await loadData();
    } catch (err) {
      showToast({ type: 'error', title: 'Delete Failed', message: err instanceof Error ? err.message : '' });
    }
  };

  const handleBookAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !bookRecordId) return;
    setBusy(true);
    try {
      const res = await api.bookAssessment(token, {
        recordId: bookRecordId,
        requestedLevel: bookLevel,
        mode: bookMode,
        scheduledAt: bookDate ? new Date(bookDate).toISOString() : undefined,
        remarks: bookRemarks
      });
      setBookRemarks('');
      showToast({
        type: 'success',
        title: 'Assessment Booked',
        message: res.feeInvoiceId ? `Invoice ${res.feeInvoiceId} issued.` : 'Assessor notified.'
      });
      await loadData();
    } catch (err) {
      showToast({ type: 'error', title: 'Booking Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitPaymentRef = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !payInvoiceId) return;
    setBusy(true);
    try {
      await api.submitPaymentRef(token, payInvoiceId, payRefInput);
      setPayInvoiceId(null);
      setPayRefInput('');
      showToast({ type: 'success', title: 'Payment Reference Submitted', message: 'Awaiting Admin confirmation.' });
      await loadData();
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
      showToast({ type: 'error', title: 'Download Error', message: err instanceof Error ? err.message : '' });
    }
  };

  const handleRespondEngagement = async (engagementId: string, accept: boolean) => {
    if (!token) return;
    try {
      await api.respondEngagement(token, engagementId, accept);
      showToast({ type: 'success', title: accept ? 'Interest Confirmed' : 'Engagement Declined' });
      await loadData();
    } catch (err) {
      showToast({ type: 'error', title: 'Action Failed', message: err instanceof Error ? err.message : '' });
    }
  };

  if (loading || !bundle) {
    return (
      <AppShellLayout title="Candidate Work Passport" subtitle="Loading your verified profile...">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
          </div>
          <SkeletonBlock className="h-72" />
        </div>
      </AppShellLayout>
    );
  }

  const { passport, skills, evidence, assessments, feedback, engagements, invoices, taxonomy, referralStats } = bundle;
  const baseHref = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const publicVerifyUrl = `${baseHref}#/verify/${passport.verificationCode}`;
  const referralUrl = `${baseHref}#/register?ref=${referralStats.ownReferralCode}`;

  const copyText = async (txt: string, label: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      showToast({ type: 'success', title: `${label} Copied` });
    } catch {
      showToast({ type: 'info', title: label, message: txt });
    }
  };

  return (
    <AppShellLayout
      title="Candidate Work Passport"
      subtitle={`Verification ID: ${passport.verificationCode} • ${TRADE_META[passport.primaryTrade]?.label || passport.primaryTrade}`}
    >
      {/* Top KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-4 shadow-card">
          <DonutProgressChart
            value={Number(passport.completenessScore || 0)}
            max={100}
            label="Passport Strength"
            sublabel="points"
            colorClass="stroke-verified-600 dark:stroke-teal-400"
          />
        </div>
        <KpiCard
          label="Verified Badges"
          value={passport.verifiedSkillCount || 0}
          hint={`${skills.length} total skill claims`}
          icon={<Award className="h-5 w-5" />}
          tone="verified"
        />
        <KpiCard
          label="Employer Rating"
          value={passport.overallRating ? `${passport.overallRating} / 5` : '—'}
          hint={`${feedback.length} verified review(s)`}
          icon={<Star className="h-5 w-5" />}
          tone="amber"
        />
        <KpiCard
          label="Referrals"
          value={referralStats.totalReferred}
          hint={`Code: ${referralStats.ownReferralCode}`}
          icon={<Users className="h-5 w-5" />}
          tone="cobalt"
        />
      </div>

      {/* Portable Share Banner */}
      <Card className="mt-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <PassportQrSvg code={passport.verificationCode} size={70} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-cobalt-700 dark:text-sky-400">
                  {passport.verificationCode}
                </span>
                <StatusBadge status={passport.availabilityStatus} />
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Share your tamper-evident Passport QR link with employers and staffing agencies.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => copyText(publicVerifyUrl, 'Passport Link')}
              icon={<Copy className="h-3.5 w-3.5" />}
            >
              Copy Link
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Verify my ProofPort Work Passport (${passport.verificationCode}): ${publicVerifyUrl}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Button size="sm" variant="verified" icon={<MessageCircle className="h-3.5 w-3.5" />}>
                WhatsApp
              </Button>
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicVerifyUrl)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Button size="sm" variant="secondary" icon={<Share2 className="h-3.5 w-3.5" />}>
                LinkedIn
              </Button>
            </a>
            <a href={publicVerifyUrl} target="_blank" rel="noreferrer">
              <Button size="sm" variant="ghost" icon={<ExternalLink className="h-3.5 w-3.5" />}>
                Public View
              </Button>
            </a>
          </div>
        </div>
      </Card>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { key: 'passport', label: 'Passport & Skills' },
          { key: 'evidence', label: `Evidence Vault (${evidence.length})` },
          { key: 'assessments', label: `Assessments & Invoices (${assessments.length})` },
          { key: 'opportunities', label: `Opportunities & Feedback (${engagements.length})` },
          { key: 'referrals', label: 'Referrals' }
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as TabKey)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              tab === t.key
                ? 'bg-cobalt-600 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Passport & Skills */}
      {tab === 'passport' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Card title="Work Passport Profile">
              <form onSubmit={handleSavePassport} className="space-y-4">
                <FormInput
                  label="Professional Headline"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="6G Pipe Welder • Offshore & Turnaround"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormSelect
                    label="Primary Trade"
                    value={primaryTrade}
                    onChange={(e) => setPrimaryTrade(e.target.value as TradeFamily)}
                  >
                    {Object.entries(TRADE_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </FormSelect>
                  <FormInput
                    label="Years Experience"
                    type="number"
                    min={0}
                    max={60}
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(Number(e.target.value))}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormInput
                    label="Location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, Country"
                  />
                  <FormSelect
                    label="Availability"
                    value={availabilityStatus}
                    onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
                  >
                    <option value="IMMEDIATE">Immediate</option>
                    <option value="2_WEEKS">2 Weeks Notice</option>
                    <option value="NOT_AVAILABLE">Not Available</option>
                  </FormSelect>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={publicConsent}
                    onChange={(e) => setPublicConsent(e.target.checked)}
                  />
                  <span>Allow public verification lookup via PP-XXXX-XXXX code</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={contactShareOnShortlist}
                    onChange={(e) => setContactShareOnShortlist(e.target.checked)}
                  />
                  <span>Unseal contact details to active verified employers</span>
                </label>
                <Button type="submit" loading={busy}>
                  Save Passport Details
                </Button>
              </form>
            </Card>

            {/* AI Work-Log Drafter */}
            <Card
              title="AI Competency Drafter"
              subtitle="Converts raw work notes into skill claim drafts (never self-verifies)"
              action={<Sparkles className="h-5 w-5 text-cobalt-600 dark:text-sky-400" />}
            >
              <FormTextarea
                label="Describe your recent site work or projects"
                rows={3}
                value={aiNotes}
                onChange={(e) => setAiNotes(e.target.value)}
                placeholder="e.g. Completed 18 months offshore piping TIG root & 6G SMAW cap passes with visual weld gauge inspection..."
              />
              <Button className="mt-3" size="sm" variant="secondary" loading={aiLoading} onClick={handleAiDraft}>
                Suggest Skill Claims
              </Button>
              {aiDrafts.length > 0 && (
                <div className="mt-4 space-y-2">
                  {aiDrafts.map((d) => (
                    <div key={d.skillId} className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {d.skillCode} — {d.title} (L{d.recommendedLevel})
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setClaimSkillId(d.skillId);
                            setClaimLevel(d.recommendedLevel);
                            setClaimNotes(d.draftSummary);
                          }}
                        >
                          Use Draft
                        </Button>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-400">{d.draftSummary}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <Card title="Claim a Skill from Taxonomy">
              <form onSubmit={handleClaimSkill} className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <FormSelect
                    label="Skill Competency"
                    value={claimSkillId}
                    onChange={(e) => setClaimSkillId(e.target.value)}
                  >
                    {taxonomy.map((t) => (
                      <option key={t.skillId} value={t.skillId}>
                        [{t.skillCode}] {t.title} (L1 ${t.feeL1} / L2 ${t.feeL2} / L3 ${t.feeL3})
                      </option>
                    ))}
                  </FormSelect>
                </div>
                <div className="sm:col-span-5">
                  <FormSelect
                    label="Target Level"
                    value={claimLevel}
                    onChange={(e) => setClaimLevel(Number(e.target.value))}
                  >
                    <option value={1}>Level 1 — Foundation</option>
                    <option value={2}>Level 2 — Practical Trade</option>
                    <option value={3}>Level 3 — Master / NDT</option>
                  </FormSelect>
                </div>
                <div className="sm:col-span-12">
                  <FormInput
                    label="Context / Notes (Optional)"
                    value={claimNotes}
                    onChange={(e) => setClaimNotes(e.target.value)}
                    placeholder="Briefly describe projects or certifications supporting this claim"
                  />
                </div>
                <div className="sm:col-span-12">
                  <Button type="submit" loading={busy} icon={<Plus className="h-4 w-4" />}>
                    Add Skill Claim
                  </Button>
                </div>
              </form>
            </Card>

            <Card title="Your Skill Claims &amp; Verified Badges">
              {skills.length === 0 ? (
                <EmptyState
                  title="No Skills Claimed Yet"
                  description="Claim your first skill above or use the AI Competency Drafter."
                />
              ) : (
                <div className="space-y-3">
                  {skills.map((s) => (
                    <div key={s.recordId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-cobalt-600 dark:text-sky-400">
                            {s.skillCode} • Claimed L{s.claimedLevel}
                            {s.verifiedLevel > 0 ? ` • Verified L${s.verifiedLevel}` : ''}
                          </span>
                          <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {s.skillTitle}
                          </h4>
                        </div>
                        <StatusBadge status={s.status} />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                        {s.rubricScore > 0 && <span>Rubric Score: {s.rubricScore}%</span>}
                        {s.expiresAt && <span>Expires: {s.expiresAt.slice(0, 10)}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: Evidence Vault */}
      {tab === 'evidence' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Card title="Upload Work Proof or Certificate" subtitle="Stored privately in Google Drive (<= 5 MB)">
              <form onSubmit={handleUploadEvidence} className="space-y-4">
                <FormInput
                  label="Evidence Title"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="e.g. 6G Weld Coupon Bend Test Report"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormSelect
                    label="Evidence Type"
                    value={evType}
                    onChange={(e) => setEvType(e.target.value as EvidenceType)}
                  >
                    <option value="WORK_PHOTO">Work / Coupon Photo</option>
                    <option value="CERTIFICATION">Certificate / License</option>
                    <option value="TEST_COUPON">Test Coupon Log</option>
                    <option value="QA_REPORT">QA / NDT Report</option>
                    <option value="WORK_LOG">Signed Work Log</option>
                  </FormSelect>
                  <FormSelect
                    label="Linked Skill Claim"
                    value={evRecordId}
                    onChange={(e) => setEvRecordId(e.target.value)}
                  >
                    <option value="">General Passport Evidence</option>
                    {skills.map((s) => (
                      <option key={s.recordId} value={s.recordId}>
                        {s.skillCode} — {s.skillTitle}
                      </option>
                    ))}
                  </FormSelect>
                </div>
                <FormInput
                  label="Issuing Organization / Employer"
                  value={evIssuer}
                  onChange={(e) => setEvIssuer(e.target.value)}
                  placeholder="e.g. AWS / Bureau Veritas / Site Supervisor"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormInput label="Issue Date" type="date" value={evIssueDate} onChange={(e) => setEvIssueDate(e.target.value)} />
                  <FormInput label="Expiry Date (If any)" type="date" value={evExpiryDate} onChange={(e) => setEvExpiryDate(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Upload File (JPEG, PNG, PDF — Max 5 MB)
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    onChange={(e) => setEvFile(e.target.files?.[0] || null)}
                    className="w-full rounded-xl border border-dashed border-slate-300 p-2.5 text-xs dark:border-slate-700"
                  />
                </div>
                <FormInput
                  label="Or External Google Form / Drive Packet Link (For >5 MB videos)"
                  type="url"
                  value={evExternalRef}
                  onChange={(e) => setEvExternalRef(e.target.value)}
                  placeholder="https://..."
                />
                {bundle.largeEvidenceFormUrl && (
                  <a
                    href={bundle.largeEvidenceFormUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cobalt-600 hover:underline dark:text-sky-400"
                  >
                    Open Large-Packet Google Form <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <Button type="submit" loading={busy} className="w-full" icon={<UploadCloud className="h-4 w-4" />}>
                  Submit Evidence for Review
                </Button>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card title="Your Evidence Vault">
              {evidence.length === 0 ? (
                <EmptyState
                  title="No Evidence Uploaded"
                  description="Upload photos of your work, test coupons, or certificates to unlock Assessor verification."
                />
              ) : (
                <div className="space-y-3">
                  {evidence.map((ev) => (
                    <div key={ev.evidenceId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={ev.verificationStatus} />
                          <span className="font-mono text-[11px] text-slate-500">{ev.evidenceType}</span>
                        </div>
                        <p className="mt-1 truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                          {ev.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {ev.issuerName ? `Issuer: ${ev.issuerName} • ` : ''}
                          {ev.expiryDate ? `Expires: ${ev.expiryDate.slice(0, 10)}` : 'No expiry set'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handlePreviewEvidence(ev.evidenceId, ev.title)}
                          icon={<Eye className="h-3.5 w-3.5" />}
                        >
                          View
                        </Button>
                        {ev.verificationStatus !== 'VERIFIED' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Delete evidence"
                            onClick={() => handleDeleteEvidence(ev.evidenceId, ev.title)}
                            icon={<Trash2 className="h-3.5 w-3.5 text-red-600" />}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: Assessments & Invoices */}
      {tab === 'assessments' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Card title="Book Practical Assessment" action={<Calendar className="h-5 w-5 text-cobalt-600 dark:text-sky-400" />}>
              {skills.length === 0 ? (
                <p className="text-sm text-slate-500">Claim a skill in the Passport tab first before booking an assessment.</p>
              ) : (
                <form onSubmit={handleBookAssessment} className="space-y-4">
                  <FormSelect
                    label="Skill Claim to Assess"
                    value={bookRecordId}
                    onChange={(e) => setBookRecordId(e.target.value)}
                  >
                    {skills.map((s) => (
                      <option key={s.recordId} value={s.recordId}>
                        {s.skillCode} — {s.skillTitle} ({s.status})
                      </option>
                    ))}
                  </FormSelect>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <FormSelect label="Assessment Level" value={bookLevel} onChange={(e) => setBookLevel(Number(e.target.value))}>
                      <option value={1}>Level 1 (Foundation)</option>
                      <option value={2}>Level 2 (Practical Trade)</option>
                      <option value={3}>Level 3 (Master / NDT)</option>
                    </FormSelect>
                    <FormSelect
                      label="Mode"
                      value={bookMode}
                      onChange={(e) => setBookMode(e.target.value as 'REMOTE_EVIDENCE' | 'PRACTICAL_SITE')}
                    >
                      <option value="REMOTE_EVIDENCE">Remote Evidence Audit</option>
                      <option value="PRACTICAL_SITE">Practical Site Evaluation</option>
                    </FormSelect>
                  </div>
                  <FormInput
                    label="Preferred Date &amp; Time (Optional Calendar Invite)"
                    type="datetime-local"
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                  />
                  <FormTextarea
                    label="Notes for Assessor"
                    rows={2}
                    value={bookRemarks}
                    onChange={(e) => setBookRemarks(e.target.value)}
                  />
                  <Button type="submit" loading={busy} className="w-full">
                    Book &amp; Issue Deterministic Invoice
                  </Button>
                </form>
              )}
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <Card title="Assessment History">
              {assessments.length === 0 ? (
                <EmptyState title="No Assessments Booked" description="Book an assessment to earn verified rubric scores." />
              ) : (
                <div className="space-y-3">
                  {assessments.map((a) => (
                    <div key={a.assessmentId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                          {a.assessmentId} • L{a.requestedLevel} • {a.mode}
                        </span>
                        <StatusBadge status={a.outcome} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {a.scheduledAt ? `Scheduled: ${a.scheduledAt.slice(0, 16).replace('T', ' ')} UTC` : 'Awaiting assessor slot'}
                        {a.totalScore > 0 ? ` • Composite Score: ${a.totalScore}%` : ''}
                      </p>
                      {a.remarks && <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{a.remarks}</p>}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card title="Assessment Invoices &amp; Payments">
              {invoices.length === 0 ? (
                <EmptyState title="No Invoices" description="Assessment invoices appear here once booked." icon={<FileText className="h-6 w-6" />} />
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
                        <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
                          ${Number(inv.totalAmount).toFixed(2)} {inv.currency}
                        </p>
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
        </div>
      )}

      {/* TAB 4: Opportunities & Feedback */}
      {tab === 'opportunities' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card title="Employer Shortlists, Interviews &amp; Offers">
            {engagements.length === 0 ? (
              <EmptyState title="No Employer Engagements Yet" description="Once verified, active employers can shortlist you and send interview requests." />
            ) : (
              <div className="space-y-3">
                {engagements.map((eng) => (
                  <div key={eng.engagementId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {eng.companyName} — {eng.roleTitle}
                      </span>
                      <StatusBadge status={eng.stage} />
                    </div>
                    {eng.interviewDate && (
                      <p className="mt-1 text-xs text-slate-500">Interview: {eng.interviewDate.slice(0, 16).replace('T', ' ')}</p>
                    )}
                    {['INTERVIEW_REQUESTED', 'OFFERED'].includes(eng.stage) && (
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" variant="verified" onClick={() => handleRespondEngagement(eng.engagementId, true)}>
                          Confirm Interest
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => handleRespondEngagement(eng.engagementId, false)}>
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Verified Employer Feedback">
            {feedback.length === 0 ? (
              <EmptyState title="No Verified Feedback Yet" description="Confirmed hires unlock verified employer performance ratings." />
            ) : (
              <div className="space-y-3">
                {feedback.map((f) => (
                  <div key={f.feedbackId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{f.companyName}</span>
                      <span className="font-mono text-xs text-amber-600">
                        Quality {f.qualityScore}/5 • Safety {f.safetyScore}/5 • Reliability {f.reliabilityScore}/5
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{f.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 5: Referrals */}
      {tab === 'referrals' && (
        <div className="mt-6">
          <Card title="Invite Fellow Technicians &amp; Track Referrals">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Share your unique invitation link so peers and training cohorts join under your referral code{' '}
              <strong className="font-mono">{referralStats.ownReferralCode}</strong>.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
              <code className="flex-1 truncate font-mono text-xs text-slate-800 dark:text-slate-200">{referralUrl}</code>
              <Button size="sm" onClick={() => copyText(referralUrl, 'Referral Link')} icon={<Copy className="h-3.5 w-3.5" />}>
                Copy Invite Link
              </Button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <KpiCard label="Total Referred Signups" value={referralStats.totalReferred} tone="cobalt" />
              <KpiCard label="Active Accounts" value={referralStats.activeReferred} tone="verified" />
            </div>
          </Card>
        </div>
      )}

      {/* Evidence Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || 'Evidence Preview'}
        maxWidth="max-w-3xl"
      >
        {previewDoc &&
          (previewDoc.mimeType === 'application/pdf' ? (
            <iframe title={previewDoc.title} src={previewDoc.base64Data} className="h-[65vh] w-full rounded-xl border" />
          ) : (
            <img src={previewDoc.base64Data} alt={previewDoc.title} className="mx-auto max-h-[65vh] rounded-xl object-contain" />
          ))}
      </Modal>

      {/* Payment Reference Modal */}
      <Modal
        open={Boolean(payInvoiceId)}
        onClose={() => setPayInvoiceId(null)}
        title={`Submit Payment Reference (${payInvoiceId || ''})`}
        subtitle="Settle invoice via bank transfer / EFT and enter your transaction reference for Admin confirmation."
      >
        <form onSubmit={handleSubmitPaymentRef} className="space-y-4">
          <FormInput
            label="Bank / EFT / Voucher Reference"
            required
            minLength={3}
            value={payRefInput}
            onChange={(e) => setPayRefInput(e.target.value)}
            placeholder="e.g. EFT-9928172-USD"
          />
          <Button type="submit" loading={busy} className="w-full">
            Submit for Admin Approval
          </Button>
        </form>
      </Modal>
    </AppShellLayout>
  );
};
