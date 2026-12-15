import test from 'node:test';
import assert from 'node:assert/strict';
import { headers, parseCSV, parseMembers, toCSV, membersCSV } from './io.js';

const one = {
  id: 'T_12-A', name: '李, "Zoe" Çelik', group: '', role: 'individual', due: '2028-02-29',
  legacy: 'retry', dues: 19505, grace: 30, consent: 'yes'
};
const lead = { ...one, group: 'Coast, Inc.', role: 'coordinator', legacy: 'clear', dues: 95000 };
const seat = { ...lead, id: 'T2', role: 'seat', consent: 'no', name: 'Irene' };
const csv = (changes = {}) => toCSV([headers, headers.map(key => ({ ...one, dues: '195.05', ...changes })[key])]);

test('CSV reads BOM, commas, escaped quotes, embedded newlines, bare CR and empty fields', () => {
  assert.deepEqual(parseCSV('\uFEFF"ACME, Ltd.","a""b",\r\n"two\nlines",,s\r,,x\n,,'),
    [['ACME, Ltd.', 'a"b', ''], ['two\nlines', '', 's'], ['', '', 'x'], ['', '', '']]);
  assert.deepEqual(parseCSV(''), []);
  for (const invalid of ['a"b', '"a', '"a"b']) assert.throws(() => parseCSV(invalid), /Row 1/);
});

test('members round trip with exact cents, arbitrary column order, UTF-8 and blank lines', () => {
  const people = [seat, lead, { ...one, id: 't3', dues: 1 }, { ...one, id: 't4', dues: 10000000 }];
  const file = membersCSV(people);
  assert.deepEqual(parseMembers(file), people);
  const columns = [...headers].reverse();
  const reordered = toCSV([columns.map(k => k.toUpperCase()), people.map(() => '').slice(0, 1),
    columns.map(k => (k === 'dues' ? '195.05' : one[k]))]);
  assert.deepEqual(parseMembers('\uFEFF' + reordered), [one]);
  assert.equal(parseMembers(csv({ dues: '195.5' }))[0].dues, 19550);
});

test('reject invalid schema, values, calendar dates and duplicate IDs', () => {
  for (const row of [
    { id: '-1' }, { id: 'a b' }, { id: 'x'.repeat(33) }, { name: '' }, { name: 'x'.repeat(65) },
    { due: '2027-02-29' }, { due: '2026-04-31' }, { due: '2100-01-01' }, { due: '01-01-2027' },
    { legacy: '' }, { legacy: 'ok' }, { grace: '91' }, { grace: '1.5' }, { consent: 'true' },
    { group: 'Unassigned' }, { role: 'seat' }, { role: 'member' }, { dues: '9e3' },
    { dues: '100000.01' }, { dues: '0' }, { dues: '0.001' }, { dues: '' }
  ]) assert.throws(() => parseMembers(csv(row)), /Row 2/);
  assert.throws(() => parseMembers(csv().replace('id,name', 'id,id')), /Row 1/);
  assert.throws(() => parseMembers(membersCSV([one, one])), /Row 3: duplicate/);
  assert.throws(() => parseMembers(csv() + 'short,row'), /Row 3/);
  assert.throws(() => parseMembers(membersCSV([])), /at least one/);
});

test('group billing records must agree and name exactly one coordinator', () => {
  for (const invalid of [
    [seat], [lead], [seat, { ...lead, role: 'seat' }], [lead, { ...seat, role: 'coordinator' }],
    ...[{ group: 'COAST, INC.' }, { due: '2029-12-31' }, { legacy: 'unknown' }, { dues: 1 }, { grace: 7 }]
      .map(change => [lead, { ...seat, ...change }])
  ]) assert.throws(() => parseMembers(membersCSV(invalid)), /Row [23]/);
  const seats = Array.from({ length: 100 }, (_, i) => ({ ...seat, id: 'A' + i }));
  assert.throws(() => parseMembers(membersCSV([lead, ...seats])), /100 people/);
});

test('spreadsheet formula triggers are rejected on import and neutralized on export', () => {
  for (const value of ['=1+2', '+cmd', '-2', '  @x', '＝3', '\u200b=1']) {
    assert.throws(() => parseMembers(csv().replace('"李, ""Zoe"" Çelik"', value)), /Row 2/);
    assert.throws(() => parseMembers(membersCSV([lead, seat]).replaceAll('"Coast, Inc."', value)), /Row 2/);
    assert.equal(parseCSV(toCSV([[value]]))[0][0], "'" + value);
  }
  assert.equal(toCSV([[-195, null]]), '-195,\r\n');
});

test('enforce member and byte limits, including multibyte text', () => {
  const people = Array.from({ length: 2001 }, (_, i) => ({ ...one, id: 'U' + i }));
  assert.throws(() => parseMembers(membersCSV(people)), /2,000/);
  assert.equal(parseMembers(membersCSV(people.slice(1))).length, 2000);
  assert.throws(() => parseMembers('李'.repeat(700000)), /2 MB/);
});
