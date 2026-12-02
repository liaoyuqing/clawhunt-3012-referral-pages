import type { ApprovalState, ReferralReport, ReportStatus, ReporterType, TimelineEntry } from '../types';
import { addDays } from '../lib/date';

interface DisputeSeed {
  reason: string;
  manager: ApprovalState;
  finance: ApprovalState;
}

interface ReportSeed {
  channelId: string | null;
  reporterName: string;
  reporterType: ReporterType;
  customerName: string;
  customerIndustry: string;
  reportedAt: string;
  status: ReportStatus;
  protectionUntil: string;
  owner: string;
  extended?: boolean;
  verified?: boolean;
  amountCents: number;
  rejectReason?: string;
  dispute?: DisputeSeed;
}

/**
 * 30 条虚构报备。基准日 2026-12-02：
 * - 保护期 7 天内到期且仍有效的 3 条（RP-2026-0105 / 0114 / 0118）；
 * - 已延长过保护期的 2 条（RP-2026-0107 / 0112），延长按钮必须为不可用；
 * - 争议单 3 条，分别处于「待双方审批」「待另一方审批」「双方已审批」。
 */
const SEEDS: ReportSeed[] = [
  { channelId: 'ch-001', reporterName: '云栖企业服务有限公司', reporterType: 'channel', customerName: '星澜智能装备有限公司', customerIndustry: '高端装备', reportedAt: '2026-09-15', status: 'registered', protectionUntil: '2026-12-14', owner: '陈明', verified: true, amountCents: 48000000 },
  { channelId: 'ch-002', reporterName: '长三角产业协同协会', reporterType: 'channel', customerName: '禾谷食品科技有限公司', customerIndustry: '食品加工', reportedAt: '2026-09-18', status: 'registered', protectionUntil: '2026-12-17', owner: '陈明', verified: true, amountCents: 26000000 },
  { channelId: 'ch-001', reporterName: '云栖企业服务有限公司', reporterType: 'channel', customerName: '澄海精密仪器有限公司', customerIndustry: '精密制造', reportedAt: '2026-09-21', status: 'registered', protectionUntil: '2026-12-20', owner: '陈明', verified: true, amountCents: 32000000 },
  { channelId: 'ch-004', reporterName: '恒信财税咨询有限公司', reporterType: 'channel', customerName: '瑞禾生物科技有限公司', customerIndustry: '生物医药', reportedAt: '2026-11-20', status: 'verifying', protectionUntil: '2026-12-19', owner: '林静', amountCents: 15000000 },
  { channelId: 'ch-007', reporterName: '海川供应链服务有限公司', reporterType: 'channel', customerName: '北辰新能源科技有限公司', customerIndustry: '新能源', reportedAt: '2026-09-08', status: 'registered', protectionUntil: '2026-12-05', owner: '苏晴', verified: true, amountCents: 56000000 },
  { channelId: 'ch-003', reporterName: '明理律师事务所', reporterType: 'channel', customerName: '云图数据服务有限公司', customerIndustry: '软件与信息服务', reportedAt: '2026-11-28', status: 'submitted', protectionUntil: '2026-12-27', owner: '林静', amountCents: 9000000 },
  { channelId: 'ch-001', reporterName: '云栖企业服务有限公司', reporterType: 'channel', customerName: '星野文旅发展有限公司', customerIndustry: '文化旅游', reportedAt: '2026-09-10', status: 'registered', protectionUntil: '2026-12-18', owner: '陈明', extended: true, verified: true, amountCents: 38000000 },
  { channelId: 'ch-005', reporterName: '智谷园区运营管理有限公司', reporterType: 'channel', customerName: '木石家居有限公司', customerIndustry: '家居制造', reportedAt: '2026-11-05', status: 'rejected', protectionUntil: '2026-11-30', owner: '周航', amountCents: 7000000, rejectReason: '客户企业信息不完整，缺少统一社会信用代码与联系人。' },
  { channelId: 'ch-002', reporterName: '长三角产业协同协会', reporterType: 'channel', customerName: '恒锐新材料有限公司', customerIndustry: '新材料', reportedAt: '2026-09-22', status: 'disputed', protectionUntil: '2026-12-21', owner: '陈明', verified: true, amountCents: 41000000, dispute: { reason: '客户企业主张先由另一渠道方接洽，双方对报备归属存在争议。', manager: 'approved', finance: 'pending' } },
  { channelId: 'ch-004', reporterName: '恒信财税咨询有限公司', reporterType: 'channel', customerName: '蓝湾医疗器械有限公司', customerIndustry: '医疗器械', reportedAt: '2026-09-25', status: 'registered', protectionUntil: '2026-12-24', owner: '林静', verified: true, amountCents: 29000000 },
  { channelId: 'ch-001', reporterName: '云栖企业服务有限公司', reporterType: 'channel', customerName: '启元教育科技有限公司', customerIndustry: '教育科技', reportedAt: '2026-11-25', status: 'verifying', protectionUntil: '2026-12-24', owner: '陈明', amountCents: 18000000 },
  { channelId: 'ch-007', reporterName: '海川供应链服务有限公司', reporterType: 'channel', customerName: '岚图物流有限公司', customerIndustry: '现代物流', reportedAt: '2026-09-12', status: 'registered', protectionUntil: '2027-01-05', owner: '苏晴', extended: true, verified: true, amountCents: 63000000 },
  { channelId: null, reporterName: '韩雪（内部员工）', reporterType: 'staff', customerName: '光禾半导体有限公司', customerIndustry: '半导体', reportedAt: '2026-11-29', status: 'submitted', protectionUntil: '2026-12-28', owner: '苏晴', amountCents: 72000000 },
  { channelId: 'ch-004', reporterName: '恒信财税咨询有限公司', reporterType: 'channel', customerName: '净源环保工程有限公司', customerIndustry: '节能环保', reportedAt: '2026-11-18', status: 'verifying', protectionUntil: '2026-12-08', owner: '林静', amountCents: 12000000 },
  { channelId: 'ch-003', reporterName: '明理律师事务所', reporterType: 'channel', customerName: '德启管理咨询有限公司', customerIndustry: '商务服务', reportedAt: '2026-09-30', status: 'registered', protectionUntil: '2026-12-29', owner: '林静', verified: true, amountCents: 8000000 },
  { channelId: 'ch-005', reporterName: '智谷园区运营管理有限公司', reporterType: 'channel', customerName: '万橡食品有限公司', customerIndustry: '食品加工', reportedAt: '2026-08-15', status: 'expired', protectionUntil: '2026-11-13', owner: '周航', verified: true, amountCents: 11000000 },
  { channelId: 'ch-002', reporterName: '长三角产业协同协会', reporterType: 'channel', customerName: '中衡检测技术有限公司', customerIndustry: '检验检测', reportedAt: '2026-10-02', status: 'registered', protectionUntil: '2026-12-31', owner: '陈明', verified: true, amountCents: 17000000 },
  { channelId: 'ch-007', reporterName: '海川供应链服务有限公司', reporterType: 'channel', customerName: '星桥电子有限公司', customerIndustry: '电子制造', reportedAt: '2026-09-03', status: 'registered', protectionUntil: '2026-12-02', owner: '苏晴', verified: true, amountCents: 24000000 },
  { channelId: 'ch-001', reporterName: '云栖企业服务有限公司', reporterType: 'channel', customerName: '泛海贸易有限公司', customerIndustry: '商贸流通', reportedAt: '2026-11-10', status: 'rejected', protectionUntil: '2026-12-10', owner: '陈明', amountCents: 5000000, rejectReason: '同一客户在保护期内已被其他渠道方报备。' },
  { channelId: 'ch-004', reporterName: '恒信财税咨询有限公司', reporterType: 'channel', customerName: '澜山生物医药有限公司', customerIndustry: '生物医药', reportedAt: '2026-09-28', status: 'disputed', protectionUntil: '2026-12-27', owner: '林静', verified: true, amountCents: 35000000, dispute: { reason: '双方均提交同一客户报备，需确认保护期归属与转化归属。', manager: 'approved', finance: 'approved' } },
  { channelId: null, reporterName: '城市更新研究院', reporterType: 'partner', customerName: '明州城市更新有限公司', customerIndustry: '城市建设', reportedAt: '2026-11-26', status: 'verifying', protectionUntil: '2026-12-25', owner: '苏晴', amountCents: 88000000 },
  { channelId: 'ch-003', reporterName: '明理律师事务所', reporterType: 'channel', customerName: '泰合新材料有限公司', customerIndustry: '新材料', reportedAt: '2026-10-05', status: 'registered', protectionUntil: '2027-01-03', owner: '林静', verified: true, amountCents: 21000000 },
  { channelId: 'ch-005', reporterName: '智谷园区运营管理有限公司', reporterType: 'channel', customerName: '云帆机械制造有限公司', customerIndustry: '装备制造', reportedAt: '2026-11-30', status: 'submitted', protectionUntil: '2026-12-29', owner: '周航', amountCents: 14000000 },
  { channelId: 'ch-001', reporterName: '云栖企业服务有限公司', reporterType: 'channel', customerName: '瑞成科技发展有限公司', customerIndustry: '软件与信息服务', reportedAt: '2026-10-01', status: 'disputed', protectionUntil: '2026-12-30', owner: '陈明', verified: true, amountCents: 27000000, dispute: { reason: '报备方对另一渠道方的先期接触证据有异议，申请复核保护期。', manager: 'pending', finance: 'pending' } },
  { channelId: 'ch-007', reporterName: '海川供应链服务有限公司', reporterType: 'channel', customerName: '恒岳重工有限公司', customerIndustry: '重型机械', reportedAt: '2026-10-08', status: 'registered', protectionUntil: '2027-01-06', owner: '苏晴', verified: true, amountCents: 51000000 },
  { channelId: 'ch-004', reporterName: '恒信财税咨询有限公司', reporterType: 'channel', customerName: '汇达商贸有限公司', customerIndustry: '商贸流通', reportedAt: '2026-08-20', status: 'expired', protectionUntil: '2026-11-18', owner: '林静', verified: true, amountCents: 6000000 },
  { channelId: 'ch-002', reporterName: '长三角产业协同协会', reporterType: 'channel', customerName: '青禾农业科技有限公司', customerIndustry: '现代农业', reportedAt: '2026-10-10', status: 'registered', protectionUntil: '2027-01-08', owner: '陈明', verified: true, amountCents: 19000000 },
  { channelId: null, reporterName: '罗宇（内部员工）', reporterType: 'staff', customerName: '星源储能技术有限公司', customerIndustry: '储能技术', reportedAt: '2026-12-01', status: 'submitted', protectionUntil: '2026-12-31', owner: '苏晴', amountCents: 46000000 },
  { channelId: 'ch-001', reporterName: '云栖企业服务有限公司', reporterType: 'channel', customerName: '博远软件技术有限公司', customerIndustry: '软件与信息服务', reportedAt: '2026-11-22', status: 'verifying', protectionUntil: '2026-12-21', owner: '陈明', amountCents: 13000000 },
  { channelId: 'ch-005', reporterName: '智谷园区运营管理有限公司', reporterType: 'channel', customerName: '磐石建材有限公司', customerIndustry: '建筑材料', reportedAt: '2026-11-08', status: 'rejected', protectionUntil: '2026-12-07', owner: '周航', amountCents: 3000000, rejectReason: '联系人信息无法核实，多次电话回访未接通。' },
];

function stamp(date: string, time: string): string {
  return `${date}T${time}+08:00`;
}

function buildTimeline(seed: ReportSeed, reporter: string): TimelineEntry[] {
  const entries: TimelineEntry[] = [
    { at: stamp(seed.reportedAt, '10:12'), actor: reporter, action: '提交报备', note: `客户企业：${seed.customerName}` },
  ];
  const verifiedAt = addDays(seed.reportedAt, 1);
  const effectiveAt = addDays(seed.reportedAt, 2);

  if (seed.status === 'rejected') {
    entries.push({ at: stamp(verifiedAt, '16:30'), actor: seed.owner, action: '核实驳回', note: seed.rejectReason });
    return entries;
  }
  if (seed.status === 'verifying' || seed.status === 'submitted') {
    if (seed.status === 'verifying') {
      entries.push({ at: stamp(verifiedAt, '09:40'), actor: seed.owner, action: '开始核实材料', note: '核对客户企业与联系人信息' });
    }
    return entries;
  }

  entries.push({ at: stamp(verifiedAt, '15:20'), actor: seed.owner, action: '核实通过', note: '客户企业与联系人信息一致' });
  entries.push({ at: stamp(effectiveAt, '09:00'), actor: '系统', action: '报备生效', note: `保护期至 ${seed.protectionUntil}` });

  if (seed.extended) {
    entries.push({ at: stamp(addDays(seed.reportedAt, 75), '14:10'), actor: seed.owner, action: '延长保护期', note: '客户仍在方案沟通阶段，延长一次，新增 30 天' });
  }
  if (seed.status === 'expired') {
    entries.push({ at: stamp(seed.protectionUntil, '00:00'), actor: '系统', action: '保护期届满', note: '未在保护期内完成转化' });
  }
  if (seed.dispute) {
    entries.push({ at: stamp(addDays(seed.reportedAt, 6), '11:05'), actor: seed.owner, action: '发起争议', note: seed.dispute.reason });
  }
  return entries;
}

function buildApprovals(seed: DisputeSeed, reportedAt: string) {
  const roles = [
    { role: 'channel_manager' as const, state: seed.manager, by: '陈明' },
    { role: 'finance' as const, state: seed.finance, by: '高薇' },
  ];
  return roles.map((item, index) => ({
    role: item.role,
    state: item.state,
    decidedAt: item.state === 'pending' ? null : stamp(addDays(reportedAt, 7 + index), index === 0 ? '10:30' : '15:45'),
    decidedBy: item.state === 'pending' ? null : item.by,
    comment:
      item.state === 'pending'
        ? '等待审批'
        : item.role === 'channel_manager'
          ? '经理侧确认报备证据链完整，同意按现有保护期处理。'
          : '财务侧核对转化回款口径无异议，同意结案。',
  }));
}

export const REPORTS: ReferralReport[] = SEEDS.map((seed, index) => {
  const code = `RP-2026-${String(101 + index).padStart(4, '0')}`;
  return {
    id: `rpt-${String(index + 1).padStart(3, '0')}`,
    code,
    channelId: seed.channelId,
    reporterName: seed.reporterName,
    reporterType: seed.reporterType,
    customerName: seed.customerName,
    customerIndustry: seed.customerIndustry,
    reportedAt: stamp(seed.reportedAt, '10:12'),
    status: seed.status,
    protectionUntil: seed.protectionUntil,
    owner: seed.owner,
    verified: seed.verified ?? false,
    extended: seed.extended ?? false,
    extendCount: seed.extended ? 1 : 0,
    expectedAmountCents: seed.amountCents,
    timeline: buildTimeline(seed, seed.reporterName),
    dispute: seed.dispute
      ? {
          id: `dsp-${String(index + 1).padStart(3, '0')}`,
          openedAt: stamp(addDays(seed.reportedAt, 6), '11:05'),
          openedBy: seed.owner,
          reason: seed.dispute.reason,
          approvals: buildApprovals(seed.dispute, seed.reportedAt),
          resolvedAt: seed.dispute.manager === 'approved' && seed.dispute.finance === 'approved' ? stamp(addDays(seed.reportedAt, 8), '18:20') : null,
        }
      : null,
    rejectReason: seed.rejectReason ?? null,
  };
});

export const REPORT_BY_ID: Record<string, ReferralReport> = Object.fromEntries(
  REPORTS.map((report) => [report.id, report]),
);