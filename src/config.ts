/**
 * 演示环境的固定"今天"。
 *
 * 列表里的"30 天内协议到期""7 天内保护期到期"都是相对日期判断，若直接取
 * 系统时间，同一份 mock 数据在不同日期会给出不同结果，单测与截图就不可复现。
 * 这里把数据基准日和判定基准日绑定为同一天，README 与页面头部都会显示该日期。
 * 接入真实接口时，把 `dataBaseDate` 换成服务端下发的当前日期即可。
 */
export const DATA_BASE_DATE = '2026-12-02';

export const AGREEMENT_EXPIRY_WINDOW_DAYS = 30;
export const PROTECTION_EXPIRY_WINDOW_DAYS = 7;
export const PROTECTION_EXTEND_DAYS = 30;
