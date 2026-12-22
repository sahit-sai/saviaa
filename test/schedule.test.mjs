import test from 'node:test';
import assert from 'node:assert/strict';
import { fittingDays, slotStart } from '../lib/schedule.js';

const at = (d, now, taken) => fittingDays(taken, [], now).find(x => x.date === d);
const open = day => day.groups.flatMap(g => g.slots).filter(s => s.open).map(s => s.time);

test('slot times are Vizag time', () => {
  assert.equal(new Date(slotStart('2026-12-22', '12:15 PM')).toISOString(), '2026-12-22T06:45:00.000Z');
  assert.equal(new Date(slotStart('2026-12-22', '07:15 PM')).toISOString(), '2026-12-22T13:45:00.000Z');
});
test('days start from today in Vizag, not UTC', () => {
  assert.equal(fittingDays([], [], Date.parse('2026-12-22T19:00:00Z'))[0].date, '2026-12-23');
});
test('Sundays start at 3 pm', () => {
  const sunday = at('2026-12-27', Date.parse('2026-12-22T00:00:00Z'));
  assert.deepEqual(open(sunday), ['03:45 PM', '04:45 PM', '05:30 PM', '06:30 PM', '07:15 PM']);
  assert.equal(at('2026-12-26', Date.parse('2026-12-22T00:00:00Z')).groups.length, 3);
});
test('past and taken times are closed', () => {
  const now = Date.parse('2026-12-22T09:00:00Z'); // 2:30 PM in Vizag
  assert.deepEqual(open(at('2026-12-22', now, [{ date: '2026-12-22', slot: '05:30 PM' }])), ['03:45 PM', '04:45 PM', '06:30 PM', '07:15 PM']);
});
test('days off have no open times', () => {
  const now = Date.parse('2026-12-22T00:00:00Z');
  assert.deepEqual(open(fittingDays([], ['2026-12-25'], now).find(d => d.date === '2026-12-25')), []);
  assert.equal(open(fittingDays([], ['2026-12-25'], now).find(d => d.date === '2026-12-24')).length, 9);
});
