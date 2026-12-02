import { useState } from 'react';
import { Button, Checkbox, Descriptions, Drawer, MessagePlugin, Tag, Textarea } from 'tdesign-react';
import type { ApprovalRole, ReferralReport } from '../types';
import {
  APPROVAL_ROLE_LABEL,
  REPORTER_TYPE_LABEL,
  can,
} from '../lib/permissions';
import { formatCents, formatDateTime, daysUntil } from '../lib/date';
import { DATA_BASE_DATE } from '../config';
import { useSession } from '../store/session';
import { useReferralStore } from '../store/referral-store';
import { ReportStatusTag } from '../components/StatusTag';
import { ReportTimeline } from '../components/ReportTimeline';
import { ApprovalProgress } from '../components/ApprovalProgress';

interface Props {
  report: ReferralReport;
  onClose: () => void;
}

export function ReportDrawer({ report, onClose }: Props) {
  const { role } = useSession();
  const store = useReferralStore();
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const canVerify = can(role, 'report.verify');
  const canReject = can(role, 'report.reject');
  const canExtend = can(role, 'report.extend');
  const canApproveDispute = can(role, 'report.dispute.approve');
  const myApprovalRole: ApprovalRole | null = role === 'channel_manager' ? 'channel_manager' : role === 'finance' ? 'finance' : null;
  const myApproval = report.dispute && myApprovalRole
    ? report.dispute.approvals.find((approval) => approval.role === myApprovalRole) ?? null
    : null;

  const remainingDays = daysUntil(report.protectionUntil, DATA_BASE_DATE);
  const rejectable = !['rejected', 'expired'].includes(report.status);

  function handleReject() {
    if (!rejectReason.trim()) {
      setRejectError('驳回报备必须填写原因，原因会同步给报备方');
      return;
    }
    setRejectError('');
    store.rejectReport(report.id, rejectReason.trim());
    MessagePlugin.success('已驳回报备');
  }

  function handleExtend() {
    if (report.extended) return;
    const changed = store.extendProtection(report.id);
    if (changed) MessagePlugin.success('保护期已延长一次，下次不可再延长');
  }

  return (
    <Drawer visible header={`${report.code} · ${report.customerName}`} size="760px" onClose={onClose} footer={null} destroyOnClose>
      <div className="drawer-body">
        <section className="drawer-section">
          <h3 className="section-title">报备信息</h3>
          <Descriptions
            column={2}
            items={[
              { label: '报备方', content: report.reporterName },
              { label: '报备方类型', content: REPORTER_TYPE_LABEL[report.reporterType] },
              { label: '客户企业', content: report.customerName },
              { label: '客户行业', content: report.customerIndustry },
              { label: '报备时间', content: formatDateTime(report.reportedAt) },
              { label: '状态', content: <ReportStatusTag status={report.status} /> },
              { label: '对接员工', content: report.owner },
              { label: '预计合同额', content: `${formatCents(report.expectedAmountCents)} 元` },
              {
                label: '保护期截止',
                content: (
                  <span data-testid="protection-until">
                    {report.protectionUntil}
                    <span className={remainingDays <= 7 ? 'expiry expiry-soon' : 'muted'}>
                      {remainingDays < 0 ? `（已过期 ${Math.abs(remainingDays)} 天）` : `（剩余 ${remainingDays} 天）`}
                    </span>
                  </span>
                ),
              },
              { label: '核实标记', content: report.verified ? <Tag theme="success" variant="light" size="small">已核实</Tag> : <Tag variant="light" size="small">未核实</Tag> },
            ]}
          />
        </section>

        <section className="drawer-section">
          <h3 className="section-title">状态时间线</h3>
          <ReportTimeline entries={report.timeline} />
        </section>

        {canVerify || canReject || canExtend ? (
          <section className="drawer-section" data-testid="review-actions">
            <h3 className="section-title">复核操作</h3>
            <div className="action-grid">
              {canVerify ? (
                <div className="action-block" data-testid="verify-block">
                  <div className="action-title">核实标记</div>
                  <Checkbox checked={report.verified} onChange={() => store.markVerified(report.id)}>
                    核实通过（客户企业与联系人信息一致）
                  </Checkbox>
                </div>
              ) : null}

              {canExtend ? (
                <div className="action-block" data-testid="extend-block">
                  <div className="action-title">延长保护期</div>
                  <div data-testid="extend-protection-wrap">
                    <Button theme="primary" variant="outline" disabled={report.extended} onClick={handleExtend}>
                      延长保护期
                    </Button>
                  </div>
                  {report.extended ? (
                    <div className="hint" data-testid="extend-limit-hint">
                      每单仅可延长一次：该报备已延长过 {report.extendCount} 次，按钮不可用。
                    </div>
                  ) : (
                    <div className="muted">延长一次增加 30 天，每单限一次。</div>
                  )}
                </div>
              ) : null}
            </div>

            {canReject && rejectable ? (
              <div className="action-block action-block-full" data-testid="reject-block">
                <div className="action-title">驳回报备</div>
                <div className="field-label">驳回原因（必填），会同步给报备方</div>
                <Textarea
                  value={rejectReason}
                  onChange={(value) => setRejectReason(String(value))}
                  maxlength={200}
                  autosize={{ minRows: 2, maxRows: 4 }}
                />
                {rejectError ? <div className="error-text" data-testid="reject-error">{rejectError}</div> : null}
                <Button theme="danger" variant="outline" onClick={handleReject}>
                  驳回报备
                </Button>
              </div>
            ) : null}
            {report.rejectReason ? <div className="note-line">驳回原因：{report.rejectReason}</div> : null}
          </section>
        ) : null}

        <section className="drawer-section" data-testid="dispute-section">
          <h3 className="section-title">争议处理</h3>
          {report.dispute ? (
            <>
              <Descriptions
                column={2}
                items={[
                  { label: '争议编号', content: report.dispute.id },
                  { label: '发起人', content: report.dispute.openedBy },
                  { label: '发起时间', content: formatDateTime(report.dispute.openedAt) },
                  { label: '状态', content: report.dispute.resolvedAt ? '已结案' : '处理中' },
                ]}
              />
              <div className="note-line">争议原因：{report.dispute.reason}</div>
              <ApprovalProgress dispute={report.dispute} />
              {canApproveDispute && myApprovalRole && myApproval && myApproval.state === 'pending' ? (
                <div className="action-row" data-testid="dispute-approve-actions">
                  <Button
                    theme="primary"
                    onClick={() => {
                      store.decideDispute(report.id, myApprovalRole, true, '核对证据链无异议，同意结案');
                      MessagePlugin.success(`已以${APPROVAL_ROLE_LABEL[myApprovalRole]}身份审批通过`);
                    }}
                  >
                    以{APPROVAL_ROLE_LABEL[myApprovalRole]}身份审批通过
                  </Button>
                  <Button
                    theme="danger"
                    variant="outline"
                    onClick={() => {
                      store.decideDispute(report.id, myApprovalRole, false, '证据链不完整，暂不同意结案');
                      MessagePlugin.warning('已驳回争议，等待发起人补充材料');
                    }}
                  >
                    驳回争议
                  </Button>
                </div>
              ) : (
                <div className="muted" data-testid="dispute-no-action">
                  {myApproval && myApproval.state !== 'pending'
                    ? `当前身份（${APPROVAL_ROLE_LABEL[myApprovalRole as ApprovalRole]}）已完成审批，等待另一角色处理。`
                    : '当前身份无争议审批权限，仅可查看审批进度。'}
                </div>
              )}
            </>
          ) : (
            <div className="muted">暂无争议记录</div>
          )}
        </section>
      </div>
    </Drawer>
  );
}