import { DATA_BASE_DATE } from '../config';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** 把 YYYY-MM-DD 或 ISO 时间串解析为 UTC 零点，避免本地时区把日期推前一天。 */
export function toUtcDate(value: string): Date {
  const datePart = value.slice(0, 10);
  const [y, m, d] = datePart.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(value: string, days: number): string {
  const next = new Date(toUtcDate(value).getTime() + days * MS_PER_DAY);
  return next.toISOString().slice(0, 10);
}

/** 目标日期减基准日期的天数；结果为负表示已过期。 */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtcDate(to).getTime() - toUtcDate(from).getTime()) / MS_PER_DAY);
}

export function daysUntil(target: string, base: string = DATA_BASE_DATE): number {
  return daysBetween(base, target);
}

/** 未到期且剩余天数不高于窗口值。 */
export function expiresWithin(target: string, windowDays: number, base: string = DATA_BASE_DATE): boolean {
  const remaining = daysUntil(target, base);
  return remaining >= 0 && remaining <= windowDays;
}

export function formatDateTime(value: string): string {
  return value.replace('T', ' ').slice(0, 16);
}

export function formatDate(value: string): string {
  return value.slice(0, 10);
}

export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
