import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Copy,
  FileCheck2,
  Lock,
  MapPin,
  Printer,
  Search,
  ShieldCheck,
  Star
} from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { Button, Card, EmptyState, SkeletonBlock, StatusBadge } from '../components/UI';
import { PassportQrSvg } from '../components/Visuals';
import { TRADE_META } from '../config/constants';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { PublicPassportVerification } from '../types';

export const VerifyPassportPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [inputCode, setInputCode] = useState(code || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicPassportVerification | null>(null);

  const runLookup = useCallback(async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await api.verifyPassportPublic(clean);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify passport code.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (code) {
      setInputCode(code);
      runLookup(code);
    } else {
      setResult(null);
      setError(null);
    }
  }, [code, runLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputCode.trim().toUpperCase();
    if (!clean) return;
    navigate(`/verify/${encodeURIComponent(clean)}`);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast({ type: 'success', title: 'Verification Link Copied' });
    } catch {
      showToast({ type: 'info', title: 'Copy URL', message: window.location.href });
    }
  };

  return (
    <PublicLayout>
      <section className="no-print border-b border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-verified-50 px-3 py-1 text-xs font-bold text-verified-700 dark:bg-teal-950 dark:text-teal-300">
            <ShieldCheck className="h-4 w-4" />
            Tamper-Evident Public Credential Lookup
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Verify a ProofPort Work Passport
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Enter a candidate&apos;s <code className="font-mono font-bold">PP-XXXX-XXXX</code> code to inspect
            authenticated skill badges, rubric status, and active expiry dates.
          </p>

          <form onSubmit={handleSubmit} className="mx-auto mt-6 flex max-w-lg flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder="PP-XXXX-XXXX"
                aria-label="Passport verification code"
                className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 font-mono text-sm uppercase text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <Button type="submit" size="lg" loading={loading}>
              Verify Passport
            </Button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {loading && (
          <div className="space-y-4">
            <SkeletonBlock className="h-40" />
            <SkeletonBlock className="h-56" />
          </div>
        )}

        {!loading && error && (
          <EmptyState
            title="Verification Failed"
            description={error}
            icon={<Lock className="h-6 w-6 text-red-500" />}
          />
        )}

        {!loading && !error && !result && !code && (
          <EmptyState
            title="Enter a Verification Code Above"
            description="Workers share their PP-XXXX-XXXX code or QR link from their ProofPort dashboard. Zero login is required to verify authenticity."
            icon={<ShieldCheck className="h-6 w-6 text-cobalt-600 dark:text-sky-400" />}
          />
        )}

        {!loading && result && !result.publicConsent && (
          <EmptyState
            title={`Passport ${result.verificationCode} is Restricted`}
            description={result.message || 'This candidate has restricted public verification display.'}
            icon={<Lock className="h-6 w-6 text-amber-600" />}
          />
        )}

        {!loading && result && result.publicConsent && (
          <div className="print-card space-y-6">
            {/* Passport Identity Header */}
            <Card>
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <PassportQrSvg code={result.verificationCode} size={84} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-cobalt-700 dark:text-sky-400">
                        {result.verificationCode}
                      </span>
                      <StatusBadge status="VERIFIED" />
                      {result.availabilityStatus && <StatusBadge status={result.availabilityStatus} />}
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                      {result.displayName}
                    </h2>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{result.headline}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Trade:{' '}
                        <strong className="text-slate-800 dark:text-slate-200">
                          {result.primaryTrade ? TRADE_META[result.primaryTrade]?.label : ''}
                        </strong>
                      </span>
                      <span>• {result.yearsExperience} yrs experience</span>
                      {result.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {result.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="no-print flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={handleCopyUrl} icon={<Copy className="h-3.5 w-3.5" />}>
                    Copy Link
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => window.print()}
                    icon={<Printer className="h-3.5 w-3.5" />}
                  >
                    Print
                  </Button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
                <div>
                  <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {result.verifiedSkillCount || 0}
                  </p>
                  <p className="text-xs text-slate-500">Verified Skills</p>
                </div>
                <div>
                  <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {result.verifiedEvidence?.length || 0}
                  </p>
                  <p className="text-xs text-slate-500">Audited Evidence Items</p>
                </div>
                <div>
                  <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {result.overallRating ? `${result.overallRating} / 5` : '—'}
                  </p>
                  <p className="text-xs text-slate-500">Employer Rating</p>
                </div>
              </div>
            </Card>

            {/* Verified Skills */}
            <Card title="Verified Skill Badges &amp; Expiry Status" subtitle="Assessor-scored practical rubrics">
              {!result.verifiedSkills || result.verifiedSkills.length === 0 ? (
                <p className="text-sm text-slate-500">No verified badges issued yet on this passport.</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {result.verifiedSkills.map((sk) => (
                    <div
                      key={sk.recordId}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-cobalt-600 dark:text-sky-400">
                            {sk.skillCode} • Level {sk.verifiedLevel}
                          </span>
                          <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                            {sk.skillTitle}
                          </h3>
                        </div>
                        <StatusBadge status={sk.status} />
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700 dark:text-slate-300">
                          <Award className="h-3.5 w-3.5 text-verified-600" /> Rubric Score: {sk.rubricScore}%
                        </span>
                        <span>
                          Valid until: <strong className="font-mono">{sk.expiresAt ? sk.expiresAt.slice(0, 10) : '—'}</strong>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Audited Evidence Metadata & Employer Feedback */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Audited Evidence Summary" subtitle="Raw private files protected; metadata verified">
                {!result.verifiedEvidence || result.verifiedEvidence.length === 0 ? (
                  <p className="text-sm text-slate-500">No verified evidence metadata listed.</p>
                ) : (
                  <ul className="space-y-3">
                    {result.verifiedEvidence.map((ev) => (
                      <li key={ev.evidenceId} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-900/60">
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                            <FileCheck2 className="h-4 w-4 shrink-0 text-verified-600" />
                            <span className="truncate">{ev.title}</span>
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {ev.evidenceType} {ev.issuerName ? `• Issued by ${ev.issuerName}` : ''}
                          </p>
                        </div>
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-verified-600" />
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card title="Verified Employer Feedback" subtitle="Submitted exclusively on confirmed hires">
                {!result.feedback || result.feedback.length === 0 ? (
                  <p className="text-sm text-slate-500">No verified post-hire employer feedback recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {result.feedback.map((fb) => (
                      <div key={fb.feedbackId} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{fb.companyName}</span>
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-amber-600">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            Q:{fb.qualityScore} • S:{fb.safetyScore} • R:{fb.reliabilityScore}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{fb.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}
      </section>
    </PublicLayout>
  );
};
