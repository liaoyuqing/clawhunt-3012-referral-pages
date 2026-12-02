import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { DATA_BASE_DATE, PROTECTION_EXTEND_DAYS } from '../config';
import { addDays } from '../lib/date';
import { CHANNELS } from '../mock/channels';
import { REPORTS } from '../mock/reports';
import type { ApprovalRole, Channel, ChannelStatus, ReferralReport, ReportStatus, TimelineEntry } from '../types';

export interface AgreementInput {
  fileName: string;
  validFrom: string;
  validTo: string;
}

export interface ReferralStoreValue {
  channels: Channel[];
  reports: ReferralReport[];
  reviewChannel: (id: string, decision: 'approved' | 'rejected', note: string) => void;
  changeChannelStatus: (id: string, status: ChannelStatus, note: string) => void;
  saveAgreement: (id: string, input: AgreementInput) => void;
  markVerified: (id: string) => void;
  rejectReport: (id: string, reason: string) => void;
  extendProtection: (id: string) => boolean;
  decideDispute: (id: string, role: ApprovalRole, approved: boolean, comment: string) => void;
}

const ReferralStoreContext = createContext<ReferralStoreValue | null>(null);

/** 演示环境固定操作时间，保证单测与截图可复现；接真实接口后由服务端返回时间。 */
function nowStamp(): string {
  return `${DATA_BASE_DATE}T09:30:00+08:00`;
}

function withEntry(report: ReferralReport, entry: TimelineEntry): ReferralReport {
  return { ...report, timeline: [...report.timeline, entry] };
}

export function ReferralStoreProvider({ children }: { children: ReactNode }) {
  const [channels, setChannels] = useState<Channel[]>(CHANNELS);
  const [reports, setReports] = useState<ReferralReport[]>(REPORTS);

  const reviewChannel = useCallback((id: string, decision: 'approved' | 'rejected', note: string) => {
    setChannels((prev) =>
      prev.map((channel) => {
        if (channel.id !== id) return channel;
        return {
          ...channel,
          status: decision === 'approved' ? 'active' : 'rejected',
          reviewNote: note,
          agreement:
            decision === 'approved' && !channel.agreement
              ? { fileName: 'referral-agreement-draft.pdf', validFrom: DATA_BASE_DATE, validTo: addDays(DATA_BASE_DATE, 365), uploadedAt: nowStamp() }
              : channel.agreement,
        };
      }),
    );
  }, []);

  const changeChannelStatus = useCallback((id: string, status: ChannelStatus, note: string) => {
    setChannels((prev) =>
      prev.map((channel) => (channel.id === id ? { ...channel, status, reviewNote: note || channel.reviewNote } : channel)),
    );
  }, []);

  const saveAgreement = useCallback((id: string, input: AgreementInput) => {
    setChannels((prev) =>
      prev.map((channel) =>
        channel.id === id
          ? {
              ...channel,
              agreementExpiry: input.validTo,
              agreement: { ...input, uploadedAt: nowStamp() },
            }
          : channel,
      ),
    );
  }, []);

  const markVerified = useCallback((id: string) => {
    setReports((prev) =>
      prev.map((report) =>
        report.id === id
          ? withEntry(
              { ...report, verified: !report.verified },
              {
                at: nowStamp(),
                actor: '当前登录人',
                action: report.verified ? '取消核实标记' : '核实标记通过',
                note: report.verified ? '复核后取消核实' : '客户企业与联系人信息一致',
              },
            )
          : report,
      ),
    );
  }, []);

  const rejectReport = useCallback((id: string, reason: string) => {
    setReports((prev) =>
      prev.map((report) => {
        if (report.id !== id) return report;
        const status: ReportStatus = 'rejected';
        return withEntry(
          { ...report, status, verified: false, rejectReason: reason },
          { at: nowStamp(), actor: '当前登录人', action: '驳回报备', note: reason },
        );
      }),
    );
  }, []);

  /**
   * 每单只允许延长一次（AC1）。既在按钮层禁用，也在数据层兜底：
   * 已延长过或已失效的报备直接返回 false，不修改保护期。
   */
  const extendProtection = useCallback(
    (id: string): boolean => {
      const target = reports.find((item) => item.id === id);
      if (!target || target.extended) return false;
      setReports((prev) =>
        prev.map((report) => {
          if (report.id !== id || report.extended) return report;
          const nextUntil = addDays(report.protectionUntil, PROTECTION_EXTEND_DAYS);
          return withEntry(
            {
              ...report,
              extended: true,
              extendCount: report.extendCount + 1,
              protectionUntil: nextUntil,
            },
            {
              at: nowStamp(),
              actor: '当前登录人',
              action: `延长保护期 ${PROTECTION_EXTEND_DAYS} 天`,
              note: `保护期调整至 ${nextUntil}，每单限一次`,
            },
          );
        }),
      );
      return true;
    },
    [reports],
  );

  const decideDispute = useCallback((id: string, role: ApprovalRole, approved: boolean, comment: string) => {
    setReports((prev) =>
      prev.map((report) => {
        if (report.id !== id || !report.dispute) return report;
        const approvals = report.dispute.approvals.map((approval) =>
          approval.role === role
            ? {
                ...approval,
                state: approved ? ('approved' as const) : ('rejected' as const),
                decidedAt: nowStamp(),
                decidedBy: '当前登录人',
                comment,
              }
            : approval,
        );
        const bothApproved = approvals.every((item) => item.state === 'approved');
        return withEntry(
          {
            ...report,
            dispute: {
              ...report.dispute,
              approvals,
              resolvedAt: bothApproved ? nowStamp() : null,
            },
          },
          {
            at: nowStamp(),
            actor: '当前登录人',
            action: approved ? '争议审批通过' : '争议审批驳回',
            note: `审批角色：${role === 'channel_manager' ? '渠道经理' : '财务'}`,
          },
        );
      }),
    );
  }, []);

  const value = useMemo(
    () => ({ channels, reports, reviewChannel, changeChannelStatus, saveAgreement, markVerified, rejectReport, extendProtection, decideDispute }),
    [channels, reports, reviewChannel, changeChannelStatus, saveAgreement, markVerified, rejectReport, extendProtection, decideDispute],
  );

  return <ReferralStoreContext.Provider value={value}>{children}</ReferralStoreContext.Provider>;
}

export function useReferralStore(): ReferralStoreValue {
  const value = useContext(ReferralStoreContext);
  if (!value) throw new Error('useReferralStore 必须在 ReferralStoreProvider 内使用');
  return value;
}