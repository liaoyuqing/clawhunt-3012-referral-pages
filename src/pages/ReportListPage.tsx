import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Checkbox, Select, Space, Table, Tag } from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { DATA_BASE_DATE, PROTECTION_EXPIRY_WINDOW_DAYS } from '../config';
import { filterReports } from '../lib/filters';
import { REPORTER_TYPE_LABEL, REPORT_STATUS_LABEL } from '../lib/permissions';
import { expiresWithin, formatDateTime } from '../lib/date';
import type { ReferralReport, ReportStatus, ReporterType } from '../types';
import { useReferralStore } from '../store/referral-store';
import { ReportDrawer } from './ReportDrawer';
import { ReportStatusTag } from '../components/StatusTag';
import { ExpiryBadge } from '../components/ExpiryBadge';

const STATUS_OPTIONS = [
  { label: '全部状态', value: 'all' },
  ...(Object.keys(REPORT_STATUS_LABEL) as ReportStatus[]).map((status) => ({ label: REPORT_STATUS_LABEL[status], value: status })),
];

const REPORTER_OPTIONS = [
  { label: '全部报备方', value: 'all' },
  ...(Object.keys(REPORTER_TYPE_LABEL) as ReporterType[]).map((type) => ({ label: REPORTER_TYPE_LABEL[type], value: type })),
];

export function ReportListPage() {
  const { reports } = useReferralStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const status = (searchParams.get('status') ?? 'all') as ReportStatus | 'all';
  const reporterType = (searchParams.get('reporterType') ?? 'all') as ReporterType | 'all';
  const expiringSoon = searchParams.get('expiring') === '1';
  const activeId = searchParams.get('report');

  const filtered = useMemo(
    () => filterReports(reports, { status, reporterType, expiringSoon }),
    [reports, status, reporterType, expiringSoon],
  );
  const activeReport = reports.find((report) => report.id === activeId) ?? null;

  function patchParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === '0') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  }

  const columns: PrimaryTableCol<ReferralReport>[] = [
    {
      colKey: 'code',
      title: '报备编号',
      width: 130,
      cell: ({ row }) => <span data-testid="report-code">{row.code}</span>,
    },
    {
      colKey: 'reporterName',
      title: '报备方',
      width: 230,
      cell: ({ row }) => (
        <div>
          <div>{row.reporterName}</div>
          <Tag size="small" variant="light" theme="default">
            {REPORTER_TYPE_LABEL[row.reporterType]}
          </Tag>
        </div>
      ),
    },
    { colKey: 'customerName', title: '客户企业', width: 230 },
    { colKey: 'reportedAt', title: '报备时间', width: 150, cell: ({ row }) => formatDateTime(row.reportedAt) },
    { colKey: 'status', title: '状态', width: 100, cell: ({ row }) => <ReportStatusTag status={row.status} /> },
    {
      colKey: 'protectionUntil',
      title: '保护期截止',
      width: 170,
      cell: ({ row }) => <ExpiryBadge date={row.protectionUntil} threshold={PROTECTION_EXPIRY_WINDOW_DAYS} />,
    },
    { colKey: 'owner', title: '对接员工', width: 100 },
    {
      colKey: 'operation',
      title: '操作',
      width: 100,
      cell: ({ row }) => (
        <Button size="small" variant="text" theme="primary" onClick={() => patchParam('report', row.id)}>
          查看详情
        </Button>
      ),
    },
  ];

  const pendingCount = reports.filter((report) => ['submitted', 'verifying'].includes(report.status)).length;
  const expiringCount = reports.filter(
    (report) => !['rejected', 'expired'].includes(report.status) && expiresWithin(report.protectionUntil, PROTECTION_EXPIRY_WINDOW_DAYS),
  ).length;
  const disputedCount = reports.filter((report) => report.status === 'disputed').length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">报备复核</h1>
          <p className="page-subtitle">复核渠道方报备、核实客户信息、处理保护期延长与争议；保护期 7 天内到期在列表中高亮。</p>
        </div>
        <div className="stat-group">
          <div className="stat">
            <span className="stat-value">{reports.length}</span>
            <span className="stat-label">报备总数</span>
          </div>
          <div className="stat">
            <span className="stat-value">{pendingCount}</span>
            <span className="stat-label">待复核</span>
          </div>
          <div className="stat">
            <span className="stat-value">{expiringCount}</span>
            <span className="stat-label">7 天内到期</span>
          </div>
          <div className="stat">
            <span className="stat-value">{disputedCount}</span>
            <span className="stat-label">争议中</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="filter-row" data-testid="report-filters">
          <Space size={12} breakLine>
            <div className="filter-item">
              <span className="filter-label">状态</span>
              <Select value={status} options={STATUS_OPTIONS} onChange={(value) => patchParam('status', String(value))} style={{ width: 150 }} />
            </div>
            <div className="filter-item">
              <span className="filter-label">报备方类型</span>
              <Select value={reporterType} options={REPORTER_OPTIONS} onChange={(value) => patchParam('reporterType', String(value))} style={{ width: 150 }} />
            </div>
            <Checkbox checked={expiringSoon} onChange={(checked) => patchParam('expiring', checked ? '1' : '0')}>
              7 天内保护期到期
            </Checkbox>
          </Space>
          <div className="filter-right">
            <span className="muted" data-testid="result-count">
              共 {filtered.length} 条
            </span>
            <Button size="small" variant="text" onClick={() => setSearchParams(new URLSearchParams())}>
              重置筛选
            </Button>
          </div>
        </div>

        <Table
          rowKey="id"
          data={filtered}
          columns={columns}
          hover
          size="medium"
          empty="没有符合条件的报备"
          onRowClick={(context) => patchParam('report', String((context.row as ReferralReport).id))}
        />
      </div>

      <div className="page-foot muted">数据基准日 {DATA_BASE_DATE} · 演示数据均为虚构内容</div>

      {activeReport ? <ReportDrawer key={activeReport.id} report={activeReport} onClose={() => patchParam('report', null)} /> : null}
    </div>
  );
}
