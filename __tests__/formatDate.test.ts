import { formatRelativeTime, formatShortTime } from '../src/utils/formatDate';

describe('formatDate utilities', () => {
  test('formatRelativeTime renders Vietnamese relative strings', () => {
    const now = new Date().toISOString();
    expect(formatRelativeTime(now)).toBe('Vừa xong');

    const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    expect(formatRelativeTime(tenMinsAgo)).toBe('10 phút trước');

    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    expect(formatRelativeTime(twoHoursAgo)).toBe('2 giờ trước');

    expect(formatRelativeTime('invalid')).toBe('');
  });

  test('formatShortTime formats HH:MM', () => {
    const d = new Date(2026, 0, 1, 9, 5);
    expect(formatShortTime(d.toISOString())).toBe('09:05');
  });
});
