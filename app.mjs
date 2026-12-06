import { fundingSources, scenarios } from './data.mjs';
import { add, emptyLog, makeEvent, project, replay, sampleLog, scaled } from './model.mjs';
import { home, about, roadmap, jury } from './pages.mjs';
import { demo, operator, wallet, billing, funding, reviewEstimate } from './operations.mjs';
import { dashboard, impact, scenarioKeys } from './analytics.mjs';
import { header, footer, setLanguage, l, t, icon, e } from './ui.mjs';
import { strings } from './strings.mjs';

const dataKey = 'green-credit-uae.events.v1';
const languageKey = 'green-credit-uae.language';
const main = document.querySelector('#main');
const live = document.querySelector('#announcer');
let state;
let ui = {};
let warning = '';
let language = 'en';
let visiblePage;
let notifyTimer;

const pages = { home, demo, operator, wallet, bills: billing, dashboard, impact: (_state, preferences) => impact(preferences), funding, about, roadmap, jury };
const route = () => {
  const name = location.hash.slice(1);
  return Object.hasOwn(pages, name) ? name : 'home';
};
function notify(key, error = false) {
  live.className = error ? 'visible error' : 'visible';
  live.textContent = t(key);
  clearTimeout(notifyTimer);
  notifyTimer = setTimeout(() => {
    live.className = '';
    live.textContent = '';
  }, error ? 8500 : 4500);
}

function load() {
  let raw;
  try { raw = localStorage.getItem(dataKey); }
  catch { throw new Error('storageError'); }
  try { return raw === null ? emptyLog() : JSON.parse(raw); }
  catch { throw new Error('badState'); }
}

function hydrate() {
  try {
    state = replay(load());
    warning = '';
  } catch (error) {
    state = replay(emptyLog());
    warning = ['storageError', 'duplicate'].includes(error.message) ? error.message : 'badState';
  }
}

function render({ focus = false, chrome = false, keepFocus = '' } = {}) {
  const page = route();
  if (chrome || visiblePage !== page) {
    setLanguage(language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.querySelector('#header').innerHTML = header(page);
    document.querySelector('#footer').innerHTML = footer();
    document.querySelector('#skip').textContent = t('skip');
    document.title = page === 'home' ? 'Green Credit UAE | رصيد أخضر' : `${t(page)} · ${l('Green Credit UAE','رصيد أخضر')}`;
  }
  visiblePage = page;
  const banner = warning ? `<div class="shell"><p class="callout warning" role="alert">${icon('info')}<span>${warning === 'duplicate' ? `${t('duplicate')} ` : ''}${t(warning === 'duplicate' ? 'badState' : warning)} <a href="#jury">${t('jury')}</a></span></p></div>` : '';
  main.innerHTML = banner + pages[page](state, ui);
  if (focus) {
    const target = ui.focusReceipt && page === 'bills' ? main.querySelector('#receipt') : main.querySelector('h1');
    ui.focusReceipt = false;
    target?.setAttribute('tabindex', '-1');
    target?.focus({ preventScroll: true });
    if (target?.id === 'receipt') target.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  } else if (keepFocus) {
    main.querySelector(keepFocus)?.focus({ preventScroll: true });
  }
}

async function write(update) {
  const work = () => {
    const next = update();
    const nextState = replay(next);
    try { localStorage.setItem(dataKey, JSON.stringify(next)); }
    catch { throw new Error('storageError'); }
    state = nextState;
    warning = '';
  };
  if (navigator.locks) await navigator.locks.request(dataKey, work);
  else work();
}

function commit(type, values) {
  return write(() => {
    const log = load();
    return add(log, makeEvent(type, { ...values, previousTime: log?.events?.at(-1)?.time }));
  });
}

function go(page, focusReceipt = false) {
  ui.focusReceipt = focusReceipt;
  if (route() === page) render({ focus: true });
  else location.hash = page;
}

const message = error => Object.hasOwn(strings, error.message) ? error.message : 'badState';

document.addEventListener('submit', async event => {
  const form = event.target;
  if (!main.contains(form) || form.closest('dialog')) return;
  event.preventDefault();
  const data = new FormData(form);
  const button = event.submitter;
  if (button?.disabled) return;
  if (button) button.disabled = true;
  try {
    if (form.id === 'scan-form') {
      ui.location = data.get('location');
      await commit('scan', { location: ui.location });
      render({ keepFocus: '#scan-form button' });
      notify('scanOk');
    } else if (form.id === 'submit-form') {
      ui.category = data.get('category');
      await commit('submit', { location: state.scan, category: ui.category, grams: scaled(data.get('grams'), 3), siteWaste: data.has('siteWaste') });
      render({ keepFocus: '#submit-form [name="category"]' });
      notify('submitOk');
    } else if (form.matches('.review-form')) {
      const type = button?.value;
      if (!['approve', 'reject'].includes(type)) return;
      await commit(type, { ref: form.dataset.id, note: data.get('note'), grams: type === 'approve' ? scaled(data.get('grams'), 3, 'badVerified') : null, siteWaste: data.has('siteWaste') });
      render({ keepFocus: '.review-form [name="grams"]' });
      if (!main.querySelector('.review-form')) main.querySelector('h1')?.focus();
      notify(type === 'approve' ? 'approveOk' : 'rejectOk');
    } else if (form.id === 'redeem-form') {
      await commit('redeem', { bill: data.get('bill'), points: scaled(data.get('amount'), 2, 'badAmount') });
      ui.receipt = state.ledger.at(-1).id;
      go('bills', true);
      notify('redeemOk');
    } else if (form.id === 'funding-form') {
      const amounts = Object.fromEntries(fundingSources.map(key => [key, scaled(data.get(key), 2, 'badFunding')]));
      await commit('funding', { funding: amounts, operating: scaled(data.get('operating'), 2, 'badFunding') });
      render({ keepFocus: '#funding-form button' });
      notify('saved');
    } else if (form.id === 'rules-form') {
      const rates = Object.fromEntries(['plastic','aluminium','paper'].map(key => [key, scaled(data.get(key), 0, 'badRules')]));
      await commit('rules', { rates, cap: scaled(data.get('cap'), 2, 'badRules') });
      render({ keepFocus: '#rules-form button' });
      notify('saved');
    } else if (form.id === 'impact-form') {
      ui.scenario = Object.fromEntries(scenarioKeys.map(key => [key, data.get(key)]));
      const assumptions = Object.fromEntries(scenarioKeys.map(key => [key, ui.scenario[key] === '' ? NaN : Number(ui.scenario[key])]));
      ui.result = project(assumptions);
      render({ keepFocus: '#impact-form button' });
      notify('saved');
    }
  } catch (error) {
    notify(message(error), true);
  } finally {
    if (button?.isConnected) button.disabled = false;
  }
});

document.addEventListener('input', event => {
  const control = event.target;
  const form = control.form;
  if (form?.matches('.review-form') && control.name === 'grams') {
    const record = state.records.find(item => item.id === form.dataset.id);
    form.querySelector('.reward-breakdown').innerHTML = reviewEstimate(state, record, control.value);
  }
  if (form?.id === 'impact-form') ui.scenario = Object.fromEntries(new FormData(form));
});

document.addEventListener('change', event => {
  const control = event.target;
  const { value, name } = control;
  if (control.form?.id === 'scan-form') ui.location = value;
  if (control.form?.id === 'redeem-form' && name === 'provider') {
    ui.provider = value;
    ui.bill = undefined;
    render({ keepFocus: '[name="provider"]' });
  }
  if (control.form?.id === 'redeem-form' && name === 'bill') {
    ui.bill = value;
    render({ keepFocus: '[name="bill"]' });
  }
  if (control.id === 'receipt-select') {
    ui.receipt = value;
    render({ keepFocus: '#receipt-select' });
  }
  if (control.form?.id === 'dash-filters' || control.id === 'trend-select') {
    ui.filters = { ...ui.filters, [control.id === 'trend-select' ? 'trend' : name]: value };
    render({ keepFocus: control.id ? '#trend-select' : `#dash-filters [name="${name}"]` });
  }
});

function confirmAction(mode) {
  const dialog = main.querySelector('#confirmation');
  dialog.returnValue = 'cancel';
  dialog.querySelector('#confirm-title').textContent = t(mode === 'reset' ? 'reset' : 'runSample');
  dialog.querySelector('#confirm-text').textContent = l('This replaces the saved transactions, rewards, audit history and funding settings for this browser. Your language preference is kept.', 'يستبدل هذا المعاملات والمكافآت وسجل التدقيق وإعدادات التمويل المحفوظة في هذا المتصفح. يُحفظ تفضيل اللغة.');
  dialog.setAttribute('aria-labelledby', 'confirm-title');
  dialog.setAttribute('aria-describedby', 'confirm-text');
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'confirm') replaceDemo(mode);
  }, { once: true });
  dialog.showModal();
}
async function replaceDemo(mode) {
  try {
    await write(mode === 'reset' ? emptyLog : sampleLog);
    ui = {};
    if (mode === 'sample') go('bills', true);
    else render({ keepFocus: '#reset-demo' });
    notify(mode === 'reset' ? 'resetOk' : 'sampleOk');
  } catch (error) {
    notify(message(error), true);
  }
}

document.addEventListener('click', event => {
  const control = event.target.closest('button, a');
  if (!control) return;
  if (control.id === 'skip') {
    event.preventDefault();
    main.focus();
  } else if (control.id === 'language') {
    language = language === 'en' ? 'ar' : 'en';
    try { localStorage.setItem(languageKey, language); }
    catch { warning = 'storageError'; }
    render({ chrome: true });
    document.querySelector('#language')?.focus({ preventScroll: true });
  } else if (control.id === 'menu') {
    const expanded = control.getAttribute('aria-expanded') === 'true';
    control.setAttribute('aria-expanded', !expanded);
    document.querySelector('#main-nav').classList.toggle('open', !expanded);
  } else if (control.id === 'run-sample') {
    if (state.audit.length || warning) confirmAction('sample');
    else replaceDemo('sample');
  } else if (control.id === 'reset-demo') {
    confirmAction('reset');
  } else if (control.id === 'print-receipt') {
    window.print();
  } else if (control.dataset.receipt) {
    event.preventDefault();
    ui.receipt = control.dataset.receipt;
    go('bills', true);
  } else if (control.dataset.preset) {
    ui.preset = control.dataset.preset;
    ui.scenario = { ...scenarios[ui.preset] };
    ui.result = project(ui.scenario);
    render({ keepFocus: `[data-preset="${ui.preset}"]` });
  } else {
    const key = ['category', 'site', 'month'].find(item => control.dataset[item]);
    if (key) {
      const value = control.dataset[key];
      ui.filters = { ...ui.filters, [key]: ui.filters?.[key] === value ? '' : value };
      render({ keepFocus: `[data-${key}="${e(value)}"]` });
    }
  }
});

window.addEventListener('hashchange', () => render({ focus: true }));
window.addEventListener('storage', event => {
  if (event.key === dataKey || event.key === null) hydrate();
  if (event.key === languageKey || event.key === null) language = event.newValue === 'ar' ? 'ar' : 'en';
  render({ chrome: true });
});
try { language = localStorage.getItem(languageKey) === 'ar' ? 'ar' : 'en'; }
catch { warning = 'storageError'; }
hydrate();
render({ chrome: true });

