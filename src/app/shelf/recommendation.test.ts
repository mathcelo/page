import { describe, expect, it } from 'vitest';

import { formatDateLine } from './recommendation';

describe('formatDateLine', () => {
  it.each([
    ['book', 'I read it in Nov 2026'],
    ['article', 'I read it in Nov 2026'],
    ['talk', 'I watched it in Nov 2026'],
  ] as const)('says how Marcelo took in a %s', (format, line) => {
    expect(formatDateLine({ format, added: '2026-11-20T00:00:00.000Z' })).toBe(line);
  });

  it('uses the UTC month on the first day of a month', () => {
    expect(formatDateLine({ format: 'book', added: '2026-12-01T00:00:00.000Z' })).toBe(
      'I read it in Dec 2026'
    );
  });

  it('uses the UTC month on the last moment of a month', () => {
    expect(formatDateLine({ format: 'talk', added: '2026-12-31T23:59:59.999Z' })).toBe(
      'I watched it in Dec 2026'
    );
  });
});
