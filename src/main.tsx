import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'tdesign-react/es/style/index.css';
import './styles.css';
import { App } from './App';
import type { Role } from './types';

const params = new URLSearchParams(window.location.search);
const roleParam = params.get('role');
const initialRole: Role = roleParam === 'finance' || roleParam === 'ops_staff' ? roleParam : 'channel_manager';

const container = document.getElementById('root');
if (!container) throw new Error('缺少 #root 挂载节点');

createRoot(container).render(
  <BrowserRouter>
    <App initialRole={initialRole} />
  </BrowserRouter>,
);
