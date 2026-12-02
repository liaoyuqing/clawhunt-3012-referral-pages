import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Checkbox, Select, Space, Table } from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { AGREEMENT_EXPIRY_WINDOW_DAYS, DATA_BASE_DATE } from '../config';
import { filterChannels } from '../lib/filters';
import { CHANNEL_STATUS_LABEL, CHANNEL_TYPE_LABEL } from '../lib/permissions';
import { expiresWithin } from '../lib/date';
import type { Channel, ChannelStatus, ChannelType } from '../types';
import { useReferralStore } from '../store/referral-store';
import { ChannelDrawer } from './ChannelDrawer';
import { ChannelStatusTag } from '../components/StatusTag';
import { ExpiryBadge } from '../components/ExpiryBadge';

const STATUS_OPTIONS = [
  { label: '全部状态', value: 'all' },
  ...(Object.keys(CHANNEL_STATUS_LABEL) as ChannelStatus[]).map((status) => ({ label: CHANNEL_STATUS_LABEL[status], value: status })),
];

const TYPE_OPTIONS = [
  { label: '全部类型', value: 'all' },
  ...(Object.keys(CHANNEL_TYPE_LABEL) as ChannelType[]).map((type) => ({ label: CHANNEL_TYPE_LABEL[type], value: type })),
];

export function ChannelListPage() {
  const { channels } = useReferralStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const status = (searchParams.get('status') ?? 'all') as ChannelStatus | 'all';
  const type = (searchParams.get('type') ?? 'all') as ChannelType | 'all';
  const expiringSoon = searchParams.get('expiring') === '1';
  const activeId = searchParams.get('channel');

  const filtered = useMemo(() => filterChannels(channels, { status, type, expiringSoon }), [channels, status, type, expiringSoon]);
  const activeChannel = channels.find((channel) => channel.id === activeId) ?? null;

  function patchParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === '0') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  }

  const columns: PrimaryTableCol<Channel>[] = [
    {
      colKey: 'name',
      title: '渠道方名称',
      width: 240,
      cell: ({ row }) => (
        <div>
          <div data-testid="channel-name">{row.name}</div>
          <div className="muted">{row.shortName}</div>
        </div>
      ),
    },
    { colKey: 'type', title: '类型', width: 120, cell: ({ row }) => CHANNEL_TYPE_LABEL[row.type] },
    { colKey: 'status', title: '状态', width: 110, cell: ({ row }) => <ChannelStatusTag status={row.status} /> },
    { colKey: 'owner', title: '对接员工', width: 100 },
    {
      colKey: 'agreementExpiry',
      title: '协议到期日',
      width: 170,
      cell: ({ row }) => <ExpiryBadge date={row.agreementExpiry} threshold={AGREEMENT_EXPIRY_WINDOW_DAYS} />,
    },
    { colKey: 'reportsThisYear', title: '本年报备数', width: 110, align: 'right' },
    { colKey: 'conversionsThisYear', title: '本年转化数', width: 110, align: 'right' },
    {
      colKey: 'operation',
      title: '操作',
      width: 100,
      cell: ({ row }) => (
        <Button size="small" variant="text" theme="primary" onClick={() => patchParam('channel', row.id)}>
          查看详情
        </Button>
      ),
    },
  ];

  const activeCount = channels.filter((channel) => channel.status === 'active').length;
  const expiringCount = channels.filter((channel) => expiresWithin(channel.agreementExpiry, AGREEMENT_EXPIRY_WINDOW_DAYS)).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">渠道方管理</h1>
          <p className="page-subtitle">维护渠道方资质、合作状态与协议有效期；协议到期前 30 天在列表中高亮。</p>
        </div>
        <div className="stat-group">
          <div className="stat">
            <span className="stat-value">{channels.length}</span>
            <span className="stat-label">渠道方</span>
          </div>
          <div className="stat">
            <span className="stat-value">{activeCount}</span>
            <span className="stat-label">合作中</span>
          </div>
          <div className="stat">
            <span className="stat-value">{expiringCount}</span>
            <span className="stat-label">30 天内到期</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="filter-row" data-testid="channel-filters">
          <Space size={12} breakLine>
            <div className="filter-item">
              <span className="filter-label">状态</span>
              <Select value={status} options={STATUS_OPTIONS} onChange={(value) => patchParam('status', String(value))} style={{ width: 150 }} />
            </div>
            <div className="filter-item">
              <span className="filter-label">类型</span>
              <Select value={type} options={TYPE_OPTIONS} onChange={(value) => patchParam('type', String(value))} style={{ width: 150 }} />
            </div>
            <Checkbox checked={expiringSoon} onChange={(checked) => patchParam('expiring', checked ? '1' : '0')}>
              30 天内协议到期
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
          empty="没有符合条件的渠道方"
          onRowClick={(context) => patchParam('channel', String((context.row as Channel).id))}
        />
      </div>

      <div className="page-foot muted">数据基准日 {DATA_BASE_DATE} · 演示数据均为虚构内容</div>

      {activeChannel ? <ChannelDrawer key={activeChannel.id} channel={activeChannel} onClose={() => patchParam('channel', null)} /> : null}
    </div>
  );
}
