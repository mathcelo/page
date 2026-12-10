import { describe, expect, it } from 'vitest';

import { recommendationDateLine } from './recommendation';

describe('recommendationDateLine', () => {
  it.each([
    ['book', 'I read it in Nov 2026'],
    ['article', 'I read it in Nov 2026'],
    ['talk', 'I watched it in Nov 2026'],
    ['repository', 'Added in Nov 2026'],
  ] as const)('labels the date for format %s', (format, line) => {
    expect(recommendationDateLine({ format, added: '2026-11-20' })).toBe(line);
  });

  it.each([
    ['2026-11-30', 'I read it in Nov 2026'],
    ['2026-12-01', 'I read it in Dec 2026'],
    ['2026-12-31', 'I read it in Dec 2026'],
    ['2027-01-01', 'I read it in Jan 2027'],
  ])('uses the month of %s in UTC', (added, line) => {
    expect(recommendationDateLine({ format: 'book', added })).toBe(line);
  });
});
