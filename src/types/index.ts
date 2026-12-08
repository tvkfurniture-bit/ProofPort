export type UserRole = 'CANDIDATE' | 'EMPLOYER' | 'ASSESSOR' | 'ADMIN';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';
export type TradeFamily = 'WELDER' | 'QC_INSPECTOR' | 'MAINT_TECH' | 'QA_TESTER';
export type AvailabilityStatus = 'IMMEDIATE' | '2_WEEKS' | 'NOT_AVAILABLE';
export type VerificationStatus = 'DRAFT' | 'PENDING_ASSESSMENT' | 'VERIFIED' | 'EXPIRED' | 'REJECTED';
export type EvidenceType = 'WORK_PHOTO' | 'CERTIFICATION' | 'TEST_COUPON' | 'QA_REPORT' | 'WORK_LOG';
export type SubscriptionTier = 'PILOT' | 'GROWTH' | 'ENTERPRISE';
export type EngagementStage =
  | 'SHORTLISTED'
  | 'INTERVIEW_REQUESTED'
  | 'OFFERED'
  | 'HIRE_PENDING_ADMIN'
  | 'HIRED'
  | 'DECLINED';
export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAYMENT_SUBMITTED' | 'PAID' | 'VOID';

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    requestId: string;
    timestamp: string;
    durationMs?: number;
  };
}

export interface UserAccount {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  phone: string;
  country: string;
  ownReferralCode: string;
  marketingOptIn: boolean;
  createdAt: string;
  lastLoginAt: string;
}

export interface PassportRecord {
  passportId: string;
  userId: string;
  verificationCode: string;
  headline: string;
  primaryTrade: TradeFamily;
  yearsExperience: number;
  location: string;
  availabilityStatus: AvailabilityStatus;
  publicConsent: boolean | string;
  contactShareOnShortlist: boolean | string;
  completenessScore: number;
  verifiedSkillCount: number;
  overallRating: number;
  updatedAt: string;
}

export interface SkillTaxonomyItem {
  skillId: string;
  tradeFamily: TradeFamily;
  skillCode: string;
  title: string;
  description: string;
  level1Criteria: string;
  level2Criteria: string;
  level3Criteria: string;
  defaultExpiryMonths: number;
  feeL1: number;
  feeL2: number;
  feeL3: number;
  active: boolean | string;
}

export interface VerifiedSkillRecord {
  recordId: string;
  passportId: string;
  skillId: string;
  claimedLevel: number;
  verifiedLevel: number;
  status: VerificationStatus;
  assessorId: string;
  rubricScore: number;
  issuedAt: string;
  expiresAt: string;
  adminApprovedBy: string;
  notes: string;
  skillCode?: string;
  skillTitle?: string;
  tradeFamily?: TradeFamily | string;
  feeL1?: number;
  feeL2?: number;
  feeL3?: number;
}

export interface EvidenceRecord {
  evidenceId: string;
  passportId: string;
  recordId: string;
  title: string;
  evidenceType: EvidenceType;
  driveFileId: string;
  externalFormRef: string;
  mimeType: string;
  fileSizeBytes: number;
  issuerName: string;
  issueDate: string;
  expiryDate: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';
  createdAt: string;
  verificationCode?: string;
  primaryTrade?: string;
}

export interface AssessmentRecord {
  assessmentId: string;
  passportId: string;
  recordId: string;
  assessorId: string;
  requestedLevel: number;
  scheduledAt: string;
  calendarEventId: string;
  mode: 'REMOTE_EVIDENCE' | 'PRACTICAL_SITE';
  practicalScore: number;
  safetyScore: number;
  docScore: number;
  totalScore: number;
  outcome: 'PENDING' | 'SCHEDULED' | 'PASS_PENDING_ADMIN' | 'PASSED' | 'FAILED';
  remarks: string;
  feeInvoiceId: string;
  updatedAt: string;
  verificationCode?: string;
  primaryTrade?: string;
  skillCode?: string;
  skillTitle?: string;
  level1Criteria?: string;
  level2Criteria?: string;
  level3Criteria?: string;
}

export interface CompanyRecord {
  companyId: string;
  ownerUserId: string;
  companyName: string;
  companyType: 'STAFFING_AGENCY' | 'INDUSTRIAL_CONTRACTOR' | 'EMPLOYER' | 'TRAINING_PROVIDER';
  country: string;
  registrationNo: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  subscriptionTier: SubscriptionTier;
  subscriptionStatus: 'INACTIVE' | 'ACTIVE' | 'PAST_DUE';
  renewalDate: string;
  createdAt: string;
}

export interface SavedSearchRecord {
  searchId: string;
  companyId: string;
  label: string;
  tradeFamily: string;
  minLevel: number;
  location: string;
  digestEnabled: boolean | string;
  createdAt: string;
}

export interface EngagementRecord {
  engagementId: string;
  companyId: string;
  passportId: string;
  stage: EngagementStage;
  interviewDate: string;
  roleTitle: string;
  agreedMonthlyRate: number;
  successFeeAmount: number;
  hireApprovedByAdmin: string;
  invoiceId: string;
  updatedAt: string;
  companyName?: string;
  verificationCode?: string;
  primaryTrade?: string;
  headline?: string;
  location?: string;
  candidateName?: string;
  candidateEmail?: string;
  candidatePhone?: string;
}

export interface EmployerFeedbackRecord {
  feedbackId: string;
  engagementId: string;
  companyId: string;
  passportId: string;
  qualityScore: number;
  safetyScore: number;
  reliabilityScore: number;
  comment: string;
  verifiedEngagement: boolean | string;
  createdAt: string;
  companyName?: string;
}

export interface InvoiceRecord {
  invoiceId: string;
  payerUserId: string;
  companyId: string;
  feeType: 'SUBSCRIPTION' | 'ASSESSMENT' | 'HIRING_SUCCESS';
  referenceId: string;
  description: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  status: InvoiceStatus;
  drivePdfId: string;
  paymentReference: string;
  approvedByAdminId: string;
  issuedAt: string;
  paidAt: string;
}

export interface ExpenseRecord {
  expenseId: string;
  category: 'ASSESSOR_PAYOUT' | 'MARKETING' | 'OPERATIONS' | 'SOFTWARE_OTHER';
  description: string;
  vendorOrPayee: string;
  amount: number;
  currency: string;
  incurredDate: string;
  referenceId: string;
  recordedByAdminId: string;
  createdAt: string;
}

export interface FinancialSummary {
  currency: string;
  collectedRevenue: number;
  outstandingReceivables: number;
  revenueByType: {
    SUBSCRIPTION: number;
    ASSESSMENT: number;
    HIRING_SUCCESS: number;
  };
  totalExpenses: number;
  expensesByCategory: {
    ASSESSOR_PAYOUT: number;
    MARKETING: number;
    OPERATIONS: number;
    SOFTWARE_OTHER: number;
  };
  netOperatingBalance: number;
}

export interface TaskRecord {
  taskId: string;
  taskType: string;
  title: string;
  assignedToUserId: string;
  targetId: string;
  dueDate: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'DONE';
  createdAt: string;
}

export interface CampaignRecord {
  campaignId: string;
  name: string;
  segmentRole: string;
  subject: string;
  bodyHtml: string;
  utmTag: string;
  status: 'DRAFT' | 'SENT';
  sentCount: number;
  createdBy: string;
  sentAt: string;
}

export interface SupportLeadRecord {
  ticketId: string;
  recordType: 'LEAD' | 'SUPPORT' | 'DISPUTE';
  userId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  utmSource: string;
  followUpStep: number;
  nextFollowUpAt: string;
  status: 'NEW' | 'IN_PROGRESS' | 'RESOLVED';
  assignedAdminId: string;
  createdAt: string;
}

export interface NotificationRecord {
  notifId: string;
  userId: string;
  title: string;
  message: string;
  read: boolean | string;
  createdAt: string;
}

export interface CommunicationLogRecord {
  commId: string;
  userId: string;
  channel: string;
  subject: string;
  summary: string;
  sentByAdminId: string;
  createdAt: string;
}

export interface AuditLogRecord {
  logId: string;
  timestamp: string;
  actorUserId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  detailsJson: string;
}

export interface AutomationLogRecord {
  runId: string;
  jobName: string;
  status: string;
  processedCount: number;
  errorMessage: string;
  ranAt: string;
}

export interface SubscriptionPlanDef {
  code: SubscriptionTier;
  name: string;
  monthlyPrice: number;
  durationDays: number;
  maxActiveShortlists: number;
  contactUnsealAllowed: boolean;
}

export interface PublicPricingAndStats {
  plans: Record<SubscriptionTier, SubscriptionPlanDef>;
  hiringFeeRules: {
    PERCENT_OF_FIRST_MONTH: number;
    MIN_FEE: number;
    MAX_FEE: number;
    DEFAULT_FLAT_FEE: number;
  };
  taxRatePercent: number;
  currency: string;
  pilotStats: {
    candidatesOnboarded: number;
    verifiedBadgesIssued: number;
    activeVerifiedEmployers: number;
    candidatePilotTarget: number;
    employerPilotTarget: number;
  };
  taxonomy: SkillTaxonomyItem[];
  largeEvidenceFormUrl: string;
}

export interface PublicPassportVerification {
  found: boolean;
  publicConsent: boolean;
  verificationCode: string;
  message?: string;
  displayName?: string;
  headline?: string;
  primaryTrade?: TradeFamily;
  yearsExperience?: number;
  location?: string;
  availabilityStatus?: AvailabilityStatus;
  verifiedSkillCount?: number;
  overallRating?: number;
  updatedAt?: string;
  verifiedSkills?: Array<{
    recordId: string;
    skillCode: string;
    skillTitle: string;
    tradeFamily: TradeFamily | string;
    verifiedLevel: number;
    rubricScore: number;
    status: string;
    issuedAt: string;
    expiresAt: string;
  }>;
  verifiedEvidence?: Array<{
    evidenceId: string;
    title: string;
    evidenceType: EvidenceType;
    issuerName: string;
    issueDate: string;
    expiryDate: string;
  }>;
  feedback?: EmployerFeedbackRecord[];
}

export interface CandidateDashboardBundle {
  passport: PassportRecord;
  skills: VerifiedSkillRecord[];
  evidence: EvidenceRecord[];
  assessments: AssessmentRecord[];
  feedback: EmployerFeedbackRecord[];
  engagements: EngagementRecord[];
  invoices: InvoiceRecord[];
  taxonomy: SkillTaxonomyItem[];
  referralStats: {
    ownReferralCode: string;
    totalReferred: number;
    activeReferred: number;
  };
  largeEvidenceFormUrl: string;
}

export interface CandidateSearchResult {
  passportId: string;
  verificationCode: string;
  displayName: string;
  headline: string;
  primaryTrade: TradeFamily;
  yearsExperience: number;
  location: string;
  availabilityStatus: AvailabilityStatus;
  verifiedSkillCount: number;
  overallRating: number;
  verifiedBadges: Array<{
    recordId: string;
    skillId: string;
    skillCode: string;
    skillTitle: string;
    tradeFamily: string;
    verifiedLevel: number;
    rubricScore: number;
    expiresAt: string;
  }>;
  contactMasked: boolean;
}

export interface EmployerHubBundle {
  company: CompanyRecord;
  engagements: EngagementRecord[];
  savedSearches: SavedSearchRecord[];
  feedbackGiven: EmployerFeedbackRecord[];
  invoices: InvoiceRecord[];
  taxonomy: SkillTaxonomyItem[];
  plans: Record<SubscriptionTier, SubscriptionPlanDef>;
  hiringFeeRules: PublicPricingAndStats['hiringFeeRules'];
}

export interface AssessorWorkbenchBundle {
  assessments: AssessmentRecord[];
  evidenceQueue: EvidenceRecord[];
  tasks: TaskRecord[];
  taxonomy: SkillTaxonomyItem[];
  partnerStats: {
    ownReferralCode: string;
    referredCandidates: number;
  };
}

export interface AdminOverviewBundle {
  pilotMetrics: {
    candidatesRegistered: number;
    candidateTarget: number;
    candidatesWithEvidence: number;
    candidatesVerified: number;
    employersRegistered: number;
    employerTarget: number;
    employersActive: number;
    totalShortlists: number;
    confirmedHires: number;
    referralsAttributed: number;
    tradeBreakdown: Record<TradeFamily, number>;
  };
  financialSummary: FinancialSummary;
  users: UserAccount[];
  companies: CompanyRecord[];
  assessments: AssessmentRecord[];
  engagements: EngagementRecord[];
  invoices: InvoiceRecord[];
  expenses: ExpenseRecord[];
  taxonomy: SkillTaxonomyItem[];
  evidenceRegistry: EvidenceRecord[];
  tasks: TaskRecord[];
  campaigns: CampaignRecord[];
  supportAndLeads: SupportLeadRecord[];
  communicationLogs: CommunicationLogRecord[];
  auditLogs: AuditLogRecord[];
  automationLogs: AutomationLogRecord[];
  triggerCount: number;
  pendingApprovals: {
    pendingEmployers: CompanyRecord[];
    pendingAssessors: UserAccount[];
    pendingLevel3Certs: AssessmentRecord[];
    pendingHires: EngagementRecord[];
    pendingPayments: InvoiceRecord[];
  };
}

export interface ServiceOffering {
  slug: string;
  category: 'ASSESSMENT' | 'EMPLOYER_PLAN' | 'PARTNER_PROGRAM';
  title: string;
  subtitle: string;
  tradeFamily?: TradeFamily;
  badge: string;
  priceLabel: string;
  billingUnit: string;
  description: string;
  scopeSpecs: string[];
  eligibility: string[];
  benefits: string[];
  faqs: Array<{ q: string; a: string }>;
  ctaLabel: string;
  ctaPath: string;
  relatedSlugs: string[];
}
