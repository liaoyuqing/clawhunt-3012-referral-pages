import type { ChannelStatus, ChannelType, ReportStatus, ReporterType, Role } from '../types';

export type Permission =
  | 'channel.review'
  | 'channel.changeStatus'
  | 'channel.uploadAgreement'
  | 'channel.viewBank'
  | 'report.verify'
  | 'report.reject'
  | 'report.extend'
  | 'report.dispute.approve';

/**
 * 角色权限表。S2-IAM 接入后由后端下发权限点，前端只消费 can(role, permission)，
 * 不把角色名散落在组件里。渠道经理拥有审核与状态变更；财务只参与争议审批；
 * 对接员工只能做核实标记。
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  channel_manager: [
    'channel.review',
    'channel.changeStatus',
    'channel.uploadAgreement',
    'channel.viewBank',
    'report.verify',
    'report.reject',
    'report.extend',
    'report.dispute.approve',
  ],
  finance: ['channel.viewBank', 'report.dispute.approve'],
  ops_staff: ['report.verify'],
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export const ROLE_LABEL: Record<Role, string> = {
  channel_manager: '渠道经理',
  finance: '财务',
  ops_staff: '对接员工',
};

export const CHANNEL_STATUS_LABEL: Record<ChannelStatus, string> = {
  pending_review: '待审核',
  active: '合作中',
  suspended: '已暂停',
  terminated: '已终止',
  rejected: '已驳回',
};

export const CHANNEL_STATUS_THEME: Record<ChannelStatus, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
  pending_review: 'warning',
  active: 'success',
  suspended: 'warning',
  terminated: 'default',
  rejected: 'danger',
};

export const CHANNEL_TYPE_LABEL: Record<ChannelType, string> = {
  enterprise_service: '企业服务商',
  association: '商协会',
  law_firm: '律所',
  finance_tax: '财税机构',
  park_operator: '园区运营方',
};

export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = {
  submitted: '待核实',
  verifying: '核实中',
  registered: '已生效',
  disputed: '争议中',
  rejected: '已驳回',
  expired: '已到期',
};

export const REPORT_STATUS_THEME: Record<ReportStatus, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
  submitted: 'primary',
  verifying: 'warning',
  registered: 'success',
  disputed: 'danger',
  rejected: 'default',
  expired: 'default',
};

export const REPORTER_TYPE_LABEL: Record<ReporterType, string> = {
  channel: '渠道方',
  staff: '内部员工',
  partner: '合作机构',
};

export const APPROVAL_ROLE_LABEL: Record<'channel_manager' | 'finance', string> = {
  channel_manager: '渠道经理',
  finance: '财务',
};
