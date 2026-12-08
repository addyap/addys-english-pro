// Unit tests for the anonymous item data (api/_lib/item-data.ts). Run: npm run test:unit
import { describe, expect, test } from 'bun:test';
import { ITEM_COLUMNS, itemCsv, parseItemAnswers } from '../../api/_lib/item-data';

describe('item data', () => {
  test('keeps known ids with valid choices, drops the rest', () => {
    const a = parseItemAnswers({
      grammar: { 'B1-01': -1, 'B1-02': 0, 'B1-03': 3, 'B1-04': 4, 'B1-05': 1.5, 'nope': 0, '<script>': 1 },
      comp: { 'R-B1-1-1': 0, 'R-B1-1-2': -1, 'R-B1-1-3': 2, 'R-C1-1-1': 0 },
    }, ['R-B1-1']);
    expect(a.grammar).toEqual({ 'B1-01': -1, 'B1-02': 0, 'B1-03': 3 });
    // -1 is grammar only; a question from an item the taker wasn't given is dropped.
    expect(a.comp).toEqual({ 'R-B1-1-1': 0, 'R-B1-1-3': 2 });
  });

  test('garbage in, empty out', () => {
    for (const raw of [null, undefined, 'x', 42, [], { grammar: [1, 2], comp: 'x' }]) {
      expect(parseItemAnswers(raw, [])).toEqual({ grammar: {}, comp: {} });
    }
  });

  test('the CSV has one row per answer and nothing personal', () => {
    const { csv, rows } = itemCsv({
      testId: 'abc12345',
      date: '2026-12-08',
      answers: { grammar: { 'B1-01': 0, 'B1-02': -1 }, comp: { 'L-B2-2-1': 2 } },
      takerGrammar: 'B1',
      takerReading: 4,
      takerListening: 3,
      enrolled: true,
    });
    const lines = csv.trim().split('\n');
    expect(rows).toBe(3);
    expect(lines[0]).toBe(ITEM_COLUMNS.join(','));
    expect(lines[1]).toBe('abc12345,2026-12-08,grammar,B1,B1-01,0,1,B1,4,3,1');
    expect(lines[2]).toBe('abc12345,2026-12-08,grammar,B1,B1-02,-1,0,B1,4,3,1');
    expect(lines[3]).toBe('abc12345,2026-12-08,listening,B2,L-B2-2-1,2,0,B1,4,3,1');
    expect(csv).not.toMatch(/@/);
  });
});
