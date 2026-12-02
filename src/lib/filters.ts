import { AGREEMENT_EXPIRY_WINDOW_DAYS, PROTECTION_EXPIRY_WINDOW_DAYS } from '../config';
import type { Channel, ChannelStatus, ChannelType, ReferralReport, ReportStatus, ReporterType } from '../types';
import { expiresWithin } from './date';

export interface ChannelFilters {
  status: ChannelStatus | 'all';
  type: ChannelType | 'all';
  expiringSoon: boolean;
}

export interface ReportFilters {
  status: ReportStatus | 'all';
  reporterType: ReporterType | 'all';
  expiringSoon: boolean;
}

/** 已驳回/已终止的报备不再占用保护期，不进入"7 天内到期"统计。 */
const ACTIVE_REPORT_STATUS: ReportStatus[] = ['submitted', 'verifying', 'registered', 'disputed'];

export function filterChannels(channels: Channel[], filters: ChannelFilters): Channel[] {
  return channels.filter((channel) => {
    if (filters.status !== 'all' && channel.status !== filters.status) return false;
    if (filters.type !== 'all' && channel.type !== filters.type) return false;
    if (filters.expiringSoon && !expiresWithin(channel.agreementExpiry, AGREEMENT_EXPIRY_WINDOW_DAYS)) return false;
    return true;
  });
}

export function filterReports(reports: ReferralReport[], filters: ReportFilters): ReferralReport[] {
  return reports.filter((report) => {
    if (filters.status !== 'all' && report.status !== filters.status) return false;
    if (filters.reporterType !== 'all' && report.reporterType !== filters.reporterType) return false;
    if (filters.expiringSoon) {
      if (!ACTIVE_REPORT_STATUS.includes(report.status)) return false;
      if (!expiresWithin(report.protectionUntil, PROTECTION_EXPIRY_WINDOW_DAYS)) return false;
    }
    return true;
  });
}
