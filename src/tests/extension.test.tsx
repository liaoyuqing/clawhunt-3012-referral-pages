import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { getButton, isButtonDisabled, renderApp } from './helpers';
import { REPORTS } from '../mock/reports';
import { ReferralStoreProvider, useReferralStore } from '../store/referral-store';

function ExtendHarness() {
  const store = useReferralStore();
  const target = store.reports.find((report) => report.id === 'rpt-003');
  return (
    <div>
      <span data-testid="until">{target?.protectionUntil}</span>
      <span data-testid="count">{target?.extendCount}</span>
      <span data-testid="extended">{String(target?.extended)}</span>
      <button type="button" onClick={() => store.extendProtection('rpt-003')}>
        run-extend
      </button>
    </div>
  );
}

describe('AC1 已延长过保护期的报备，延长按钮不可用', () => {
  it('RP-2026-0107 的延长保护期按钮为不可用状态并给出限用提示', () => {
    renderApp('/referral/reports?report=rpt-007');
    const wrap = screen.getByTestId('extend-protection-wrap');
    const button = getButton('延长保护期', wrap);
    expect(isButtonDisabled(button)).toBe(true);
    expect(button.className).toContain('t-is-disabled');
    expect(screen.getByTestId('extend-limit-hint')).toHaveTextContent('每单仅可延长一次');
  });

  it.each(['rpt-007', 'rpt-012'])('两条已延长报备（%s）按钮均不可用', (id) => {
    renderApp(`/referral/reports?report=${id}`);
    const button = getButton('延长保护期', screen.getByTestId('extend-protection-wrap'));
    expect(isButtonDisabled(button)).toBe(true);
  });

  it('未延长过的报备按钮可用，延长一次后变为不可用且保护期增加 30 天', () => {
    renderApp('/referral/reports?report=rpt-003');
    const before = getButton('延长保护期', screen.getByTestId('extend-protection-wrap'));
    expect(isButtonDisabled(before)).toBe(false);
    expect(screen.getByTestId('protection-until')).toHaveTextContent('2026-12-20');

    fireEvent.click(before);

    const after = getButton('延长保护期', screen.getByTestId('extend-protection-wrap'));
    expect(isButtonDisabled(after)).toBe(true);
    expect(screen.getByTestId('protection-until')).toHaveTextContent('2027-01-19');
    expect(screen.getByTestId('extend-limit-hint')).toBeInTheDocument();
  });

  it('数据层兜底：同一报备连续调用两次只生效一次', () => {
    const { getByText, getByTestId } = render(
      <ReferralStoreProvider>
        <ExtendHarness />
      </ReferralStoreProvider>,
    );
    fireEvent.click(getByText('run-extend'));
    expect(getByTestId('count').textContent).toBe('1');
    fireEvent.click(getByText('run-extend'));
    expect(getByTestId('count').textContent).toBe('1');
    expect(getByTestId('extended').textContent).toBe('true');
  });

  it('mock 数据里恰好 2 条报备延长过保护期', () => {
    expect(REPORTS.filter((report) => report.extended)).toHaveLength(2);
  });
});
