/**
 * 收款信息脱敏：账号只保留末 4 位，其余按每 4 位分组打码；
 * 户名保留首字与末字，中间用 * 代替（两字姓名只保留首字）。
 */
export function maskAccountNo(accountNo: string): string {
  const digits = accountNo.replace(/\s+/g, '');
  const tail = digits.slice(-4);
  const head = '*'.repeat(Math.max(digits.length - 4, 0));
  const masked = head + tail;
  return masked.replace(/(.{4})/g, '$1 ').trim();
}

/** 仅用于展示尾号，例如"招商银行 · 尾号 4821"。 */
export function accountTail(accountNo: string): string {
  return accountNo.replace(/\s+/g, '').slice(-4);
}

export function maskName(name: string): string {
  if (name.length <= 1) return name;
  if (name.length === 2) return name[0] + '*';
  return name[0] + '*'.repeat(name.length - 2) + name[name.length - 1];
}

export function maskPhone(phone: string): string {
  return phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
}
