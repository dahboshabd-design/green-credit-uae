import { bills, categories, fundingSources, locations } from './data.mjs';

export const defaults = { rates: { plastic: 100, aluminium: 150, paper: 0, general: 0 }, cap: 2000 };
export const initialFunding = { csr: 150000, sponsorship: 100000, recovery: 0, environmental: 0, institutional: 0 };
export const emptyLog = () => ({ version: 1, events: [] });

function requireRule(condition, code) {
  if (!condition) throw new Error(code);
}

function integer(value, min, max, code) {
  requireRule(Number.isSafeInteger(value) && value >= min && value <= max, code);
  return value;
}

// Convert decimal entry to integer grams or fils without floating-point rounding.
export function scaled(value, places, code = 'badWeight') {
  const normalized = String(value).trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15)).replace('٫', '.');
  const match = /^(\d+)(?:\.(\d+))?$/.exec(normalized);
  requireRule(match && (match[2]?.length ?? 0) <= places, code);
  const result = Number(match[1] + (match[2] ?? '').padEnd(places, '0'));
  requireRule(Number.isSafeInteger(result), code);
  return result;
}

export function monthOf(time) {
  // UAE civil time is UTC+04:00 year-round.
  return new Date(Date.parse(time) + 4 * 60 * 60 * 1000).toISOString().slice(0, 7);
}

function metrics(state, month) {
  const earned = state.ledger.filter(row => row.kind === 'earned');
  const committed = earned.reduce((sum, row) => sum + row.points, 0);
  const redeemed = state.ledger.filter(row => row.kind === 'spent').reduce((sum, row) => sum - row.points, 0);
  const budget = Object.values(state.funding).reduce((sum, amount) => sum + amount, 0);
  const monthEarned = earned.filter(row => monthOf(row.time) === month).reduce((sum, row) => sum + row.points, 0);
  return { committed, redeemed, budget, monthEarned, capacity: budget - committed, balance: committed - redeemed, allowance: Math.max(0, state.rules.cap - monthEarned) };
}

export const totals = (state, now = new Date().toISOString()) => metrics(state, monthOf(now));
export const billPaid = (state, id) => state.ledger.filter(row => row.kind === 'spent' && row.bill === id).reduce((sum, row) => sum - row.points, 0);

export function estimate(state, category, grams, now = new Date().toISOString()) {
  integer(grams, 1, 25000, 'badWeight');
  const rate = state.rules.rates[category];
  requireRule(categories.includes(category), 'badCategory');
  const nominal = Math.floor(grams * rate / 1000);
  const { capacity, allowance } = totals(state, now);
  const points = Math.min(nominal, allowance, capacity);
  return { nominal, points, rate, eligible: rate > 0, capped: nominal > allowance, unfunded: nominal > capacity };
}

function append(state, event, ids) {
  requireRule(event && typeof event.id === 'string' && /^[A-Z0-9-]{6,60}$/.test(event.id), 'badId');
  requireRule(!ids.has(event.id), 'duplicate');
  ids.add(event.id);
  requireRule(typeof event.time === 'string' && Number.isFinite(Date.parse(event.time)) && new Date(event.time).toISOString() === event.time, 'badState');
  const previous = state.audit.at(-1);
  requireRule(!previous || event.time >= previous.time, 'badState');
  let audit = { id: event.id, time: event.time, type: event.type, ref: event.ref };

  switch (event.type) {
    case 'scan':
      requireRule(locations.some(site => site.id === event.location), 'badLocation');
      state.scan = event.location;
      audit.ref = event.location;
      break;
    case 'submit':
      requireRule(state.scan && event.location === state.scan, 'needScan');
      requireRule(categories.includes(event.category), 'badCategory');
      requireRule(event.siteWaste === true, 'siteWaste');
      state.records.push({ id: event.id, category: event.category, location: event.location, submitted: integer(event.grams, 1, 25000, 'badWeight'), time: event.time, status: 'pending', verified: null, eligible: false, note: '', points: 0 });
      audit.ref = event.id;
      break;
    case 'approve':
    case 'reject': {
      const record = state.records.find(item => item.id === event.ref);
      requireRule(record, 'missing');
      requireRule(record.status === 'pending', 'processed');
      requireRule(event.type !== 'approve' || event.siteWaste === true, 'siteWaste');
      requireRule(typeof event.note === 'string' && event.note.length <= 240 && (event.type === 'approve' || event.note.trim()), 'badNote');
      const grams = event.type === 'approve' ? integer(event.grams, 1, record.submitted, 'badVerified') : null;
      const reward = grams ? estimate(state, record.category, grams, event.time) : null;
      Object.assign(record, { status: reward ? 'approved' : 'rejected', verified: grams, note: event.note.trim(), verifiedAt: event.time, eligible: reward?.eligible ?? false, points: reward?.points ?? 0, reward });
      if (record.points) state.ledger.push({ id: event.id, time: event.time, kind: 'earned', ref: record.id, points: record.points });
      audit.points = record.points;
      break;
    }
    case 'redeem': {
      const bill = bills.find(item => item.id === event.bill);
      requireRule(bill, 'badBill');
      integer(event.points, 1, 100000000, 'badAmount');
      requireRule(event.points <= totals(state, event.time).balance, 'walletLimit');
      const previousPaid = billPaid(state, bill.id);
      requireRule(event.points <= bill.amount - previousPaid, 'billLimit');
      const row = { id: event.id, time: event.time, kind: 'spent', ref: bill.id, bill: bill.id, points: -event.points, original: bill.amount, previousPaid, remaining: bill.amount - previousPaid - event.points, contributions: state.ledger.filter(item => item.kind === 'earned' && item.points).map(item => item.ref) };
      state.ledger.push(row);
      audit = { ...audit, ref: bill.id, points: -event.points };
      break;
    }
    case 'funding': {
      const funding = Object.fromEntries(fundingSources.map(key => [key, integer(event.funding?.[key], 0, 100000000, 'badFunding')]));
      requireRule(Object.values(funding).reduce((sum, amount) => sum + amount, 0) >= totals(state, event.time).committed, 'fundingLimit');
      state.operating = integer(event.operating, 0, 100000000, 'badFunding');
      state.funding = funding;
      break;
    }
    case 'rules':
      state.rules = {
        rates: { ...Object.fromEntries(categories.slice(0, 3).map(key => [key, integer(event.rates?.[key], 0, 10000, 'badRules')])), general: 0 },
        cap: integer(event.cap, 0, 10000000, 'badRules'),
      };
      break;
    default:
      throw new Error('badState');
  }
  state.audit.push(audit);
}

export function replay(log) {
  requireRule(log?.version === 1 && Array.isArray(log.events), 'badState');
  const state = { scan: null, records: [], ledger: [], audit: [], rules: structuredClone(defaults), funding: { ...initialFunding }, operating: 0 };
  const ids = new Set();
  log.events.forEach(event => append(state, event, ids));
  return state;
}

export function add(log, event) {
  const next = { version: 1, events: [...log.events, event] };
  replay(next);
  return next;
}

export function makeEvent(type, values = {}, time = new Date().toISOString()) {
  const previous = values.previousTime;
  const { previousTime, ...fields } = values;
  return { ...fields, type, time: previous && previous > time ? previous : time, id: `GCU-${crypto.randomUUID().toUpperCase()}` };
}

export function sampleLog(now = new Date().toISOString(), idFactory) {
  const event = (type, values) => idFactory ? idFactory(type, values, now) : makeEvent(type, values, now);
  const scan = event('scan', { location: 'DUB-01' });
  const submit = (category, grams) => event('submit', { location: scan.location, category, grams, siteWaste: true });
  const plastic = submit('plastic', 3000);
  const cans = submit('aluminium', 2000);
  const approve = receipt => event('approve', { ref: receipt.id, grams: receipt.grams, note: '', siteWaste: true });
  const log = { version: 1, events: [scan, plastic, cans, approve(plastic), approve(cans), event('redeem', { bill: 'dubai-1', points: 600 })] };
  replay(log);
  return log;
}

export function project(input) {
  const read = (key, min, max, whole = false) => {
    const value = input[key];
    requireRule(typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max && (!whole || Number.isInteger(value)), 'badScenario');
    return value;
  };
  const households = read('households', 1, 10000000, true);
  const months = read('months', 1, 12, true);
  const kg = read('kg', 0.01, 1000);
  const plastic = read('plastic', 0, 100);
  const aluminium = read('aluminium', 0, 100);
  const other = read('other', 0, 100);
  requireRule(Math.abs(plastic + aluminium + other - 100) < 0.000001, 'percentTotal');
  const acceptedPerHousehold = kg * read('acceptance', 0, 100) / 100;
  const verifiedMonth = households * acceptedPerHousehold;
  const verifiedAnnual = verifiedMonth * months;
  const plasticKg = verifiedAnnual * plastic / 100;
  const aluminiumKg = verifiedAnnual * aluminium / 100;
  const otherKg = verifiedAnnual * other / 100;
  const blended = (plastic * read('plasticRate', 0, 100) + aluminium * read('aluminiumRate', 0, 100)) / 100;
  const liabilities = Math.min(acceptedPerHousehold * blended, read('cap', 0, 100000)) * households * months;
  const revenue = plasticKg * read('plasticRevenue', 0, 100) + aluminiumKg * read('aluminiumRevenue', 0, 100) + otherKg * read('otherRevenue', 0, 100);
  const costs = read('operating', 0, 1000000000) + read('transport', 0, 1000000000);
  const sponsors = read('sponsors', 0, 1000000000);
  const required = Math.max(0, liabilities + costs - revenue);
  return { verifiedMonth, verifiedAnnual, calendarAverage: verifiedAnnual / 12, submittedMonth: kg * households, submittedAnnual: kg * households * months, plasticKg, aluminiumKg, otherKg, liabilities, revenue, costs, required, gap: Math.max(0, required - sponsors), costKg: verifiedAnnual ? (costs + liabilities) / verifiedAnnual : null };
}
