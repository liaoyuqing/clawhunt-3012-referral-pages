import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { DATA_BASE_DATE } from './config';
import { RoleSwitcher } from './components/RoleSwitcher';
import { SessionProvider } from './store/session';
import { ReferralStoreProvider } from './store/referral-store';
import { ChannelListPage } from './pages/ChannelListPage';
import { ReportListPage } from './pages/ReportListPage';
import type { Role } from './types';

export function App({ initialRole = 'channel_manager' }: { initialRole?: Role }) {
  return (
    <SessionProvider initialRole={initialRole}>
      <ReferralStoreProvider>
        <div className="app-shell">
          <header className="app-header">
            <div className="brand">
              <span className="brand-mark">会</span>
              <div>
                <div className="brand-title">会员空间 · 员工工作台</div>
                <div className="brand-sub">渠道与转介绍</div>
              </div>
            </div>
            <nav className="app-nav">
              <NavLink to="/referral/channels" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
                渠道方管理
              </NavLink>
              <NavLink to="/referral/reports" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
                报备复核
              </NavLink>
            </nav>
            <div className="header-right">
              <span className="muted">数据基准日 {DATA_BASE_DATE}</span>
              <RoleSwitcher />
            </div>
          </header>
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Navigate to="/referral/channels" replace />} />
              <Route path="/referral/channels" element={<ChannelListPage />} />
              <Route path="/referral/reports" element={<ReportListPage />} />
              <Route path="*" element={<Navigate to="/referral/channels" replace />} />
            </Routes>
          </main>
        </div>
      </ReferralStoreProvider>
    </SessionProvider>
  );
}
