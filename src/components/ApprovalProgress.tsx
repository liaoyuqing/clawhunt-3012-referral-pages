import { Tag } from 'tdesign-react';
import type { Dispute } from '../types';
import { APPROVAL_ROLE_LABEL } from '../lib/permissions';
import { formatDateTime } from '../lib/date';

const STATE_LABEL: Record<'pending' | 'approved' | 'rejected', string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已驳回',
};

const STATE_THEME: Record<'pending' | 'approved' | 'rejected', 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

/**
 * 双人审批进度：渠道经理与财务两个角色各自展示状态。
 * 只有一方通过时，进度条文案固定为「待另一方审批」（AC2）。
 */
export function ApprovalProgress({ dispute }: { dispute: Dispute }) {
  const approvedCount = dispute.approvals.filter((item) => item.state === 'approved').length;
  const summary = approvedCount === 2 ? '双方已审批，争议可结案' : approvedCount === 1 ? '待另一方审批' : '待双方审批';

  return (
    <div className="approval" data-testid="approval-progress">
      <div className="approval-head">
        <span className="approval-title">双人审批进度</span>
        <span className={`approval-summary ${approvedCount === 1 ? 'is-waiting' : ''}`} data-testid="approval-summary">
          {summary}（{approvedCount}/2 已通过）
        </span>
      </div>
      <div className="approval-grid">
        {dispute.approvals.map((approval) => (
          <div className="approval-card" key={approval.role} data-testid={`approval-${approval.role}`}>
            <div className="approval-card-head">
              <span className="approval-role">{APPROVAL_ROLE_LABEL[approval.role]}</span>
              <Tag theme={STATE_THEME[approval.state]} variant="light" size="small">
                {STATE_LABEL[approval.state]}
              </Tag>
            </div>
            <div className="approval-meta">
              {approval.decidedAt ? `${approval.decidedBy ?? ''} · ${formatDateTime(approval.decidedAt)}` : '尚未处理'}
            </div>
            <div className="approval-comment">{approval.comment}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
