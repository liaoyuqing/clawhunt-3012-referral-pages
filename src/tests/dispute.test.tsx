import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { getButton, renderApp } from './helpers';

describe('AC2 争议抽屉的双人审批进度', () => {
  it('只有渠道经理已审批时，进度显示「待另一方审批」且两个角色进度都在', () => {
    renderApp('/referral/reports?report=rpt-009');

    const progress = screen.getByTestId('approval-progress');
    expect(within(progress).getByTestId('approval-summary')).toHaveTextContent('待另一方审批');

    const manager = within(progress).getByTestId('approval-channel_manager');
    expect(manager).toHaveTextContent('渠道经理');
    expect(manager).toHaveTextContent('已通过');

    const finance = within(progress).getByTestId('approval-finance');
    expect(finance).toHaveTextContent('财务');
    expect(finance).toHaveTextContent('待审批');
  });

  it('双方都已审批时显示「双方已审批，争议可结案」', () => {
    renderApp('/referral/reports?report=rpt-020');
    expect(screen.getByTestId('approval-summary')).toHaveTextContent('双方已审批，争议可结案');
    expect(screen.getByTestId('approval-summary')).toHaveTextContent('2/2');
  });

  it('双方都未审批时显示「待双方审批」', () => {
    renderApp('/referral/reports?report=rpt-024');
    expect(screen.getByTestId('approval-summary')).toHaveTextContent('待双方审批');
    expect(screen.getByTestId('approval-summary')).toHaveTextContent('0/2');
  });

  it('财务身份补审后，进度从「待另一方审批」变为双方已审批', () => {
    renderApp('/referral/reports?report=rpt-009', 'finance');
    expect(screen.getByTestId('approval-summary')).toHaveTextContent('待另一方审批');

    fireEvent.click(getButton('以财务身份审批通过'));

    expect(screen.getByTestId('approval-summary')).toHaveTextContent('双方已审批，争议可结案');
    expect(screen.getByTestId('approval-finance')).toHaveTextContent('已通过');
  });

  it('渠道经理在争议中只能以渠道经理身份审批，看不到财务审批按钮', () => {
    renderApp('/referral/reports?report=rpt-024', 'channel_manager');
    expect(getButton('以渠道经理身份审批通过')).toBeTruthy();
    expect(screen.queryByText('以财务身份审批通过')).toBeNull();
  });

  it('已审批的角色不再看到审批按钮', () => {
    renderApp('/referral/reports?report=rpt-009', 'channel_manager');
    expect(screen.queryByTestId('dispute-approve-actions')).toBeNull();
    expect(screen.getByTestId('dispute-no-action')).toHaveTextContent('已完成审批');
  });
});
