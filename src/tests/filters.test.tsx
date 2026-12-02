import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { getButton, renderApp } from './helpers';

function count(): string {
  return screen.getByTestId('result-count').textContent ?? '';
}

describe('列表筛选', () => {
  it('渠道方列表默认展示全部 8 条', () => {
    renderApp('/referral/channels');
    expect(count()).toContain('8');
    expect(screen.getAllByTestId('channel-name')).toHaveLength(8);
  });

  it('按状态筛选已驳回只剩 1 条', () => {
    renderApp('/referral/channels?status=rejected');
    expect(count()).toContain('1');
    expect(screen.queryByText('海川供应链服务有限公司')).toBeNull();
  });

  it('按类型筛选商协会只剩 2 条', () => {
    renderApp('/referral/channels?type=association');
    expect(count()).toContain('2');
  });

  it('30 天内协议到期只剩 2 条', () => {
    renderApp('/referral/channels?expiring=1');
    expect(count()).toContain('2');
    expect(screen.getByText('云栖企业服务有限公司')).toBeInTheDocument();
    expect(screen.getByText('恒信财税咨询有限公司')).toBeInTheDocument();
  });

  it('报备列表默认 30 条', () => {
    renderApp('/referral/reports');
    expect(count()).toContain('30');
    expect(screen.getAllByTestId('report-code')).toHaveLength(30);
  });

  it('按状态筛选争议中只剩 3 条', () => {
    renderApp('/referral/reports?status=disputed');
    expect(count()).toContain('3');
    expect(screen.getAllByTestId('report-code')).toHaveLength(3);
  });

  it('7 天内保护期到期只剩 3 条（排除已驳回与已到期）', () => {
    renderApp('/referral/reports?expiring=1');
    expect(count()).toContain('3');
    expect(screen.getByText('RP-2026-0105')).toBeInTheDocument();
    expect(screen.queryByText('RP-2026-0130')).toBeNull();
  });

  it('按报备方类型筛选内部员工只剩 2 条', () => {
    renderApp('/referral/reports?reporterType=staff');
    expect(count()).toContain('2');
  });

  it('点击重置筛选恢复全部 30 条', () => {
    renderApp('/referral/reports?status=disputed');
    expect(count()).toContain('3');
    fireEvent.click(getButton('重置筛选'));
    expect(count()).toContain('30');
  });
});