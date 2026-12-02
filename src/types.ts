export type ChannelType = 'enterprise_service' | 'association' | 'law_firm' | 'finance_tax' | 'park_operator';

export type ChannelStatus = 'pending_review' | 'active' | 'suspended' | 'terminated' | 'rejected';

export type ReportStatus = 'submitted' | 'verifying' | 'registered' | 'disputed' | 'rejected' | 'expired';

export type ReporterType = 'channel' | 'staff' | 'partner';

export type Role = 'channel_manager' | 'finance' | 'ops_staff';

export type ApprovalRole = 'channel_manager' | 'finance';

export type ApprovalState = 'pending' | 'approved' | 'rejected';

export interface Qualification {
  id: string;
  name: string;
  issuer: string;
  validUntil: string;
  fileName: string;
}

export interface Agreement {
  fileName: string;
  validFrom: string;
  validTo: string;
  uploadedAt: string;
}

export interface Channel {
  id: string;
  name: string;
  shortName: string;
  type: ChannelType;
  status: ChannelStatus;
  owner: string;
  agreementExpiry: string;
  reportsThisYear: number;
  conversionsThisYear: number;
  contact: string;
  phone: string;
  qualifications: Qualification[];
  bank: { accountName: string; bankName: string; accountNo: string };
  agreement: Agreement | null;
  reviewNote: string | null;
}

export interface TimelineEntry {
  at: string;
  actor: string;
  action: string;
  note?: string;
}

export interface Approval {
  role: ApprovalRole;
  state: ApprovalState;
  decidedAt: string | null;
  decidedBy: string | null;
  comment: string;
}

export interface Dispute {
  id: string;
  openedAt: string;
  openedBy: string;
  reason: string;
  approvals: Approval[];
  resolvedAt: string | null;
}

export interface ReferralReport {
  id: string;
  code: string;
  channelId: string | null;
  reporterName: string;
  reporterType: ReporterType;
  customerName: string;
  customerIndustry: string;
  reportedAt: string;
  status: ReportStatus;
  protectionUntil: string;
  owner: string;
  verified: boolean;
  extended: boolean;
  extendCount: number;
  expectedAmountCents: number;
  timeline: TimelineEntry[];
  dispute: Dispute | null;
  rejectReason: string | null;
}
