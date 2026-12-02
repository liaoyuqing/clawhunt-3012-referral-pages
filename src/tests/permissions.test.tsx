import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { findButton, renderApp } from './helpers';

const REVIEW_BUTTONS = ['审核通过', '驳回'];
const STATUS_BUTTONS = ['暂停合作', '恢复合作', '终止合作'];

function expectNoButtons(names: string[]) {
  for (const name of names) {
    expect(findButton(name)).toBeNull();
  }
}

describe('AC3 非 channel_manager 角色看不到审核与状态变更按钮', () => {
  it('渠道经理在待审核渠道方详情里能看到审核按钮', () => {
    renderApp('/referral/channels?channel=ch-003', 'channel_manager');
    expect(findButton('审核通过')).not.toBeNull();
    expect(findButton('驳回')).not.toBeNull();
  });

  it('渠道经理在合作中渠道方详情里能看到暂停与终止按钮', () => {
    renderApp('/referral/channels?channel=ch-001', 'channel_manager');
    expect(findButton('暂停合作')).not.toBeNull();
    expect(findButton('终止合作')).not.toBeNull();
  });

  it('对接员工在待审核渠道方详情里看不到审核按钮与状态变更按钮', () => {
    renderApp('/referral/channels?channel=ch-003', 'ops_staff');
    expectNoButtons([...REVIEW_BUTTONS, ...STATUS_BUTTONS]);
    expect(screen.queryByTestId('channel-review-actions')).toBeNull();
    expect(screen.queryByTestId('channel-status-actions')).toBeNull();
    expect(screen.queryByTestId('agreement-form')).toBeNull();
  });

  it('对接员工在合作中渠道方详情里看不到暂停与终止按钮', () => {
    renderApp('/referral/channels?channel=ch-001', 'ops_staff');
    expectNoButtons(STATUS_BUTTONS);
  });

  it('财务角色同样看不到渠道方审核与状态变更按钮', () => {
    renderApp('/referral/channels?channel=ch-003', 'finance');
    expectNoButtons([...REVIEW_BUTTONS, ...STATUS_BUTTONS]);
  });

  it('对接员工在报备详情里看不到驳回与延长保护期按钮，但保留核实权限', () => {
    renderApp('/referral/reports?report=rpt-003', 'ops_staff');
    expectNoButtons(['驳回报备', '延长保护期']);
    expect(screen.getByTestId('verify-block')).toBeInTheDocument();
    expect(screen.queryByTestId('extend-block')).toBeNull();
  });

  it('财务在报备详情里只有争议审批入口，没有报备驳回与延长入口', () => {
    renderApp('/referral/reports?report=rpt-009', 'finance');
    expectNoButtons(['驳回报备', '延长保护期']);
    expect(findButton('以财务身份审批通过')).not.toBeNull();
  });
});
