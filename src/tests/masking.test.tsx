import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { accountTail, maskAccountNo, maskName, maskPhone } from '../lib/mask';
import { CHANNELS } from '../mock/channels';
import { REPORTS } from '../mock/reports';
import { getButton, renderApp } from './helpers';

describe('收款信息脱敏', () => {
  it('账号只保留末 4 位，其余按 4 位分组打码', () => {
    expect(maskAccountNo('6217 0000 0000 4821')).toBe('**** **** **** 4821');
    expect(accountTail('6217 0000 0000 4821')).toBe('4821');
  });

  it('户名中间字符打码，手机号中间 4 位打码', () => {
    expect(maskName('云栖企业服务有限公司')).toBe('云********司');
    expect(maskPhone('13800001201')).toBe('138****1201');
  });

  it('抽屉默认展示脱敏账号，点击后可查看完整账号并再次隐藏', () => {
    renderApp('/referral/channels?channel=ch-001', 'channel_manager');
    const account = screen.getByTestId('bank-account');
    expect(account.textContent).toContain('4821');
    expect(account.textContent).not.toContain('6217');

    fireEvent.click(getButton('显示完整账号'));
    expect(screen.getByTestId('bank-account').textContent).toContain('6217 0000 0000 4821');

    fireEvent.click(getButton('隐藏完整账号'));
    expect(screen.getByTestId('bank-account').textContent).not.toContain('6217');
  });
});

describe('mock 数据契约', () => {
  it('8 个渠道方、30 条报备', () => {
    expect(CHANNELS).toHaveLength(8);
    expect(REPORTS).toHaveLength(30);
  });

  it('报备方类型覆盖渠道方、内部员工与合作机构', () => {
    const types = new Set(REPORTS.map((report) => report.reporterType));
    expect(types.has('channel')).toBe(true);
    expect(types.has('staff')).toBe(true);
    expect(types.has('partner')).toBe(true);
  });
});