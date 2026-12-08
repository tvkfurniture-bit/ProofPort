import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, CheckCheck, KeyRound, Lock, Shield, Ticket, UserPlus } from 'lucide-react';
import { AppShellLayout, PublicLayout } from '../components/Layout';
import {
  Button,
  Card,
  EmptyState,
  FormInput,
  FormSelect,
  FormTextarea,
  StatusBadge
} from '../components/UI';
import { TRADE_META } from '../config/constants';
import { dashboardPathForRole, useAuth } from '../context/AuthContext';
import { useTheme, type ThemePreference } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { SupportLeadRecord, TradeFamily, UserRole } from '../types';

// --- 1. Login Page ---
export const LoginPage: React.FC<{ adminMode?: boolean }> = ({ adminMode = false }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await login(email.trim(), password, adminMode);
      navigate(dashboardPathForRole(user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <Card
          title={adminMode ? 'Administrator Command Sign In' : 'Sign In to ProofPort'}
          subtitle={
            adminMode
              ? 'Restricted administrative governance portal'
              : 'Access your Work Passport, Employer Hub, or Assessor Workbench'
          }
          action={
            adminMode ? (
              <Shield className="h-5 w-5 text-cobalt-600 dark:text-sky-400" />
            ) : (
              <Lock className="h-5 w-5 text-slate-400" />
            )
          }
        >
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Email Address"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@organization.com"
            />
            <FormInput
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
            <Button type="submit" loading={loading} className="w-full" size="lg">
              {adminMode ? 'Sign In as Administrator' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            Security note: Session tokens are held strictly in memory (never saved to cookies or local browser storage).
            Refreshing the browser tab clears the active session.
          </p>

          {!adminMode && (
            <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <Link to="/register" className="font-semibold text-cobalt-600 hover:underline dark:text-sky-400">
                Create an account →
              </Link>
              <Link to="/admin-login" className="hover:underline">
                Admin Portal
              </Link>
            </div>
          )}
        </Card>
      </section>
    </PublicLayout>
  );
};

// --- 2. Register Page ---
export const RegisterPage: React.FC = () => {
  const [params] = useSearchParams();
  const { register } = useAuth();
  const navigate = useNavigate();

  const initialRoleParam = (params.get('role') || 'CANDIDATE').toUpperCase();
  const initialRole: Exclude<UserRole, 'ADMIN'> =
    initialRoleParam === 'EMPLOYER' || initialRoleParam === 'ASSESSOR' ? initialRoleParam : 'CANDIDATE';

  const initialTradeParam = (params.get('trade') || 'WELDER').toUpperCase() as TradeFamily;
  const initialTrade: TradeFamily = TRADE_META[initialTradeParam] ? initialTradeParam : 'WELDER';

  const [role, setRole] = useState<Exclude<UserRole, 'ADMIN'>>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [referralCodeUsed, setReferralCodeUsed] = useState((params.get('ref') || '').toUpperCase());
  const [marketingOptIn, setMarketingOptIn] = useState(true);

  // Candidate fields
  const [primaryTrade, setPrimaryTrade] = useState<TradeFamily>(initialTrade);
  const [headline, setHeadline] = useState('');
  const [yearsExperience, setYearsExperience] = useState(2);
  const [location, setLocation] = useState('');

  // Employer fields
  const [companyName, setCompanyName] = useState('');
  const [companyType, setCompanyType] = useState('STAFFING_AGENCY');
  const [registrationNo, setRegistrationNo] = useState('');
  const [subscriptionTier, setSubscriptionTier] = useState(
    (params.get('plan') || 'PILOT').toUpperCase()
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await register({
        role,
        fullName,
        email,
        password,
        phone,
        country,
        referralCodeUsed,
        marketingOptIn,
        primaryTrade,
        headline,
        yearsExperience,
        location: location || country,
        companyName,
        companyType,
        registrationNo,
        subscriptionTier
      });

      if (res.pendingApproval) {
        setPendingMessage(
          res.message || 'Your application was received and is awaiting Administrator approval.'
        );
      } else {
        navigate(dashboardPathForRole(res.user.role));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Card
          title="Create Your ProofPort Account"
          subtitle="Select your role in the Verified Skills & Work Passport Network"
          action={<UserPlus className="h-5 w-5 text-cobalt-600 dark:text-sky-400" />}
        >
          {pendingMessage ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/40">
              <StatusBadge status="PENDING" />
              <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                Application Submitted for Verification
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{pendingMessage}</p>
              <div className="mt-5 flex gap-3">
                <Link to="/login">
                  <Button>Go to Sign In</Button>
                </Link>
                <Link to="/">
                  <Button variant="secondary">Return Home</Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Role Tabs */}
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">Account Role</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'CANDIDATE', label: 'Worker / Candidate' },
                    { key: 'EMPLOYER', label: 'Employer / Agency' },
                    { key: 'ASSESSOR', label: 'Assessor / Trainer' }
                  ].map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => setRole(r.key as typeof role)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                        role === r.key
                          ? 'border-cobalt-600 bg-cobalt-50 text-cobalt-700 dark:border-sky-400 dark:bg-sky-950 dark:text-sky-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                  label="Full Name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full legal name"
                />
                <FormInput
                  label="Email Address"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                />
                <FormInput
                  label="Password"
                  type="password"
                  required
                  minLength={8}
                  helper="Min 8 chars, include letters & numbers"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <FormInput
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 000 0000"
                />
                <FormInput
                  label="Country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. UAE, USA, UK, Singapore"
                />
                <FormInput
                  label="Referral / Partner Code (Optional)"
                  value={referralCodeUsed}
                  onChange={(e) => setReferralCodeUsed(e.target.value.toUpperCase())}
                  placeholder="REF-XXXXXX"
                />
              </div>

              {role === 'CANDIDATE' && (
                <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50 sm:grid-cols-2">
                  <FormSelect
                    label="Primary Trade Family"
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
                    label="Years of Experience"
                    type="number"
                    min={0}
                    max={60}
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(Number(e.target.value))}
                  />
                  <FormInput
                    label="Work Headline"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. 6G SMAW/GTAW Pipe Welder"
                  />
                  <FormInput
                    label="Current City / Region"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Houston, TX / Dubai"
                  />
                </div>
              )}

              {role === 'EMPLOYER' && (
                <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50 sm:grid-cols-2">
                  <FormInput
                    label="Company Name"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Apex Industrial Staffing"
                  />
                  <FormSelect
                    label="Organization Type"
                    value={companyType}
                    onChange={(e) => setCompanyType(e.target.value)}
                  >
                    <option value="STAFFING_AGENCY">Staffing Agency</option>
                    <option value="INDUSTRIAL_CONTRACTOR">Industrial Contractor</option>
                    <option value="EMPLOYER">Direct Technical Employer</option>
                    <option value="TRAINING_PROVIDER">Training Provider</option>
                  </FormSelect>
                  <FormInput
                    label="Business Registration / Tax ID"
                    value={registrationNo}
                    onChange={(e) => setRegistrationNo(e.target.value)}
                    placeholder="Optional verification ID"
                  />
                  <FormSelect
                    label="Initial Subscription Tier"
                    value={subscriptionTier}
                    onChange={(e) => setSubscriptionTier(e.target.value)}
                  >
                    <option value="PILOT">Pilot Partner ($0 / 90 days)</option>
                    <option value="GROWTH">Agency Pro ($199 / 30 days)</option>
                    <option value="ENTERPRISE">Contractor Enterprise ($499 / 30 days)</option>
                  </FormSelect>
                </div>
              )}

              {role === 'ASSESSOR' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  Assessor &amp; Training Provider accounts undergo Administrator credential review before accessing
                  rubric scoring tools.
                </div>
              )}

              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span>Receive automated certification alerts, match digests, and pilot updates.</span>
              </label>

              <Button type="submit" loading={loading} size="lg" className="w-full">
                {role === 'CANDIDATE' ? 'Activate Passport Now' : 'Submit Application'}
              </Button>

              <p className="text-center text-xs text-slate-500">
                Already registered?{' '}
                <Link to="/login" className="font-semibold text-cobalt-600 hover:underline dark:text-sky-400">
                  Sign in here
                </Link>
              </p>
            </form>
          )}
        </Card>
      </section>
    </PublicLayout>
  );
};

// --- 3. Notifications Center Page ---
export const NotificationsPage: React.FC = () => {
  const { notifications, refreshNotifications, markNotificationRead } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleMarkAll = async () => {
    setBusy(true);
    try {
      await markNotificationRead('ALL');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShellLayout title="Notification Center" subtitle="Certification alerts, approvals, and workflow updates">
      <Card
        title="Your Notifications"
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => refreshNotifications()}>
              Refresh
            </Button>
            <Button size="sm" loading={busy} onClick={handleMarkAll} icon={<CheckCheck className="h-4 w-4" />}>
              Mark All Read
            </Button>
          </div>
        }
      >
        {notifications.length === 0 ? (
          <EmptyState
            title="All Caught Up"
            description="System alerts, assessment bookings, and billing updates will appear here."
            icon={<Bell className="h-6 w-6" />}
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.map((n) => {
              const unread = n.read === false || n.read === 'FALSE';
              return (
                <div key={n.notifId} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {unread && <span className="h-2 w-2 rounded-full bg-cobalt-600 dark:bg-sky-400" />}
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">{n.createdAt.slice(0, 19).replace('T', ' ')} UTC</p>
                  </div>
                  {unread && (
                    <Button variant="ghost" size="sm" onClick={() => markNotificationRead(n.notifId)}>
                      Mark read
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </AppShellLayout>
  );
};

// --- 4. Profile & Security Settings Page ---
export const AccountSettingsPage: React.FC = () => {
  const { user, token, updateLocalUser } = useAuth();
  const { preference, setPreference } = useTheme();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || '');
  const [marketingOptIn, setMarketingOptIn] = useState(Boolean(user?.marketingOptIn));
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingProfile(true);
    try {
      const res = await api.updateProfile(token, { fullName, phone, country, marketingOptIn });
      updateLocalUser(res.user);
      showToast({ type: 'success', title: 'Profile Saved' });
    } catch (err) {
      showToast({ type: 'error', title: 'Update Failed', message: err instanceof Error ? err.message : '' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setChangingPass(true);
    try {
      await api.changePassword(token, { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      showToast({ type: 'success', title: 'Password Updated', message: 'Other active sessions were revoked.' });
    } catch (err) {
      showToast({ type: 'error', title: 'Password Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <AppShellLayout title="Profile &amp; Security" subtitle="Manage personal details, appearance, and credentials">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Personal Information">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <FormInput label="Email" value={user?.email || ''} disabled />
            <FormInput label="Full Name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <FormInput label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <FormInput label="Country" value={country} onChange={(e) => setCountry(e.target.value)} />
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
              />
              <span>Opt in to automated email alerts and match digests</span>
            </label>
            <Button type="submit" loading={savingProfile}>
              Save Profile
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card title="Change Password" action={<KeyRound className="h-5 w-5 text-slate-400" />}>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <FormInput
                label="Current Password"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <FormInput
                label="New Password"
                type="password"
                required
                minLength={8}
                helper="At least 8 chars with letters & numbers"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button type="submit" loading={changingPass} variant="secondary">
                Update Password
              </Button>
            </form>
          </Card>

          <Card title="Appearance &amp; Referral Code">
            <FormSelect
              label="Interface Theme"
              value={preference}
              onChange={(e) => setPreference(e.target.value as ThemePreference)}
            >
              <option value="system">System Default</option>
              <option value="light">Light Theme</option>
              <option value="dark">Dark Theme</option>
            </FormSelect>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500">Your Referral Code</p>
              <p className="mt-1 font-mono text-sm font-bold text-cobalt-700 dark:text-sky-400">
                {user?.ownReferralCode}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </AppShellLayout>
  );
};

// --- 5. Authenticated Support & Disputes Page ---
export const SupportTicketsPage: React.FC = () => {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [tickets, setTickets] = useState<SupportLeadRecord[]>([]);
  const [recordType, setRecordType] = useState<'SUPPORT' | 'DISPUTE'>('SUPPORT');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = async () => {
    if (!token) return;
    try {
      const res = await api.getMyTickets(token);
      setTickets(res.tickets || []);
    } catch {
      // ignore initial error
    }
  };

  useEffect(() => {
    loadTickets();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    try {
      await api.submitSupportTicket(token, { recordType, subject, message });
      setSubject('');
      setMessage('');
      showToast({ type: 'success', title: 'Ticket Submitted' });
      await loadTickets();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', message: err instanceof Error ? err.message : '' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShellLayout title="Support &amp; Disputes" subtitle="Raise technical support or assessment review requests">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Card title="Open a Ticket" action={<Ticket className="h-5 w-5 text-cobalt-600 dark:text-sky-400" />}>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormSelect
                label="Category"
                value={recordType}
                onChange={(e) => setRecordType(e.target.value as 'SUPPORT' | 'DISPUTE')}
              >
                <option value="SUPPORT">Technical / Account Support</option>
                <option value="DISPUTE">Assessment / Billing Dispute</option>
              </FormSelect>
              <FormInput label="Subject" required value={subject} onChange={(e) => setSubject(e.target.value)} />
              <FormTextarea
                label="Details"
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <Button type="submit" loading={submitting} className="w-full">
                Submit Ticket
              </Button>
            </form>
          </Card>
        </div>
        <div className="lg:col-span-7">
          <Card title="Your Support History">
            {tickets.length === 0 ? (
              <EmptyState title="No Open Tickets" description="Any support or dispute tickets you submit will appear here." />
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div key={t.ticketId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">{t.ticketId}</span>
                      <StatusBadge status={t.status} />
                    </div>
                    <h4 className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">{t.subject}</h4>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t.message}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShellLayout>
  );
};
