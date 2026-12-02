import { Tag } from 'tdesign-react';
import type { ChannelStatus, ReportStatus } from '../types';
import { CHANNEL_STATUS_LABEL, CHANNEL_STATUS_THEME, REPORT_STATUS_LABEL, REPORT_STATUS_THEME } from '../lib/permissions';

export function ChannelStatusTag({ status }: { status: ChannelStatus }) {
  return (
    <Tag theme={CHANNEL_STATUS_THEME[status]} variant="light" size="small">
      {CHANNEL_STATUS_LABEL[status]}
    </Tag>
  );
}

export function ReportStatusTag({ status }: { status: ReportStatus }) {
  return (
    <Tag theme={REPORT_STATUS_THEME[status]} variant="light" size="small">
      {REPORT_STATUS_LABEL[status]}
    </Tag>
  );
}
