import { Select } from 'tdesign-react';
import { ROLE_LABEL } from '../lib/permissions';
import { useSession } from '../store/session';
import type { Role } from '../types';

const OPTIONS = (Object.keys(ROLE_LABEL) as Role[]).map((role) => ({ label: ROLE_LABEL[role], value: role }));

/**
 * 演示用的身份切换（替代 S2-IAM 登录态）。生产接入后移除，角色来自登录会话；
 * 权限判断仍走 lib/permissions 的 can()，与真实接入保持同一套逻辑。
 */
export function RoleSwitcher() {
  const { role, setRole } = useSession();
  return (
    <div className="role-switcher">
      <span className="role-label">当前身份</span>
      <Select
        size="small"
        value={role}
        options={OPTIONS}
        onChange={(value) => setRole(String(value) as Role)}
        style={{ width: 132 }}
        data-testid="role-switcher"
      />
    </div>
  );
}
