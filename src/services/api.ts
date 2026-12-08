import { APP_META, GAS_API_URL } from '../config/constants';
import type {
  AdminOverviewBundle,
  ApiResponse,
  AssessorWorkbenchBundle,
  CandidateDashboardBundle,
  CandidateSearchResult,
  EmployerFeedbackRecord,
  EmployerHubBundle,
  EngagementRecord,
  EvidenceRecord,
  ExpenseRecord,
  InvoiceRecord,
  NotificationRecord,
  PassportRecord,
  PublicPassportVerification,
  PublicPricingAndStats,
  SavedSearchRecord,
  SkillTaxonomyItem,
  SupportLeadRecord,
  TaskRecord,
  UserAccount,
  VerifiedSkillRecord
} from '../types';

export class ApiClientError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = 'ApiClientError';
  }
}

async function callGasApi<T>(
  action: string,
  data: Record<string, unknown> = {},
  token?: string | null
): Promise<T> {
  if (!GAS_API_URL) {
    throw new ApiClientError(
      'CONFIG_MISSING',
      'Backend API URL (VITE_GAS_API_URL) is not configured. Deploy backend/Code.gs as a Web App and configure VITE_GAS_API_URL.'
    );
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(GAS_API_URL, {
      method: 'POST',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action,
        token: token || undefined,
        data
      })
    });

    if (!response.ok) {
      throw new ApiClientError('HTTP_ERROR', `Server returned HTTP ${response.status}`);
    }

    const parsed = (await response.json()) as ApiResponse<T>;
    if (!parsed.ok) {
      throw new ApiClientError(
        parsed.error?.code || 'API_ERROR',
        parsed.error?.message || 'Request failed.'
      );
    }

    return parsed.data as T;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError('TIMEOUT', 'Request timed out after 30 seconds. Please try again.');
    }
    throw new ApiClientError(
      'NETWORK_ERROR',
      err instanceof Error ? err.message : 'Unable to reach ProofPort backend.'
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fileToBase64Payload(file: File): Promise<{ fileBase64: string; mimeType: string; size: number }> {
  if (!APP_META.allowedMimes.includes(file.type as (typeof APP_META.allowedMimes)[number])) {
    throw new ApiClientError('VALIDATION_ERROR', 'Only JPEG, PNG, and PDF files are allowed for direct upload.');
  }
  if (file.size <= 0 || file.size > APP_META.maxUploadBytes) {
    throw new ApiClientError(
      'VALIDATION_ERROR',
      'File exceeds the 5 MB limit. Use the large-packet Google Form link instead.'
    );
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new ApiClientError('FILE_READ_ERROR', 'Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  return {
    fileBase64: dataUrl,
    mimeType: file.type,
    size: file.size
  };
}

export const api = {
  // --- Public ---
  healthCheck: () => callGasApi<{ status: string; timestamp: string }>('health'),
  getPricingAndStats: () => callGasApi<PublicPricingAndStats>('public.getPricingAndStats'),
  getTaxonomy: () => callGasApi<{ taxonomy: SkillTaxonomyItem[] }>('public.getTaxonomy'),
  verifyPassportPublic: (verificationCode: string) =>
    callGasApi<PublicPassportVerification>('passport.verifyPublic', { verificationCode }),
  submitPublicLead: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    recordType?: 'LEAD' | 'SUPPORT';
    utmSource?: string;
  }) => callGasApi<{ ticketId: string; status: string }>('support.submitPublicLead', payload),

  // --- Auth & Shared ---
  register: (payload: Record<string, unknown>) =>
    callGasApi<{
      user: UserAccount;
      token: string | null;
      expiresAt: string | null;
      pendingApproval: boolean;
      message?: string;
    }>('auth.register', payload),
  login: (payload: { email: string; password: string; requireAdmin?: boolean }) =>
    callGasApi<{ user: UserAccount; token: string; expiresAt: string }>('auth.login', payload),
  logout: (token: string | null) => callGasApi<{ loggedOut: boolean }>('auth.logout', {}, token),
  getMe: (token: string) => callGasApi<{ user: UserAccount }>('auth.me', {}, token),
  updateProfile: (token: string, payload: { fullName?: string; phone?: string; country?: string; marketingOptIn?: boolean }) =>
    callGasApi<{ user: UserAccount }>('auth.updateProfile', payload, token),
  changePassword: (token: string, payload: { currentPassword: string; newPassword: string }) =>
    callGasApi<{ changed: boolean }>('auth.changePassword', payload, token),
  getMyNotifications: (token: string) =>
    callGasApi<{ notifications: NotificationRecord[] }>('notifications.getMine', {}, token),
  markNotificationRead: (token: string, notifId: string) =>
    callGasApi('notifications.markRead', { notifId }, token),
  submitSupportTicket: (token: string, payload: { subject: string; message: string; recordType?: 'SUPPORT' | 'DISPUTE' }) =>
    callGasApi<{ ticket: SupportLeadRecord }>('support.submit', payload, token),
  getMyTickets: (token: string) =>
    callGasApi<{ tickets: SupportLeadRecord[] }>('support.getMine', {}, token),
  getEvidenceFile: (token: string, evidenceId: string) =>
    callGasApi<{
      evidenceId: string;
      mode: 'EXTERNAL_URL' | 'INLINE_BASE64';
      externalFormRef?: string;
      fileName?: string;
      mimeType: string;
      base64Data?: string;
    }>('passport.getEvidenceFile', { evidenceId }, token),
  submitPaymentRef: (token: string, invoiceId: string, paymentReference: string) =>
    callGasApi<{ invoice: InvoiceRecord }>('billing.submitPaymentRef', { invoiceId, paymentReference }, token),
  getInvoicePdf: (token: string, invoiceId: string) =>
    callGasApi<{ invoiceId: string; fileName: string; mimeType: string; base64Data: string }>(
      'billing.getInvoicePdf',
      { invoiceId },
      token
    ),

  // --- Candidate ---
  getCandidateDashboard: (token: string) =>
    callGasApi<CandidateDashboardBundle>('passport.getMine', {}, token),
  updatePassport: (token: string, payload: Partial<PassportRecord>) =>
    callGasApi<{ passport: PassportRecord }>('passport.updateMine', payload as Record<string, unknown>, token),
  claimSkill: (token: string, payload: { skillId: string; claimedLevel: number; notes?: string }) =>
    callGasApi<{ skillRecord: VerifiedSkillRecord }>('passport.claimSkill', payload, token),
  uploadEvidence: (token: string, payload: Record<string, unknown>) =>
    callGasApi<{ evidence: EvidenceRecord }>('passport.uploadEvidence', payload, token),
  deleteEvidence: (token: string, evidenceId: string) =>
    callGasApi<{ deleted: boolean }>('passport.deleteEvidence', { evidenceId }, token),
  respondEngagement: (token: string, engagementId: string, accept: boolean) =>
    callGasApi<{ engagement: EngagementRecord }>('passport.respondEngagement', { engagementId, accept }, token),
  bookAssessment: (
    token: string,
    payload: { recordId: string; requestedLevel: number; mode: string; scheduledAt?: string; remarks?: string }
  ) => callGasApi<{ assessment: unknown; feeInvoiceId: string }>('assessment.book', payload, token),
  aiDraftCompetencies: (token: string, workNotes: string) =>
    callGasApi<{
      usedAi: boolean;
      fallbackReason?: string;
      notice: string;
      suggestions: Array<{
        skillId: string;
        skillCode: string;
        title: string;
        recommendedLevel: number;
        draftSummary: string;
      }>;
    }>('ai.draftCompetencies', { workNotes }, token),

  // --- Employer ---
  getEmployerHub: (token: string) => callGasApi<EmployerHubBundle>('employer.getHub', {}, token),
  searchCandidates: (token: string, filters: Record<string, unknown>) =>
    callGasApi<{ candidates: CandidateSearchResult[]; subscriptionActive: boolean; totalCount: number }>(
      'employer.searchCandidates',
      filters,
      token
    ),
  inspectPassport: (token: string, passportId: string) =>
    callGasApi<{
      passport: PassportRecord;
      displayName: string;
      contactUnsealed: boolean;
      contact: { email: string; phone: string };
      verifiedSkills: VerifiedSkillRecord[];
      verifiedEvidence: EvidenceRecord[];
      feedback: EmployerFeedbackRecord[];
    }>('employer.inspectPassport', { passportId }, token),
  saveSearch: (token: string, payload: { label: string; tradeFamily: string; minLevel: number; location: string; digestEnabled: boolean }) =>
    callGasApi<{ savedSearch: SavedSearchRecord }>('employer.saveSearch', payload, token),
  deleteSavedSearch: (token: string, searchId: string) =>
    callGasApi<{ deleted: boolean }>('employer.deleteSavedSearch', { searchId }, token),
  updateEngagement: (
    token: string,
    payload: { passportId: string; stage: string; roleTitle?: string; interviewDate?: string }
  ) => callGasApi<{ engagement: EngagementRecord }>('employer.updateEngagement', payload, token),
  confirmHire: (token: string, payload: { engagementId: string; roleTitle: string; agreedMonthlyRate: number }) =>
    callGasApi<{ engagement: EngagementRecord }>('employer.confirmHire', payload, token),
  submitEmployerFeedback: (
    token: string,
    payload: { engagementId: string; qualityScore: number; safetyScore: number; reliabilityScore: number; comment: string }
  ) => callGasApi<{ feedback: EmployerFeedbackRecord }>('employer.submitFeedback', payload, token),
  requestSubscription: (token: string, subscriptionTier: string) =>
    callGasApi<{ plan: unknown; invoice: InvoiceRecord | null }>(
      'employer.requestSubscription',
      { subscriptionTier },
      token
    ),
  aiTranslateEmployerQuery: (token: string, naturalQuery: string) =>
    callGasApi<{
      usedAi: boolean;
      fallbackReason?: string;
      filters: {
        tradeFamily: string;
        minLevel: number;
        availabilityStatus: string;
        location: string;
        query: string;
      };
    }>('ai.translateEmployerQuery', { naturalQuery }, token),

  // --- Assessor ---
  getAssessorWorkbench: (token: string) =>
    callGasApi<AssessorWorkbenchBundle>('assessor.getWorkbench', {}, token),
  reviewEvidence: (token: string, payload: { evidenceId: string; decision: 'VERIFIED' | 'REJECTED'; reason?: string }) =>
    callGasApi<{ evidence: EvidenceRecord }>('assessor.reviewEvidence', payload, token),
  scheduleAssessment: (token: string, payload: { assessmentId: string; scheduledAt: string }) =>
    callGasApi('assessor.scheduleAssessment', payload, token),
  submitRubric: (
    token: string,
    payload: { assessmentId: string; practicalScore: number; safetyScore: number; docScore: number; remarks?: string }
  ) => callGasApi('assessor.submitRubric', payload, token),
  updateAssessorTask: (token: string, taskId: string, status: TaskRecord['status']) =>
    callGasApi('assessor.updateTask', { taskId, status }, token),
  aiSummarizeEvidenceBrief: (token: string, passportId: string) =>
    callGasApi<{ usedAi: boolean; fallbackReason?: string; bullets: string[] }>(
      'ai.summarizeEvidenceBrief',
      { passportId },
      token
    ),

  // --- Admin ---
  getAdminOverview: (token: string) => callGasApi<AdminOverviewBundle>('admin.getOverview', {}, token),
  setPlatformCurrency: (token: string, currencyCode: string) =>
    callGasApi<{ platformCurrency: { code: string; symbol: string; name: string } }>('admin.setCurrency', { currencyCode }, token),
  reviewUser: (token: string, userId: string, status: 'ACTIVE' | 'SUSPENDED' | 'PENDING') =>
    callGasApi<{ user: UserAccount }>('admin.reviewUser', { userId, status }, token),
  reviewCompany: (token: string, companyId: string, decision: 'VERIFIED' | 'REJECTED', activatePilot = false) =>
    callGasApi('admin.reviewCompany', { companyId, decision, activatePilot }, token),
  approveLevel3Cert: (token: string, assessmentId: string, approve: boolean, reason?: string) =>
    callGasApi('admin.approveLevel3Cert', { assessmentId, approve, reason }, token),
  approveHire: (token: string, engagementId: string, approve: boolean) =>
    callGasApi('admin.approveHire', { engagementId, approve }, token),
  approvePayment: (token: string, invoiceId: string, paymentReference?: string) =>
    callGasApi<{ invoice: InvoiceRecord }>('admin.approvePayment', { invoiceId, paymentReference }, token),
  voidInvoice: (token: string, invoiceId: string) =>
    callGasApi<{ invoice: InvoiceRecord }>('admin.voidInvoice', { invoiceId }, token),
  recordExpense: (
    token: string,
    payload: { category: ExpenseRecord['category']; description: string; vendorOrPayee?: string; amount: number; incurredDate?: string }
  ) => callGasApi<{ expense: ExpenseRecord }>('admin.recordExpense', payload, token),
  saveSkillTaxonomy: (token: string, payload: Partial<SkillTaxonomyItem>) =>
    callGasApi<{ skill: SkillTaxonomyItem }>('admin.saveSkill', payload as Record<string, unknown>, token),
  createAdminTask: (token: string, payload: { title: string; taskType?: string; assignedToUserId?: string; dueDate?: string }) =>
    callGasApi('admin.createTask', payload, token),
  updateSupportTicket: (token: string, ticketId: string, status: SupportLeadRecord['status']) =>
    callGasApi('admin.updateTicket', { ticketId, status }, token),
  sendCustomerMessage: (token: string, payload: { userId: string; subject: string; message: string }) =>
    callGasApi('admin.sendCustomerMessage', payload, token),
  createCampaign: (
    token: string,
    payload: { name: string; segmentRole: string; subject: string; bodyHtml: string; utmTag?: string }
  ) => callGasApi('admin.createCampaign', payload, token),
  dispatchCampaign: (token: string, campaignId: string) =>
    callGasApi<{ sentCount: number }>('admin.dispatchCampaign', { campaignId }, token),
  runDatabaseBackup: (token: string) =>
    callGasApi<{ backupFileId: string; backupName: string }>('admin.runBackup', {}, token),
  installAutomationTriggers: (token: string) =>
    callGasApi<{ dailyInstalled: boolean; weeklyInstalled: boolean; totalTriggers: number }>(
      'admin.installTriggers',
      {},
      token
    ),
  aiGeneratePilotDigest: (token: string) =>
    callGasApi<{ usedAi: boolean; headline: string; recommendations: string[]; metrics: unknown }>(
      'ai.generatePilotDigest',
      {},
      token
    )
};
