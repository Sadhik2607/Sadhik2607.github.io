// Browser and Node share the same import contract. One record per covered person.
export const headers = Object.freeze(['id', 'name', 'group', 'role', 'due', 'legacy', 'dues', 'grace', 'consent']);

function fail(row, message) {
  throw new Error(`Row ${row}: ${message}`);
}

// Record numbers include the header. A quoted newline stays in its field.
function* readRows(text, maxColumns = Infinity) {
  if (typeof text !== 'string') throw new Error('Choose a UTF-8 CSV file.');
  let number = 0;
  let i = text.startsWith('\uFEFF') ? 1 : 0;
  while (i < text.length) {
    const row = [];
    number++;
    while (true) {
      let value = '';
      if (text[i] === '"') {
        i++;
        while (true) {
          const end = text.indexOf('"', i);
          if (end < 0) fail(number, 'close the quoted field.');
          value += text.slice(i, end);
          i = end + 1;
          if (text[i] !== '"') break;
          value += '"';
          i++;
        }
        if (i < text.length && !',\r\n'.includes(text[i])) fail(number, 'unexpected text after a closing quote.');
      } else {
        const start = i;
        while (i < text.length && !',\r\n'.includes(text[i])) {
          if (text[i] === '"') fail(number, 'quote the whole field and double any internal quotes.');
          i++;
        }
        value = text.slice(start, i);
      }
      row.push(value);
      if (text[i] !== ',') break;
      if (row.length >= maxColumns) fail(number, 'too many fields. Put quotes around values containing commas.');
      i++;
    }
    yield row;
    if (text[i] === '\r') i++;
    if (text[i] === '\n') i++;
  }
}

export function parseCSV(text) {
  return Array.from(readRows(text));
}

// Disarm spreadsheet formulas even behind whitespace or invisible characters.
const formula = value => /^[\s\p{Cf}]*[=+@-]/u.test(value.normalize('NFKC')) || /^[\t\r\n]/.test(value);

function cell(input) {
  let value = String(input ?? '');
  if (typeof input !== 'number' && formula(value)) value = "'" + value;
  return /[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}

export function toCSV(rows) {
  return rows.map(row => row.map(cell).join(',')).join('\r\n') + (rows.length ? '\r\n' : '');
}

export function membersCSV(members) {
  return toCSV([headers, ...members.map(m => headers.map(k => k === 'dues' ? (m.dues / 100).toFixed(2) : m[k]))]);
}

export function parseMembers(text) {
  if (typeof text !== 'string') throw new Error('Choose a UTF-8 CSV file.');
  if (text.length > 2097152 || new TextEncoder().encode(text).length > 2097152) {
    throw new Error('Choose a CSV file no larger than 2 MB.');
  }
  const rows = readRows(text, headers.length);
  const columns = (rows.next().value || []).map(c => c.trim().toLowerCase());
  if (columns.length !== headers.length || !headers.every(k => columns.includes(k))) {
    fail(1, 'include exactly these headers once each, in any order: ' + headers.join(', ') + '.');
  }
  const order = headers.map(k => columns.indexOf(k));
  const members = [], ids = new Set(), groups = new Map();
  let n = 1;
  for (const row of rows) {
    n++;
    if (row.length === 1 && row[0].trim() === '') continue;
    if (members.length === 2000) fail(n, 'the file can contain up to 2,000 members.');
    if (row.length !== headers.length) fail(n, 'expected nine fields. Put quotes around values containing commas.');
    const m = Object.fromEntries(headers.map((k, j) => [k, row[order[j]].trim().normalize('NFC')]));
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(m.id)) fail(n, 'use an ID of 1–32 letters, digits, hyphens or underscores starting with a letter or digit.');
    if (ids.has(m.id)) fail(n, 'duplicate ID. Give each member a unique ID.');
    ids.add(m.id);
    for (const k of ['name', 'group']) {
      const max = k === 'name' ? 64 : 60;
      const value = m[k];
      if (k === 'group' && !value) continue;
      if (!/[^\s\p{Cf}]/u.test(value) || /[\p{Cc}\uFFFD\u2028-\u202E\u2066-\u2069]/u.test(value) || [...value].length > max) {
        fail(n, `use a single-line ${k} of 1–${max} visible characters.`);
      }
      if (formula(value)) fail(n, `${k} must not begin with =, +, - or @.`);
    }
    if (!['individual', 'coordinator', 'seat'].includes(m.role)) fail(n, 'set role to individual, coordinator or seat.');
    if (m.role === 'individual' ? m.group : !m.group) fail(n, 'leave group blank for individuals and specify it for coordinators and seats.');
    const date = new Date(m.due + 'T00:00:00Z');
    if (!/^20\d\d-\d\d-\d\d$/.test(m.due) || m.due < '2001' || m.due >= '2099' || !Number.isFinite(+date) || date.toISOString().slice(0, 10) !== m.due) {
      fail(n, 'use a valid due date from 2001 to 2098 in YYYY-MM-DD format.');
    }
    if (!['clear', 'paid', 'retry', 'unknown'].includes(m.legacy)) fail(n, 'set legacy to clear, paid, retry or unknown.');
    if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(m.dues)) fail(n, 'use CAD dues such as 195.50, without symbols or commas.');
    const [dollars, fraction = ''] = m.dues.split('.');
    m.dues = Number(dollars) * 100 + Number(fraction.padEnd(2, '0'));
    if (!m.dues || m.dues > 10000000) fail(n, 'dues must be between 0.01 and 100000.00 CAD.');
    if (!/^\d{1,2}$/.test(m.grace) || Number(m.grace) > 90) fail(n, 'grace must be a whole number of days from 0 to 90.');
    m.grace = Number(m.grace);
    if (!['yes', 'no'].includes(m.consent)) fail(n, 'set consent to yes or no.');
    if (m.group) {
      const key = m.group.toLowerCase();
      if (!groups.has(key)) groups.set(key, { first: m, row: n, count: 0, leads: 0 });
      const g = groups.get(key);
      for (const k of ['group', 'due', 'legacy', 'dues', 'grace']) {
        if (m[k] !== g.first[k]) fail(n, `match the ${k} on row ${g.row} for this group, including capitalization.`);
      }
      if (++g.count > 100) fail(n, 'a group may have at most 100 people.');
      if (m.role === 'coordinator' && ++g.leads > 1) fail(n, 'only one coordinator is allowed per group.');
    }
    members.push(m);
  }
  if (!members.length) throw new Error('Add at least one member below the header.');
  for (const g of groups.values()) {
    if (!g.leads || g.count < 2) fail(g.row, 'each group needs one coordinator and at least one seat.');
  }
  return members;
}
