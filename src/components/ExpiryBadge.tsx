import { DATA_BASE_DATE } from '../config';
import { daysUntil } from '../lib/date';

/**
 * 到期提示：不高于阈值时给出醒目文案，已过期单独提示。
 * 阈值与列表筛选共用同一套日期函数，避免"筛选命中但列表不显示剩余天数"的不一致。
 */
export function ExpiryBadge({ date, threshold }: { date: string; threshold: number }) {
  const remaining = daysUntil(date, DATA_BASE_DATE);
  const className = remaining < 0 ? 'expiry expiry-over' : remaining <= threshold ? 'expiry expiry-soon' : 'expiry';
  const text = remaining < 0 ? `已过期 ${Math.abs(remaining)} 天` : remaining === 0 ? '今日到期' : `剩余 ${remaining} 天`;
  return (
    <div className="expiry-cell">
      <span>{date}</span>
      <span className={className} data-testid="expiry-badge">{text}</span>
    </div>
  );
}
