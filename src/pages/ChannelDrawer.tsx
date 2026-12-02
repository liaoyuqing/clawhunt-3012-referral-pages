import { useState } from 'react';
import { Button, Descriptions, Dialog, Drawer, MessagePlugin, Popconfirm, Tag, Textarea } from 'tdesign-react';
import type { Channel, Qualification } from '../types';
import { CHANNEL_TYPE_LABEL, can } from '../lib/permissions';
import { maskAccountNo, maskName } from '../lib/mask';
import { useSession } from '../store/session';
import { useReferralStore } from '../store/referral-store';
import { ChannelStatusTag } from '../components/StatusTag';
import { ExpiryBadge } from '../components/ExpiryBadge';

interface Props {
  channel: Channel;
  onClose: () => void;
}

export function ChannelDrawer({ channel, onClose }: Props) {
  const { role } = useSession();
  const store = useReferralStore();
  const [rejectReason, setRejectReason] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [agreementFile, setAgreementFile] = useState<string | null>(null);
  const [validFrom, setValidFrom] = useState(channel.agreement?.validFrom ?? '');
  const [validTo, setValidTo] = useState(channel.agreement?.validTo ?? '');
  const [agreementError, setAgreementError] = useState('');
  const [showFullAccount, setShowFullAccount] = useState(false);
  const [activeQualification, setActiveQualification] = useState<Qualification | null>(null);

  const canReview = can(role, 'channel.review');
  const canChangeStatus = can(role, 'channel.changeStatus');
  const canUploadAgreement = can(role, 'channel.uploadAgreement');
  const canViewBank = can(role, 'channel.viewBank');
  const pendingReview = channel.status === 'pending_review';

  function handleApprove() {
    store.reviewChannel(channel.id, 'approved', '资质材料齐全，同意合作');
    MessagePlugin.success('已审核通过，渠道方状态更新为合作中');
  }

  function handleReject() {
    if (!rejectReason.trim()) {
      setReviewError('驳回时必须填写原因，原因会同步给渠道方对接人');
      return;
    }
    setReviewError('');
    store.reviewChannel(channel.id, 'rejected', rejectReason.trim());
    MessagePlugin.success('已驳回，原因已记录');
  }

  function handleSaveAgreement() {
    if (!agreementFile) {
      setAgreementError('请选择协议文件');
      return;
    }
    if (!validFrom || !validTo) {
      setAgreementError('请填写协议生效日期与到期日期');
      return;
    }
    if (validTo <= validFrom) {
      setAgreementError('到期日期必须晚于生效日期');
      return;
    }
    setAgreementError('');
    store.saveAgreement(channel.id, { fileName: agreementFile, validFrom, validTo });
    MessagePlugin.success('协议已保存，协议到期日同步更新');
  }

  return (
    <Drawer visible header={channel.name} size="720px" onClose={onClose} footer={null} destroyOnClose>
      <div className="drawer-body">
        <section className="drawer-section">
          <h3 className="section-title">基本信息</h3>
          <Descriptions
            column={2}
            items={[
              { label: '渠道方', content: channel.shortName },
              { label: '类型', content: CHANNEL_TYPE_LABEL[channel.type] },
              { label: '状态', content: <ChannelStatusTag status={channel.status} /> },
              { label: '对接员工', content: channel.owner },
              { label: '联系人', content: `${channel.contact} / ${channel.phone}` },
              { label: '协议到期日', content: <ExpiryBadge date={channel.agreementExpiry} threshold={30} /> },
              { label: '本年报备数', content: `${channel.reportsThisYear} 条` },
              { label: '本年转化数', content: `${channel.conversionsThisYear} 条` },
            ]}
          />
          {channel.reviewNote ? <div className="note-line">备注：{channel.reviewNote}</div> : null}
        </section>

        <section className="drawer-section">
          <h3 className="section-title">
            资质材料 <span className="muted">共 {channel.qualifications.length} 份</span>
          </h3>
          <ul className="doc-list">
            {channel.qualifications.map((item) => (
              <li key={item.id} className="doc-item">
                <div>
                  <div className="doc-name">{item.name}</div>
                  <div className="muted">
                    {item.issuer} · 有效期至 {item.validUntil}
                  </div>
                </div>
                <Button size="small" variant="text" theme="primary" onClick={() => setActiveQualification(item)}>
                  查看
                </Button>
              </li>
            ))}
          </ul>
          {channel.qualifications.length === 0 ? <div className="muted">尚未提交资质材料</div> : null}
        </section>

        {canReview && pendingReview ? (
          <section className="drawer-section" data-testid="channel-review-actions">
            <h3 className="section-title">资质审核</h3>
            <div className="action-row">
              <Button theme="primary" onClick={handleApprove}>
                审核通过
              </Button>
              <Button theme="danger" variant="outline" onClick={handleReject}>
                驳回
              </Button>
            </div>
            <div className="field-label">驳回原因（必填），会同步给渠道方对接人</div>
            <Textarea
              value={rejectReason}
              onChange={(value) => setRejectReason(String(value))}
              maxlength={200}
              autosize={{ minRows: 2, maxRows: 4 }}
            />
            {reviewError ? <div className="error-text" data-testid="review-error">{reviewError}</div> : null}
          </section>
        ) : null}

        {canChangeStatus && ['active', 'suspended'].includes(channel.status) ? (
          <section className="drawer-section" data-testid="channel-status-actions">
            <h3 className="section-title">合作状态</h3>
            <div className="action-row">
              {channel.status === 'active' ? (
                <Popconfirm
                  theme="warning"
                  content="暂停后该渠道方无法新增报备，已生效的报备不受影响。确认暂停？"
                  onConfirm={() => {
                    store.changeChannelStatus(channel.id, 'suspended', '渠道经理暂停合作');
                    MessagePlugin.warning('已暂停合作');
                  }}
                >
                  <Button variant="outline" theme="warning">
                    暂停合作
                  </Button>
                </Popconfirm>
              ) : (
                <Popconfirm
                  theme="warning"
                  content="恢复后该渠道方可继续提交报备。确认恢复？"
                  onConfirm={() => {
                    store.changeChannelStatus(channel.id, 'active', '渠道经理恢复合作');
                    MessagePlugin.success('已恢复合作');
                  }}
                >
                  <Button variant="outline" theme="success">
                    恢复合作
                  </Button>
                </Popconfirm>
              )}
              <Popconfirm
                theme="danger"
                content="终止后协议立即失效且不可恢复，历史报备保留。确认终止？"
                onConfirm={() => {
                  store.changeChannelStatus(channel.id, 'terminated', '渠道经理终止合作');
                  MessagePlugin.error('已终止合作');
                }}
              >
                <Button theme="danger" variant="outline">
                  终止合作
                </Button>
              </Popconfirm>
            </div>
          </section>
        ) : null}

        <section className="drawer-section">
          <h3 className="section-title">协议</h3>
          {channel.agreement ? (
            <div className="agreement-box">
              <div className="doc-name">{channel.agreement.fileName}</div>
              <div className="muted">
                有效期 {channel.agreement.validFrom} 至 {channel.agreement.validTo} · 上传于 {channel.agreement.uploadedAt.slice(0, 10)}
              </div>
            </div>
          ) : (
            <div className="muted">尚未上传合作协议</div>
          )}
          {canUploadAgreement ? (
            <div className="agreement-form" data-testid="agreement-form">
              <label className="field">
                <span className="field-label">协议文件</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  aria-label="协议文件"
                  onChange={(event) => setAgreementFile(event.target.files?.[0]?.name ?? null)}
                />
              </label>
              <div className="field-row">
                <label className="field">
                  <span className="field-label">生效日期</span>
                  <input type="date" aria-label="协议生效日期" value={validFrom} onChange={(event) => setValidFrom(event.target.value)} />
                </label>
                <label className="field">
                  <span className="field-label">到期日期</span>
                  <input type="date" aria-label="协议到期日期" value={validTo} onChange={(event) => setValidTo(event.target.value)} />
                </label>
              </div>
              {agreementError ? <div className="error-text" data-testid="agreement-error">{agreementError}</div> : null}
              <Button theme="primary" variant="outline" onClick={handleSaveAgreement}>
                保存协议
              </Button>
            </div>
          ) : null}
        </section>

        <section className="drawer-section">
          <h3 className="section-title">收款信息</h3>
          <Descriptions
            column={1}
            items={[
              { label: '户名', content: canViewBank && showFullAccount ? channel.bank.accountName : maskName(channel.bank.accountName) },
              { label: '开户行', content: channel.bank.bankName },
              {
                label: '收款账号',
                content: (
                  <span className="account-line">
                    <span data-testid="bank-account">
                      {canViewBank && showFullAccount ? channel.bank.accountNo : maskAccountNo(channel.bank.accountNo)}
                    </span>
                    {canViewBank ? (
                      <Button size="small" variant="text" theme="primary" onClick={() => setShowFullAccount((prev) => !prev)}>
                        {showFullAccount ? '隐藏完整账号' : '显示完整账号'}
                      </Button>
                    ) : (
                      <Tag size="small" variant="light">
                        已脱敏
                      </Tag>
                    )}
                  </span>
                ),
              },
            ]}
          />
          <div className="muted">收款信息仅用于结算打款，查看行为会写入操作日志。</div>
        </section>
      </div>

      <Dialog
        visible={activeQualification !== null}
        header="资质材料"
        onClose={() => setActiveQualification(null)}
        footer={
          <Button variant="outline" onClick={() => setActiveQualification(null)}>
            关闭
          </Button>
        }
      >
        {activeQualification ? (
          <div className="doc-dialog">
            <div className="doc-name">{activeQualification.name}</div>
            <div className="muted">发证机构：{activeQualification.issuer}</div>
            <div className="muted">有效期至：{activeQualification.validUntil}</div>
            <div className="muted">文件：{activeQualification.fileName}</div>
            <div className="note-line">演示环境不内嵌原件，接入对象存储后在此处预览原件。</div>
          </div>
        ) : null}
      </Dialog>
    </Drawer>
  );
}