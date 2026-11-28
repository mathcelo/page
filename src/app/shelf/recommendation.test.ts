import { describe, expect, it } from 'vitest';

import { finishedLine } from './recommendation';

describe('finishedLine', () => {
  it.each([
    ['book', 'I read it in Nov 2026'],
    ['article', 'I read it in Nov 2026'],
    ['talk', 'I watched it in Nov 2026'],
  ] as const)('says how Marcelo took in a %s', (format, line) => {
    expect(finishedLine({ format, added: '2026-11-20' })).toBe(line);
  });

  it.each([
    ['2026-11-30', 'I read it in Nov 2026'],
    ['2026-12-01', 'I read it in Dec 2026'],
    ['2026-12-31', 'I read it in Dec 2026'],
    ['2027-01-01', 'I read it in Jan 2027'],
  ])('uses the month of %s in UTC', (added, line) => {
    expect(finishedLine({ format: 'book', added })).toBe(line);
  });
});
