import { render, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';
import type { Role } from '../types';

export function renderApp(route = '/referral/channels', role: Role = 'channel_manager') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App initialRole={role} />
    </MemoryRouter>,
  );
}
/**
 * TDesign 的 Button 渲染成 div.t-button，没有原生 button role，
 * 这里统一按可见文案定位，并以 t-is-disabled 类判定不可用状态。
 */
export function findButton(text: string, scope: HTMLElement = document.body): HTMLElement | null {
  const candidates = within(scope).queryAllByText(text);
  for (const node of candidates) {
    const button = node.closest('.t-button');
    if (button) return button as HTMLElement;
  }
  return null;
}

export function getButton(text: string, scope: HTMLElement = document.body): HTMLElement {
  const button = findButton(text, scope);
  if (!button) throw new Error(`未找到按钮：${text}`);
  return button;
}

export function isButtonDisabled(button: HTMLElement): boolean {
  return button.classList.contains('t-is-disabled') || button.hasAttribute('disabled');
}
