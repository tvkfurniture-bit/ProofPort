import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  FileCheck2,
  ListTodo,
  Sparkles,
  Users,
  XCircle
} from 'lucide-react';
import { AppShellLayout } from '../components/Layout';
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  FormInput,
  FormTextarea,
  KpiCard,
  Modal,
  SkeletonBlock,
  StatusBadge
} from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { AssessmentRecord, AssessorWorkbenchBundle } from '../types';

type TabKey = 'assessments' | 'evidence' | 'tasks' | 'partner';

export const AssessorDashboard: React.FC = () => {
  const { token } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<TabKey>('assessments');
  const [data, setData] = useState<AssessorWorkbenchBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Schedule modal
  const [schedTarget, setSchedTarget] = useState<AssessmentRecord | null>(null);
  const [schedDate, setSchedDate] = useState('');

  // Rubric modal
  const [rubricTarget, setRubricTarget] = useState<AssessmentRecord | null>(null);
  const [practicalScore, setPracticalScore] = useState(85);
  const [safetyScore, setSafetyScore] = useState(90);
  const [docScore, setDocScore] = useState(80);
  const [remarks, setRemarks] = useState('');
  const [aiBullets, setAiBullets] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Evidence preview
  const [previewDoc, setPreviewDoc] = useState<{ title: string; mimeType: string; base64Data: string } | null>(null);

  const loadWorkbench = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await api.getAssessorWorkbench(token);
      setData(res);
    } catch (err) {
      showToast({ type: 'error', title: 'Workbench Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    loadWorkbench();
  }, [loadWorkbench]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !schedTarget || !schedDate) return;
    setBusy(true);
    try {
      await api.scheduleAssessment(token, {
        assessmentId: schedTarget.assessmentId,
        scheduledAt: new Date(schedDate).toISOString()
      });
      setSchedTarget(null);
      setSchedDate('');
      showToast({ type: 'success', title: 'Assessment Scheduled', message: 'Calendar invite sent.' });
      await loadWorkbench();
    } catch (err) {
      showToast({ type: 'error', title: 'Schedule Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleLoadAiBrief = async (passportId: string) => {
    if (!token) return;
    setAiLoading(true);
    try {
      const res = await api.aiSummarizeEvidenceBrief(token, passportId);
      setAiBullets(res.bullets || []);
    } catch (err) {
      showToast({ type: 'error', title: 'AI Brief Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmitRubric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !rubricTarget) return;
    setBusy(true);
    try {
      await api.submitRubric(token, {
        assessmentId: rubricTarget.assessmentId,
        practicalScore,
        safetyScore,
        docScore,
        remarks
      });
      setRubricTarget(null);
      setRemarks('');
      setAiBullets([]);
      showToast({
        type: 'success',
        title: 'Rubric Submitted',
        message:
          rubricTarget.requestedLevel >= 3
            ? 'Level-3 passes route to Admin for final approval.'
            : 'Badge & passport metrics updated.'
      });
      await loadWorkbench();
    } catch (err) {
      showToast({ type: 'error', title: 'Scoring Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setBusy(false);
    }
  };

  const handleReviewEvidence = async (evidenceId: string, title: string, decision: 'VERIFIED' | 'REJECTED') => {
    if (!token) return;
    if (decision === 'REJECTED') {
      const ok = await confirmAction({
        title: 'Reject Evidence Item?',
        message: `Mark "${title}" as REJECTED and notify the candidate?`,
        confirmLabel: 'Reject Evidence',
        danger: true
      });
      if (!ok) return;
    }

    setBusy(true);
    try {
      await api.reviewEvidence(token, { evidenceId, decision });
      showToast({ type: decision === 'VERIFIED' ? 'success' : 'info', title: `Evidence ${decision}` });
      await loadWorkbench();
    } catch (err) {
      showToast({ type: 'error', title: 'Review Failed', message: err instanceof Error ? err.message : '' });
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

  if (loading || !data) {
    return (
      <AppShellLayout title="Assessor Workbench" subtitle="Loading evaluation queues...">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
          </div>
          <SkeletonBlock className="h-72" />
        </div>
      </AppShellLayout>
    );
  }

  const pendingAssessments = data.assessments.filter((a) => ['PENDING', 'SCHEDULED'].includes(a.outcome));
  const pendingEvidence = data.evidenceQueue.filter((e) => e.verificationStatus === 'PENDING');
  const openTasks = data.tasks.filter((t) => t.status !== 'DONE');

  const compositePreview = Math.round(practicalScore * 0.5 + safetyScore * 0.3 + docScore * 0.2);
  const willPass = compositePreview >= 70 && safetyScore >= 70;

  const baseHref = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const partnerInviteUrl = `${baseHref}#/register?role=CANDIDATE&ref=${data.partnerStats.ownReferralCode}`;

  return (
    <AppShellLayout
      title="Assessor &amp; Training Partner Workbench"
      subtitle="Verify evidence, schedule practical evaluations, and score standardized trade rubrics"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Assessment Queue"
          value={pendingAssessments.length}
          hint={`${data.assessments.length} total assigned`}
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="amber"
        />
        <KpiCard
          label="Pending Evidence"
          value={pendingEvidence.length}
          hint="Drive docs awaiting audit"
          icon={<FileCheck2 className="h-5 w-5" />}
          tone="cobalt"
        />
        <KpiCard
          label="Open Ops Tasks"
          value={openTasks.length}
          hint={`${data.tasks.length} total tasks`}
          icon={<ListTodo className="h-5 w-5" />}
          tone="slate"
        />
        <KpiCard
          label="Partner Referrals"
          value={data.partnerStats.referredCandidates}
          hint={`Code: ${data.partnerStats.ownReferralCode}`}
          icon={<Users className="h-5 w-5" />}
          tone="verified"
        />
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { key: 'assessments', label: `Assessments (${data.assessments.length})` },
          { key: 'evidence', label: `Evidence Queue (${data.evidenceQueue.length})` },
          { key: 'tasks', label: `Tasks (${data.tasks.length})` },
          { key: 'partner', label: 'Partner Cohort Link' }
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

      {/* TAB 1: Assessments */}
      {tab === 'assessments' && (
        <div className="mt-6">
          <Card title="Practical Assessments Queue">
            <DataTable
              rows={data.assessments}
              searchPlaceholder="Search assessment ID, passport code, or skill..."
              columns={[
                {
                  key: 'id',
                  header: 'Assessment',
                  render: (a) => (
                    <div>
                      <p className="font-mono text-xs font-bold text-cobalt-700 dark:text-sky-400">
                        {a.assessmentId} • {a.verificationCode}
                      </p>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        {a.skillCode} — {a.skillTitle} (L{a.requestedLevel})
                      </p>
                    </div>
                  )
                },
                {
                  key: 'mode',
                  header: 'Schedule & Mode',
                  render: (a) => (
                    <div className="text-xs">
                      <p>{a.mode}</p>
                      <p className="font-mono text-slate-500">
                        {a.scheduledAt ? a.scheduledAt.slice(0, 16).replace('T', ' ') : 'Unscheduled'}
                      </p>
                    </div>
                  )
                },
                {
                  key: 'outcome',
                  header: 'Outcome / Score',
                  sortValue: (a) => a.outcome,
                  render: (a) => (
                    <div className="space-y-1">
                      <StatusBadge status={a.outcome} />
                      {a.totalScore > 0 && <p className="font-mono text-[11px]">Score: {a.totalScore}%</p>}
                    </div>
                  )
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (a) => (
                    <div className="flex flex-wrap gap-1.5">
                      {['PENDING', 'SCHEDULED'].includes(a.outcome) && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setSchedTarget(a)}
                            icon={<Calendar className="h-3.5 w-3.5" />}
                          >
                            Schedule
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => {
                              setRubricTarget(a);
                              setAiBullets([]);
                            }}
                          >
                            Score Rubric
                          </Button>
                        </>
                      )}
                    </div>
                  )
                }
              ]}
            />
          </Card>
        </div>
      )}

      {/* TAB 2: Evidence Queue */}
      {tab === 'evidence' && (
        <div className="mt-6">
          <Card title="Candidate Evidence Verification Queue">
            <DataTable
              rows={data.evidenceQueue}
              searchPlaceholder="Search evidence title or passport code..."
              columns={[
                {
                  key: 'title',
                  header: 'Evidence Item',
                  render: (e) => (
                    <div>
                      <p className="font-mono text-[11px] font-bold text-cobalt-600 dark:text-sky-400">
                        {e.verificationCode} • {e.evidenceType}
                      </p>
                      <p className="font-semibold text-slate-900 dark:text-white">{e.title}</p>
                      <p className="text-xs text-slate-500">{e.issuerName || 'Self-submitted'}</p>
                    </div>
                  )
                },
                {
                  key: 'status',
                  header: 'Status',
                  sortValue: (e) => e.verificationStatus,
                  render: (e) => <StatusBadge status={e.verificationStatus} />
                },
                {
                  key: 'actions',
                  header: 'Audit',
                  render: (e) => (
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePreviewEvidence(e.evidenceId, e.title)}
                        icon={<Eye className="h-3.5 w-3.5" />}
                      >
                        Inspect
                      </Button>
                      {e.verificationStatus === 'PENDING' && (
                        <>
                          <Button
                            size="sm"
                            variant="verified"
                            loading={busy}
                            onClick={() => handleReviewEvidence(e.evidenceId, e.title, 'VERIFIED')}
                            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          >
                            Verify
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            loading={busy}
                            onClick={() => handleReviewEvidence(e.evidenceId, e.title, 'REJECTED')}
                            icon={<XCircle className="h-3.5 w-3.5" />}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  )
                }
              ]}
            />
          </Card>
        </div>
      )}

      {/* TAB 3: Tasks */}
      {tab === 'tasks' && (
        <div className="mt-6">
          <Card title="Assigned Verification &amp; Operations Tasks">
            {data.tasks.length === 0 ? (
              <EmptyState title="No Tasks Assigned" description="Evidence uploads and assessment bookings automatically create tasks here." />
            ) : (
              <div className="space-y-3">
                {data.tasks.map((t) => (
                  <div key={t.taskId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold">{t.taskType}</span>
                        <StatusBadge status={t.status} />
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{t.title}</p>
                      <p className="text-xs text-slate-500">Due: {t.dueDate?.slice(0, 10)}</p>
                    </div>
                    <div className="flex gap-2">
                      {t.status === 'OPEN' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={async () => {
                            if (!token) return;
                            await api.updateAssessorTask(token, t.taskId, 'IN_PROGRESS');
                            loadWorkbench();
                          }}
                        >
                          Start
                        </Button>
                      )}
                      {t.status !== 'DONE' && (
                        <Button
                          size="sm"
                          variant="verified"
                          onClick={async () => {
                            if (!token) return;
                            await api.updateAssessorTask(token, t.taskId, 'DONE');
                            loadWorkbench();
                          }}
                        >
                          Mark Done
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

      {/* TAB 4: Training Partner Referral */}
      {tab === 'partner' && (
        <div className="mt-6">
          <Card title="Training Provider &amp; Assessor Referral Cohort">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Share your partner registration link with trainees to track cohort onboarding under code{' '}
              <strong className="font-mono">{data.partnerStats.ownReferralCode}</strong>.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
              <code className="flex-1 truncate font-mono text-xs">{partnerInviteUrl}</code>
              <Button
                size="sm"
                onClick={async () => {
                  await navigator.clipboard.writeText(partnerInviteUrl);
                  showToast({ type: 'success', title: 'Partner Link Copied' });
                }}
                icon={<Copy className="h-3.5 w-3.5" />}
              >
                Copy Partner Link
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Schedule Modal */}
      <Modal
        open={Boolean(schedTarget)}
        onClose={() => setSchedTarget(null)}
        title={`Schedule Practical Assessment (${schedTarget?.assessmentId || ''})`}
      >
        <form onSubmit={handleSchedule} className="space-y-4">
          <FormInput
            label="Assessment Date &amp; Time (Syncs Google Calendar)"
            type="datetime-local"
            required
            value={schedDate}
            onChange={(e) => setSchedDate(e.target.value)}
          />
          <Button type="submit" loading={busy} className="w-full">
            Confirm Slot &amp; Send Calendar Invite
          </Button>
        </form>
      </Modal>

      {/* Rubric Scoring Modal */}
      <Modal
        open={Boolean(rubricTarget)}
        onClose={() => setRubricTarget(null)}
        title={rubricTarget ? `Score Rubric: ${rubricTarget.skillCode} (L${rubricTarget.requestedLevel})` : 'Rubric'}
        subtitle={rubricTarget ? `Passport ${rubricTarget.verificationCode}` : ''}
        maxWidth="max-w-2xl"
      >
        {rubricTarget && (
          <form onSubmit={handleSubmitRubric} className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-900">
              <p className="font-bold text-slate-900 dark:text-white">Standard Criteria (Level {rubricTarget.requestedLevel})</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                {rubricTarget.requestedLevel === 1
                  ? rubricTarget.level1Criteria
                  : rubricTarget.requestedLevel === 2
                    ? rubricTarget.level2Criteria
                    : rubricTarget.level3Criteria}
              </p>
            </div>

            <div className="rounded-xl border border-cobalt-100 p-3.5 dark:border-sky-900">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-cobalt-700 dark:text-sky-300">
                  <Sparkles className="h-4 w-4" /> AI Pre-Review Evidence Brief
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  loading={aiLoading}
                  onClick={() => handleLoadAiBrief(rubricTarget.passportId)}
                >
                  Generate Brief
                </Button>
              </div>
              {aiBullets.length > 0 && (
                <ul className="mt-2.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                  {aiBullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <FormInput
                label="Practical (50%)"
                type="number"
                min={0}
                max={100}
                required
                value={practicalScore}
                onChange={(e) => setPracticalScore(Number(e.target.value))}
              />
              <FormInput
                label="Safety (30%, min 70)"
                type="number"
                min={0}
                max={100}
                required
                value={safetyScore}
                onChange={(e) => setSafetyScore(Number(e.target.value))}
              />
              <FormInput
                label="Docs (20%)"
                type="number"
                min={0}
                max={100}
                required
                value={docScore}
                onChange={(e) => setDocScore(Number(e.target.value))}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 text-xs dark:bg-slate-800">
              <span>
                Composite: <strong className="font-mono text-sm">{compositePreview}%</strong>
              </span>
              <StatusBadge status={willPass ? (rubricTarget.requestedLevel >= 3 ? 'PASS_PENDING_ADMIN' : 'PASSED') : 'FAILED'} />
            </div>

            <FormTextarea
              label="Assessor Remarks"
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Document test coupon findings, gauge measurements, or remediation notes..."
            />
            <Button type="submit" loading={busy} className="w-full">
              Finalize Rubric Evaluation
            </Button>
          </form>
        )}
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
