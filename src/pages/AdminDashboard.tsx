import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  Building2,
  CheckCircle2,
  Coins,
  DatabaseBackup,
  DollarSign,
  Download,
  Eye,
  Mail,
  Megaphone,
  Play,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Users
} from 'lucide-react';
import { AppShellLayout } from '../components/Layout';
import {
  Button,
  Card,
  DataTable,
  DonutProgressChart,
  EmptyState,
  FormInput,
  FormSelect,
  FormTextarea,
  KpiCard,
  Modal,
  SimpleBarChart,
  SkeletonBlock,
  StatusBadge
} from '../components/UI';
import { TRADE_META } from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { AdminOverviewBundle, ExpenseRecord, TradeFamily } from '../types';

type TabKey = 'pilot' | 'approvals' | 'operations' | 'catalog' | 'finance' | 'campaigns' | 'system';

export const AdminDashboard: React.FC = () => {
  const { token } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<TabKey>('pilot');
  const [data, setData] = useState<AdminOverviewBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Platform Currency Control
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState('USD');
  const [updatingCurrency, setUpdatingCurrency] = useState(false);

  // AI Pilot Digest
  const [digest, setDigest] = useState<{ headline: string; recommendations: string[]; usedAi: boolean } | null>(null);
  const [digestLoading, setDigestLoading] = useState(false);

  // Message User modal
  const [msgTarget, setMsgTarget] = useState<{ userId: string; fullName: string } | null>(null);
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  // Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');

  // Skill taxonomy form
  const [skCode, setSkCode] = useState('');
  const [skTitle, setSkTitle] = useState('');
  const [skTrade, setSkTrade] = useState<TradeFamily>('WELDER');
  const [skDesc, setSkDesc] = useState('');
  const [skFeeL1, setSkFeeL1] = useState(35);
  const [skFeeL2, setSkFeeL2] = useState(75);
  const [skFeeL3, setSkFeeL3] = useState(120);
  const [skMonths, setSkMonths] = useState(12);

  // Expense form
  const [expCat, setExpCat] = useState<ExpenseRecord['category']>('ASSESSOR_PAYOUT');
  const [expDesc, setExpDesc] = useState('');
  const [expVendor, setExpVendor] = useState('');
  const [expAmount, setExpAmount] = useState(50);

  // Campaign form
  const [cmpName, setCmpName] = useState('');
  const [cmpSegment, setCmpSegment] = useState('ALL');
  const [cmpSubject, setCmpSubject] = useState('');
  const [cmpBody, setCmpBody] = useState('');
  const [cmpUtm, setCmpUtm] = useState('pilot_90d');

  // Evidence preview
  const [previewDoc, setPreviewDoc] = useState<{ title: string; mimeType: string; base64Data: string } | null>(null);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await api.getAdminOverview(token);
      setData(res);
      if (res.platformCurrency && res.platformCurrency.code) {
        setSelectedCurrencyCode(res.platformCurrency.code);
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Admin Load Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const runAction = async (fn: () => Promise<void>, successTitle: string) => {
    setBusy(true);
    try {
      await fn();
      showToast({ type: 'success', title: successTitle });
      await loadOverview();
    } catch (err) {
      showToast({ type: 'error', title: 'Action Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePlatformCurrency = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const ok = await confirmAction({
      title: 'Update Platform Operating Currency?',
      message: `Set authoritative platform operating currency to ${selectedCurrencyCode}? All public pricing, invoices, and fee tables will denominate in ${selectedCurrencyCode}.`,
      confirmLabel: 'Confirm Currency Change'
    });
    if (!ok) return;

    setUpdatingCurrency(true);
    try {
      const res = await api.setPlatformCurrency(token, selectedCurrencyCode);
      showToast({
        type: 'success',
        title: 'Platform Currency Updated',
        message: `Active currency is now ${res.platformCurrency.name} (${res.platformCurrency.code}).`
      });
      await loadOverview();
    } catch (err) {
      showToast({ type: 'error', title: 'Currency Update Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setUpdatingCurrency(false);
    }
  };

  const handleLoadDigest = async () => {
    if (!token) return;
    setDigestLoading(true);
    try {
      const res = await api.aiGeneratePilotDigest(token);
      setDigest(res);
    } catch (err) {
      showToast({ type: 'error', title: 'Digest Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setDigestLoading(false);
    }
  };

  const handleSendCustomerMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !msgTarget) return;
    await runAction(async () => {
      await api.sendCustomerMessage(token, { userId: msgTarget.userId, subject: msgSubject, message: msgBody });
      setMsgTarget(null);
      setMsgSubject('');
      setMsgBody('');
    }, 'Message Logged & Dispatched');
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await runAction(async () => {
      await api.createAdminTask(token, { title: taskTitle, assignedToUserId: taskAssignee });
      setTaskTitle('');
    }, 'Operational Task Created');
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await runAction(async () => {
      await api.saveSkillTaxonomy(token, {
        skillCode: skCode,
        title: skTitle,
        tradeFamily: skTrade,
        description: skDesc,
        feeL1: skFeeL1,
        feeL2: skFeeL2,
        feeL3: skFeeL3,
        defaultExpiryMonths: skMonths,
        active: true
      });
      setSkCode('');
      setSkTitle('');
      setSkDesc('');
    }, 'Skill Taxonomy Updated');
  };

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await runAction(async () => {
      await api.recordExpense(token, {
        category: expCat,
        description: expDesc,
        vendorOrPayee: expVendor,
        amount: expAmount
      });
      setExpDesc('');
      setExpVendor('');
    }, 'Operating Expense Recorded');
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await runAction(async () => {
      await api.createCampaign(token, {
        name: cmpName,
        segmentRole: cmpSegment,
        subject: cmpSubject,
        bodyHtml: `<p>${cmpBody.replace(/\n/g, '<br/>')}</p>`,
        utmTag: cmpUtm
      });
      setCmpName('');
      setCmpSubject('');
      setCmpBody('');
    }, 'Campaign Draft Saved');
  };

  const handleDispatchCampaign = async (campaignId: string, name: string) => {
    if (!token) return;
    const ok = await confirmAction({
      title: 'Dispatch Email Campaign?',
      message: `Send "${name}" to opted-in users in this segment (capped safely inside Gmail daily quota)?`,
      confirmLabel: 'Send Campaign'
    });
    if (!ok) return;
    await runAction(async () => {
      await api.dispatchCampaign(token, campaignId);
    }, 'Campaign Dispatched');
  };

  const handleVoidInvoice = async (invoiceId: string) => {
    if (!token) return;
    const ok = await confirmAction({
      title: 'Void Invoice?',
      message: `Mark invoice ${invoiceId} as VOID? Financial audit trail will remain preserved.`,
      confirmLabel: 'Void Invoice',
      danger: true
    });
    if (!ok) return;
    await runAction(() => api.voidInvoice(token, invoiceId).then(() => undefined), 'Invoice Voided');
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

  if (loading || !data) {
    return (
      <AppShellLayout title="Administrator Command Center" subtitle="Loading network operations...">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
          </div>
          <SkeletonBlock className="h-96" />
        </div>
      </AppShellLayout>
    );
  }

  const { pilotMetrics, financialSummary, pendingApprovals, platformCurrency } = data;
  const activeCurrencySymbol = platformCurrency?.symbol || '$';
  const activeCurrencyCode = platformCurrency?.code || 'USD';

  const totalPending =
    pendingApprovals.pendingEmployers.length +
    pendingApprovals.pendingAssessors.length +
    pendingApprovals.pendingLevel3Certs.length +
    pendingApprovals.pendingHires.length +
    pendingApprovals.pendingPayments.length;

  return (
    <AppShellLayout
      title="Administrator Command Center"
      subtitle={`Operating Currency: ${activeCurrencyCode} (${activeCurrencySymbol}) • Pilot Funnel • Governance • P&L Ledger`}
    >
      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Pilot Candidates"
          value={`${pilotMetrics.candidatesRegistered} / ${pilotMetrics.candidateTarget}`}
          hint={`${pilotMetrics.candidatesVerified} verified • ${pilotMetrics.referralsAttributed} referrals`}
          icon={<Users className="h-5 w-5" />}
          tone="cobalt"
        />
        <KpiCard
          label="Pilot Employers"
          value={`${pilotMetrics.employersActive} / ${pilotMetrics.employerTarget}`}
          hint={`${pilotMetrics.employersRegistered} registered organizations`}
          icon={<Building2 className="h-5 w-5" />}
          tone="verified"
        />
        <KpiCard
          label="Pending Approvals"
          value={totalPending}
          hint="Human-in-the-loop checkpoints"
          icon={<ShieldAlert className="h-5 w-5" />}
          tone={totalPending > 0 ? 'amber' : 'slate'}
        />
        <KpiCard
          label={`Net P&L (${activeCurrencyCode})`}
          value={`${activeCurrencySymbol}${financialSummary.netOperatingBalance.toFixed(2)}`}
          hint={`Rev ${activeCurrencySymbol}${financialSummary.collectedRevenue.toFixed(0)} • Exp ${activeCurrencySymbol}${financialSummary.totalExpenses.toFixed(0)}`}
          icon={<DollarSign className="h-5 w-5" />}
          tone="verified"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { key: 'pilot', label: 'Pilot & Analytics' },
          { key: 'approvals', label: `Approvals (${totalPending})` },
          { key: 'operations', label: 'Users, Tasks & Tickets' },
          { key: 'catalog', label: 'Catalog & Docs' },
          { key: 'finance', label: `Revenue & Expenses (${activeCurrencyCode})` },
          { key: 'campaigns', label: `Campaigns (${data.campaigns.length})` },
          { key: 'system', label: 'Currency, System & Logs' }
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as TabKey)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              tab === t.key
                ? 'bg-cobalt-600 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Pilot & Analytics */}
      {tab === 'pilot' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="100-Candidate / 5-Employer Pilot Progress" action={<Button size="sm" variant="ghost" onClick={loadOverview} icon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>}>
              <div className="grid gap-6 sm:grid-cols-2">
                <DonutProgressChart
                  value={pilotMetrics.candidatesRegistered}
                  max={pilotMetrics.candidateTarget}
                  label="Candidates Onboarded"
                  sublabel="target"
                />
                <DonutProgressChart
                  value={pilotMetrics.employersActive}
                  max={pilotMetrics.employerTarget}
                  label="Active Employers"
                  sublabel="target"
                  colorClass="stroke-verified-600 dark:stroke-teal-400"
                />
              </div>
              <div className="mt-6">
                <SimpleBarChart
                  data={[
                    { label: 'Candidates Registered', value: pilotMetrics.candidatesRegistered, target: 100 },
                    { label: 'Uploaded Work Evidence', value: pilotMetrics.candidatesWithEvidence, target: 100 },
                    { label: 'Verified Badges Earned', value: pilotMetrics.candidatesVerified, target: 100 },
                    { label: 'Shortlists & Engagements', value: pilotMetrics.totalShortlists },
                    { label: 'Confirmed Hires', value: pilotMetrics.confirmedHires }
                  ]}
                />
              </div>
            </Card>

            <Card title="Supply by Trade Family &amp; AI Pilot Digest">
              <SimpleBarChart
                data={Object.entries(pilotMetrics.tradeBreakdown).map(([k, v]) => ({
                  label: TRADE_META[k as TradeFamily]?.label || k,
                  value: v,
                  color: 'bg-verified-600 dark:bg-teal-400'
                }))}
              />

              <div className="mt-6 rounded-xl border border-cobalt-100 bg-cobalt-50/40 p-4 dark:border-sky-900 dark:bg-sky-950/30">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-cobalt-700 dark:text-sky-300">
                    <Sparkles className="h-4 w-4" /> AI Pilot Bottleneck Digest
                  </span>
                  <Button size="sm" variant="secondary" loading={digestLoading} onClick={handleLoadDigest}>
                    Analyze Pilot Health
                  </Button>
                </div>
                {digest && (
                  <div className="mt-3 text-xs">
                    <p className="font-bold text-slate-900 dark:text-white">{digest.headline}</p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-600 dark:text-slate-300">
                      {digest.recommendations.map((rec) => (
                        <li key={rec}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: Human Approval Queues */}
      {tab === 'approvals' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title={`Pending Employers (${pendingApprovals.pendingEmployers.length})`}>
              {pendingApprovals.pendingEmployers.length === 0 ? (
                <EmptyState title="No Pending Employers" description="New employer applications appear here for verification." />
              ) : (
                <div className="space-y-3">
                  {pendingApprovals.pendingEmployers.map((c) => (
                    <div key={c.companyId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <p className="font-display text-sm font-bold">{c.companyName}</p>
                      <p className="text-xs text-slate-500">
                        {c.companyType} • {c.country} • Tier: {c.subscriptionTier}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="verified"
                          loading={busy}
                          onClick={() =>
                            runAction(
                              () => api.reviewCompany(token!, c.companyId, 'VERIFIED', c.subscriptionTier === 'PILOT').then(() => undefined),
                              'Employer Verified'
                            )
                          }
                        >
                          Verify{c.subscriptionTier === 'PILOT' ? ' & Activate Pilot' : ''}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          loading={busy}
                          onClick={() =>
                            runAction(() => api.reviewCompany(token!, c.companyId, 'REJECTED').then(() => undefined), 'Employer Rejected')
                          }
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card title={`Pending Assessors (${pendingApprovals.pendingAssessors.length})`}>
              {pendingApprovals.pendingAssessors.length === 0 ? (
                <EmptyState title="No Pending Assessors" description="Assessor & Training Provider applications appear here." />
              ) : (
                <div className="space-y-3">
                  {pendingApprovals.pendingAssessors.map((u) => (
                    <div key={u.userId} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <div>
                        <p className="font-bold text-sm">{u.fullName}</p>
                        <p className="text-xs text-slate-500">{u.email} • {u.country}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="verified"
                          loading={busy}
                          onClick={() => runAction(() => api.reviewUser(token!, u.userId, 'ACTIVE').then(() => undefined), 'Assessor Activated')}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          loading={busy}
                          onClick={() => runAction(() => api.reviewUser(token!, u.userId, 'SUSPENDED').then(() => undefined), 'Account Suspended')}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card title={`Level-3 Cert Approvals (${pendingApprovals.pendingLevel3Certs.length})`}>
              {pendingApprovals.pendingLevel3Certs.length === 0 ? (
                <EmptyState title="No Level-3 Audits Pending" description="Master/NDT level passes appear here for final Admin sign-off." />
              ) : (
                <div className="space-y-3">
                  {pendingApprovals.pendingLevel3Certs.map((a) => (
                    <div key={a.assessmentId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <p className="font-mono text-xs font-bold">{a.assessmentId} • Score: {a.totalScore}% (Safety {a.safetyScore}%)</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{a.remarks}</p>
                      <div className="mt-3 flex gap-2">
                        <Button
                          size="sm"
                          variant="verified"
                          loading={busy}
                          onClick={() => runAction(() => api.approveLevel3Cert(token!, a.assessmentId, true).then(() => undefined), 'Level-3 Badge Issued')}
                        >
                          Approve &amp; Issue
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          loading={busy}
                          onClick={() => runAction(() => api.approveLevel3Cert(token!, a.assessmentId, false, 'Failed secondary audit').then(() => undefined), 'Level-3 Declined')}
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card title={`Hire &amp; Payment Approvals (${pendingApprovals.pendingHires.length + pendingApprovals.pendingPayments.length})`}>
              <div className="space-y-3">
                {pendingApprovals.pendingHires.map((h) => (
                  <div key={h.engagementId} className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 dark:border-amber-900 dark:bg-amber-950/30">
                    <p className="text-xs font-bold">Hire Pending Approval: {h.roleTitle}</p>
                    <p className="font-mono text-xs text-slate-500">
                      {h.engagementId} • Success Fee: {activeCurrencySymbol}{Number(h.successFeeAmount).toFixed(2)} {activeCurrencyCode}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        variant="verified"
                        loading={busy}
                        onClick={() => runAction(() => api.approveHire(token!, h.engagementId, true).then(() => undefined), 'Hire Confirmed & Invoiced')}
                      >
                        Approve Hire &amp; Invoice
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={busy}
                        onClick={() => runAction(() => api.approveHire(token!, h.engagementId, false).then(() => undefined), 'Hire Returned')}
                      >
                        Return
                      </Button>
                    </div>
                  </div>
                ))}

                {pendingApprovals.pendingPayments.map((inv) => (
                  <div key={inv.invoiceId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex justify-between">
                      <span className="font-mono text-xs font-bold">{inv.invoiceId}</span>
                      <StatusBadge status={inv.status} />
                    </div>
                    <p className="mt-1 text-xs">{inv.description} — <strong>{activeCurrencySymbol}{Number(inv.totalAmount).toFixed(2)} {inv.currency}</strong></p>
                    {inv.paymentReference && <p className="font-mono text-[11px] text-cobalt-600">Ref: {inv.paymentReference}</p>}
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        variant="verified"
                        loading={busy}
                        onClick={() => runAction(() => api.approvePayment(token!, inv.invoiceId).then(() => undefined), 'Payment Reconciled as PAID')}
                      >
                        Confirm Paid
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleVoidInvoice(inv.invoiceId)}>
                        Void
                      </Button>
                    </div>
                  </div>
                ))}

                {pendingApprovals.pendingHires.length === 0 && pendingApprovals.pendingPayments.length === 0 && (
                  <EmptyState title="All Hires & Payments Reconciled" description="Confirmed hires and submitted payment references appear here." />
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: Operations (Users, Tasks, Support/Leads, Comms) */}
      {tab === 'operations' && (
        <div className="mt-6 space-y-6">
          <Card title="User Directory &amp; Customer Communication">
            <DataTable
              rows={data.users}
              searchPlaceholder="Search users by name, email, or role..."
              columns={[
                {
                  key: 'user',
                  header: 'User',
                  render: (u) => (
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{u.fullName}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  )
                },
                { key: 'role', header: 'Role', sortValue: (u) => u.role, render: (u) => <StatusBadge status={u.role} /> },
                { key: 'status', header: 'Status', sortValue: (u) => u.status, render: (u) => <StatusBadge status={u.status} /> },
                {
                  key: 'actions',
                  header: 'Controls',
                  render: (u) => (
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setMsgTarget({ userId: u.userId, fullName: u.fullName })}
                        icon={<Mail className="h-3.5 w-3.5" />}
                      >
                        Message
                      </Button>
                      {u.role !== 'ADMIN' && (
                        <Button
                          size="sm"
                          variant={u.status === 'ACTIVE' ? 'danger' : 'verified'}
                          onClick={() =>
                            runAction(
                              () => api.reviewUser(token!, u.userId, u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE').then(() => undefined),
                              'User Status Updated'
                            )
                          }
                        >
                          {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </Button>
                      )}
                    </div>
                  )
                }
              ]}
            />
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Task Allocation &amp; Tracking">
              <form onSubmit={handleCreateTask} className="mb-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="New operational task title..."
                  className="h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <select
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                  aria-label="Assign task to"
                  className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="">Unassigned</option>
                  {data.users
                    .filter((u) => u.role === 'ASSESSOR' || u.role === 'ADMIN')
                    .map((u) => (
                      <option key={u.userId} value={u.userId}>
                        {u.fullName} ({u.role})
                      </option>
                    ))}
                </select>
                <Button type="submit" size="md" loading={busy}>
                  Assign
                </Button>
              </form>
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {data.tasks.map((t) => (
                  <div key={t.taskId} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                    <div>
                      <p className="font-semibold">{t.title}</p>
                      <p className="text-slate-500">{t.taskType} • Due {t.dueDate?.slice(0, 10)}</p>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Leads &amp; Support Tickets">
              <div className="max-h-80 space-y-2.5 overflow-y-auto">
                {data.supportAndLeads.length === 0 ? (
                  <EmptyState title="No Leads or Tickets" description="Public inquiries and user tickets appear here." />
                ) : (
                  data.supportAndLeads.map((t) => (
                    <div key={t.ticketId} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold">{t.recordType} • {t.email}</span>
                        <StatusBadge status={t.status} />
                      </div>
                      <p className="mt-1 font-semibold">{t.subject}</p>
                      <p className="mt-0.5 text-slate-500">{t.message}</p>
                      {t.status !== 'RESOLVED' && (
                        <div className="mt-2 flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => runAction(() => api.updateSupportTicket(token!, t.ticketId, 'IN_PROGRESS').then(() => undefined), 'Ticket Updated')}
                          >
                            In Progress
                          </Button>
                          <Button
                            size="sm"
                            variant="verified"
                            onClick={() => runAction(() => api.updateSupportTicket(token!, t.ticketId, 'RESOLVED').then(() => undefined), 'Ticket Resolved')}
                          >
                            Resolve
                          </Button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 4: Catalog & Document Management */}
      {tab === 'catalog' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Card title={`Add / Update Skill Taxonomy Rubric (${activeCurrencyCode})`}>
              <form onSubmit={handleSaveSkill} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormInput label="Skill Code" required value={skCode} onChange={(e) => setSkCode(e.target.value)} placeholder="WLD-FLUX-4G" />
                  <FormSelect label="Trade Family" value={skTrade} onChange={(e) => setSkTrade(e.target.value as TradeFamily)}>
                    {Object.entries(TRADE_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.short}
                      </option>
                    ))}
                  </FormSelect>
                </div>
                <FormInput label="Skill Title" required value={skTitle} onChange={(e) => setSkTitle(e.target.value)} />
                <FormTextarea label="Description" rows={2} value={skDesc} onChange={(e) => setSkDesc(e.target.value)} />
                <div className="grid grid-cols-4 gap-2">
                  <FormInput label={`L1 (${activeCurrencySymbol})`} type="number" value={skFeeL1} onChange={(e) => setSkFeeL1(Number(e.target.value))} />
                  <FormInput label={`L2 (${activeCurrencySymbol})`} type="number" value={skFeeL2} onChange={(e) => setSkFeeL2(Number(e.target.value))} />
                  <FormInput label={`L3 (${activeCurrencySymbol})`} type="number" value={skFeeL3} onChange={(e) => setSkFeeL3(Number(e.target.value))} />
                  <FormInput label="Months" type="number" value={skMonths} onChange={(e) => setSkMonths(Number(e.target.value))} />
                </div>
                <Button type="submit" loading={busy} icon={<Plus className="h-4 w-4" />}>
                  Save Skill Catalog Item
                </Button>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card title="Drive Document Management Registry" subtitle="All uploaded work proof & compliance files">
              <DataTable
                rows={data.evidenceRegistry}
                searchPlaceholder="Search evidence documents..."
                columns={[
                  {
                    key: 'title',
                    header: 'Document',
                    render: (ev) => (
                      <div>
                        <p className="font-semibold">{ev.title}</p>
                        <p className="font-mono text-[11px] text-slate-500">{ev.evidenceId} • {ev.evidenceType}</p>
                      </div>
                    )
                  },
                  { key: 'status', header: 'Status', render: (ev) => <StatusBadge status={ev.verificationStatus} /> },
                  {
                    key: 'view',
                    header: 'Preview',
                    render: (ev) => (
                      <Button size="sm" variant="secondary" onClick={() => handlePreviewEvidence(ev.evidenceId, ev.title)} icon={<Eye className="h-3.5 w-3.5" />}>
                        View
                      </Button>
                    )
                  }
                ]}
              />
            </Card>
          </div>
        </div>
      )}

      {/* TAB 5: Revenue & Expenses P&L */}
      {tab === 'finance' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <Card title={`Deterministic P&L Ledger (${activeCurrencyCode})`} className="lg:col-span-6">
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt>Subscription Revenue (Paid)</dt>
                  <dd className="font-mono font-semibold">{activeCurrencySymbol}{financialSummary.revenueByType.SUBSCRIPTION.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Assessment Fee Revenue (Paid)</dt>
                  <dd className="font-mono font-semibold">{activeCurrencySymbol}{financialSummary.revenueByType.ASSESSMENT.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Hiring Success Revenue (Paid)</dt>
                  <dd className="font-mono font-semibold">{activeCurrencySymbol}{financialSummary.revenueByType.HIRING_SUCCESS.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between border-t pt-2 font-bold dark:border-slate-800">
                  <dt>Total Collected Revenue</dt>
                  <dd className="font-mono text-verified-600">{activeCurrencySymbol}{financialSummary.collectedRevenue.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between text-amber-600">
                  <dt>Outstanding Receivables</dt>
                  <dd className="font-mono">{activeCurrencySymbol}{financialSummary.outstandingReceivables.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between text-red-600">
                  <dt>Total Operating Expenses</dt>
                  <dd className="font-mono">-{activeCurrencySymbol}{financialSummary.totalExpenses.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between border-t-2 border-cobalt-600 pt-2 text-base font-extrabold dark:border-sky-400">
                  <dt>Net Operating Balance</dt>
                  <dd className="font-mono">{activeCurrencySymbol}{financialSummary.netOperatingBalance.toFixed(2)} {activeCurrencyCode}</dd>
                </div>
              </dl>
            </Card>

            <Card title={`Record Operating Expense (${activeCurrencyCode})`} className="lg:col-span-6">
              <form onSubmit={handleRecordExpense} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormSelect
                    label="Category"
                    value={expCat}
                    onChange={(e) => setExpCat(e.target.value as ExpenseRecord['category'])}
                  >
                    <option value="ASSESSOR_PAYOUT">Assessor Payout</option>
                    <option value="MARKETING">Marketing &amp; Growth</option>
                    <option value="OPERATIONS">Operations</option>
                    <option value="SOFTWARE_OTHER">Other</option>
                  </FormSelect>
                  <FormInput
                    label={`Amount (${activeCurrencyCode})`}
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                  />
                </div>
                <FormInput label="Vendor / Payee" value={expVendor} onChange={(e) => setExpVendor(e.target.value)} />
                <FormInput label="Description" required value={expDesc} onChange={(e) => setExpDesc(e.target.value)} />
                <Button type="submit" loading={busy}>
                  Log Expense
                </Button>
              </form>
            </Card>
          </div>

          <Card title={`All Invoices Ledger (${activeCurrencyCode})`}>
            <DataTable
              rows={data.invoices}
              searchPlaceholder="Search invoice ID or description..."
              columns={[
                { key: 'id', header: 'Invoice', render: (i) => <span className="font-mono text-xs font-bold">{i.invoiceId}</span> },
                { key: 'desc', header: 'Description', render: (i) => <span className="text-xs">{i.description}</span> },
                { key: 'total', header: 'Total', render: (i) => <span className="font-mono text-xs font-bold">{activeCurrencySymbol}{Number(i.totalAmount).toFixed(2)} {i.currency}</span> },
                { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
                {
                  key: 'pdf',
                  header: 'PDF',
                  render: (i) =>
                    i.drivePdfId ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          const res = await api.getInvoicePdf(token!, i.invoiceId);
                          const a = document.createElement('a');
                          a.href = res.base64Data;
                          a.download = res.fileName;
                          a.click();
                        }}
                        icon={<Download className="h-3.5 w-3.5" />}
                      >
                        PDF
                      </Button>
                    ) : null
                }
              ]}
            />
          </Card>
        </div>
      )}

      {/* TAB 6: Marketing Campaigns */}
      {tab === 'campaigns' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Card title="Create Email Campaign" action={<Megaphone className="h-5 w-5 text-cobalt-600 dark:text-sky-400" />}>
              <form onSubmit={handleCreateCampaign} className="space-y-3">
                <FormInput label="Campaign Name" required value={cmpName} onChange={(e) => setCmpName(e.target.value)} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormSelect label="Target Segment" value={cmpSegment} onChange={(e) => setCmpSegment(e.target.value)}>
                    <option value="ALL">All Opted-In Users</option>
                    <option value="CANDIDATE">Candidates</option>
                    <option value="EMPLOYER">Employers</option>
                    <option value="ASSESSOR">Assessors</option>
                  </FormSelect>
                  <FormInput label="UTM Tag" value={cmpUtm} onChange={(e) => setCmpUtm(e.target.value)} />
                </div>
                <FormInput label="Email Subject" required value={cmpSubject} onChange={(e) => setCmpSubject(e.target.value)} />
                <FormTextarea label="Message Body" rows={4} required value={cmpBody} onChange={(e) => setCmpBody(e.target.value)} />
                <Button type="submit" loading={busy}>
                  Save Campaign Draft
                </Button>
              </form>
            </Card>
          </div>
          <div className="lg:col-span-7">
            <Card title="Campaign History &amp; Dispatch" subtitle="Respects Gmail 40/day batch quota safeguard">
              {data.campaigns.length === 0 ? (
                <EmptyState title="No Campaigns" description="Create a segmented campaign to communicate with opted-in users." />
              ) : (
                <div className="space-y-3">
                  {data.campaigns.map((c) => (
                    <div key={c.campaignId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">{c.name}</span>
                          <StatusBadge status={c.status} />
                        </div>
                        <p className="text-xs text-slate-500">
                          Segment: {c.segmentRole} • UTM: {c.utmTag} • Sent: {c.sentCount}
                        </p>
                      </div>
                      {c.status === 'DRAFT' && (
                        <Button size="sm" onClick={() => handleDispatchCampaign(c.campaignId, c.name)} icon={<Play className="h-3.5 w-3.5" />}>
                          Dispatch Now
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 7: Platform Currency, System Automation, Audit Logs & Backups */}
      {tab === 'system' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Dedicated Platform Currency Setting Card */}
            <Card
              title="Platform Operating Currency"
              subtitle="Authoritative currency used across all public pricing, invoices, and fee tables"
              action={<Coins className="h-5 w-5 text-cobalt-600 dark:text-sky-400" />}
            >
              <form onSubmit={handleUpdatePlatformCurrency} className="space-y-4">
                <FormSelect
                  label="Select Active Currency"
                  value={selectedCurrencyCode}
                  onChange={(e) => setSelectedCurrencyCode(e.target.value)}
                >
                  <option value="USD">USD — US Dollar ($)</option>
                  <option value="EUR">EUR — Euro (€)</option>
                  <option value="GBP">GBP — British Pound (£)</option>
                  <option value="CAD">CAD — Canadian Dollar (C$)</option>
                  <option value="AUD">AUD — Australian Dollar (A$)</option>
                  <option value="SGD">SGD — Singapore Dollar (S$)</option>
                  <option value="AED">AED — UAE Dirham (AED)</option>
                </FormSelect>
                <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900">
                  <p className="text-slate-600 dark:text-slate-300">
                    Current active currency: <strong className="font-mono text-cobalt-600 dark:text-sky-400">{activeCurrencyCode} ({activeCurrencySymbol})</strong>
                  </p>
                  <p className="mt-1 text-slate-500">
                    Switching currency updates all public pricing displays, assessment tiers, invoices, and ledger reports immediately.
                  </p>
                </div>
                <Button type="submit" loading={updatingCurrency} icon={<CheckCircle2 className="h-4 w-4" />}>
                  Save Platform Currency
                </Button>
              </form>
            </Card>

            <Card title="Scheduled Triggers &amp; Backups" subtitle={`Active Apps Script Triggers: ${data.triggerCount}`}>
              <div className="flex flex-wrap gap-3">
                <Button
                  loading={busy}
                  onClick={() => runAction(() => api.installAutomationTriggers(token!).then(() => undefined), 'Daily & Weekly Triggers Verified')}
                  icon={<Activity className="h-4 w-4" />}
                >
                  Install / Verify Triggers
                </Button>
                <Button
                  variant="secondary"
                  loading={busy}
                  onClick={() => runAction(() => api.runDatabaseBackup(token!).then(() => undefined), 'Drive Snapshot Backup Created')}
                  icon={<DatabaseBackup className="h-4 w-4" />}
                >
                  Run Manual DB Backup
                </Button>
              </div>
            </Card>
          </div>

          <Card title="Automation Health Monitor">
            <DataTable
              rows={data.automationLogs}
              searchPlaceholder="Filter automation runs..."
              columns={[
                { key: 'job', header: 'Job', render: (l) => <span className="font-mono text-xs font-bold">{l.jobName}</span> },
                { key: 'status', header: 'Status', render: (l) => <StatusBadge status={l.status} /> },
                { key: 'count', header: 'Processed', render: (l) => <span className="font-mono text-xs">{l.processedCount}</span> },
                { key: 'err', header: 'Message', render: (l) => <span className="text-xs text-slate-500">{l.errorMessage || 'OK'}</span> },
                { key: 'ranAt', header: 'Timestamp', render: (l) => <span className="font-mono text-[11px]">{l.ranAt.slice(0, 19)}</span> }
              ]}
            />
          </Card>

          <Card title="Immutable Security &amp; Governance Audit Trail">
            <DataTable
              rows={data.auditLogs}
              searchPlaceholder="Filter audit actions..."
              columns={[
                { key: 'time', header: 'Time (UTC)', render: (a) => <span className="font-mono text-[11px]">{a.timestamp.slice(0, 19)}</span> },
                { key: 'actor', header: 'Actor', render: (a) => <span className="font-mono text-xs">{a.actorRole} ({a.actorUserId})</span> },
                { key: 'action', header: 'Action', render: (a) => <StatusBadge status={a.action} /> },
                { key: 'target', header: 'Target', render: (a) => <span className="font-mono text-xs">{a.targetType} {a.targetId}</span> }
              ]}
            />
          </Card>
        </div>
      )}

      {/* Direct Customer Message Modal */}
      <Modal
        open={Boolean(msgTarget)}
        onClose={() => setMsgTarget(null)}
        title={`Message ${msgTarget?.fullName || 'User'}`}
        subtitle="Sends Gmail + In-App Notification and records in CommunicationLogs"
      >
        <form onSubmit={handleSendCustomerMsg} className="space-y-4">
          <FormInput label="Subject" required value={msgSubject} onChange={(e) => setMsgSubject(e.target.value)} />
          <FormTextarea label="Message" rows={4} required value={msgBody} onChange={(e) => setMsgBody(e.target.value)} />
          <Button type="submit" loading={busy} className="w-full" icon={<CheckCircle2 className="h-4 w-4" />}>
            Send Customer Message
          </Button>
        </form>
      </Modal>

      {/* Evidence Preview Modal */}
      <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={previewDoc?.title || 'Document'} maxWidth="max-w-3xl">
        {previewDoc &&
          (previewDoc.mimeType === 'application/pdf' ? (
            <iframe title={previewDoc.title} src={previewDoc.base64Data} className="h-[65vh] w-full rounded-xl border" />
          ) : (
            <img src={previewDoc.base64Data} alt={previewDoc.title} className="mx-auto max-h-[65vh] rounded-xl object-contain" />
          ))}
      </Modal>
    </AppShellLayout>
  );
};
