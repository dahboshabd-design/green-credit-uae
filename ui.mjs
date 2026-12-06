import { strings } from './strings.mjs';

let language = 'en';
export const setLanguage = value => { language = value; };
export const l = (en, ar) => language === 'ar' ? ar : en;
export const t = key => strings[key]?.[language === 'ar' ? 1 : 0] ?? key;
export const local = item => item[language];
export const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export const n = (value, max = 2) => new Intl.NumberFormat(l('en-AE', 'ar-AE'), { maximumFractionDigits: max }).format(value);
export const money = value => new Intl.NumberFormat(l('en-AE', 'ar-AE'), { style: 'currency', currency: 'AED', currencyDisplay: 'code', minimumFractionDigits: 2 }).format(value / 100);
export const weight = grams => grams == null ? t('none') : `${n(grams / 1000, 3)} ${t('kgUnit')}`;
export const date = value => new Intl.DateTimeFormat(l('en-AE', 'ar-AE'), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dubai' }).format(new Date(value));
export const shortId = id => id?.length > 19 ? `${id.slice(0, 12)}…` : id;
export const idDisplay = id => `<bdi class="mono" title="${e(id)}">${e(shortId(id))}</bdi>`;

const paths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>', diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  scan: '<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m0-4h18M8 7h1m6 0h1m-8 10h1m6 0h1"/>',
  recycle: '<path d="m7 7 3-4h3l3 5m0-4v4h-4M19 11l3 5-2 3h-6m3 3-3-3 3-3M10 19H4l-2-3 3-5m-3 1 3-1 2 4"/>',
  wallet: '<path d="M20 8V5H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V7m18 5h-5a2 2 0 0 0 0 4h5m-5-2h.01"/>',
  chart: '<path d="M4 4v16h16M8 15l4-4 3 2 5-6m-4 0h4v4"/>',
  shield: '<path d="m12 3 8 3v6c0 5-3 8-8 10-5-2-8-5-8-10V6l8-3Zm-4 9 3 3 5-6"/>',
  leaf: '<path d="M20 4c0 10-4 16-10 16-4 0-6-2-6-6 0-6 6-10 16-10ZM3 21l12-12"/>',
  check: '<path d="m5 12 4 4L19 6"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
};
export const icon = (key, extra = '') => `<svg class="ic ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key] ?? paths.leaf}</svg>`;
const markUrl = new URL('./assets/mark.svg', import.meta.url).href;
export const mark = () => `<img width="43" height="43" class="mark" src="${e(markUrl)}" alt="">`;
export const brand = () => `<a class="brand" href="#home">${mark()}<span><strong>${l('Green Credit UAE', 'رصيد أخضر')}</strong><small lang="${l('ar', 'en')}">${l('رصيد أخضر', 'Green Credit UAE')}</small></span></a>`;
export const chip = (label = t('simulated'), extra = '') => `<span class="chip ${extra}"><span></span>${label}</span>`;
export const link = (route, label, type = 'primary', symbol = 'arrow') => `<a class="button ${type}" href="#${route}">${label}${symbol ? icon(symbol) : ''}</a>`;
export const action = (label, type = 'primary', symbol = '', disabled = false) => `<button class="button ${type}" ${disabled ? 'disabled' : ''} type="submit">${label}${symbol ? icon(symbol) : ''}</button>`;
export const field = (label, content, extra = '') => `<label class="field ${extra}"><span>${label}</span>${content}</label>`;
export const option = (value, name, selected) => `<option value="${e(value)}"${value === selected ? ' selected' : ''}>${e(name)}</option>`;
export const table = (heads, rows, name) => rows.length ? `<div class="table-wrap" role="region" aria-label="${e(name)}" tabindex="0"><table><thead><tr>${heads.map(item => `<th scope="col">${item}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="empty">${t('empty')}</p>`;
export const metric = (label, value, extra = '') => `<div class="metric ${extra}"><strong><bdi>${value}</bdi></strong><span>${label}</span></div>`;
export const section = (title, body, extra = '') => `<section class="panel ${extra}"><h2>${title}</h2>${body}</section>`;
export const smallStatus = status => `<span class="status ${status}">${t(status)}</span>`;
export const checkField = (name, text) => `<label class="check-field"><input type="checkbox" name="${name}" required><span>${text}</span></label>`;
const nav = (items, page) => items.map(([route, label]) => `<a href="#${route}" ${route === page ? 'aria-current="page"' : ''}>${t(label)}</a>`).join('');
const workspace = ['demo', 'operator', 'wallet', 'bills', 'dashboard', 'funding'];

export function header(page) {
  return `<div class="top"><div class="shell top-inner">${brand()}<button class="mobile-menu icon-button" id="menu" aria-expanded="false" aria-controls="main-nav" type="button" aria-label="${t('menu')}">${icon('menu')}</button><nav class="main-nav" id="main-nav" aria-label="${t('navigation')}">${nav([['home','home'], ['demo','demoNav'], ['impact','impactNav'], ['about','aboutNav']], workspace.includes(page) ? 'demo' : page)}</nav><button class="language" id="language" type="button" aria-label="${t('language')}">${icon('globe')}<span lang="${l('ar','en')}">${l('العربية','English')}</span></button><a class="button primary jury-header" href="#jury" ${page === 'jury' ? 'aria-current="page"' : ''}>${t('jury')}${icon('diagonal')}</a></div></div>
  <div class="disclosure"><div class="shell disclosure-inner">${icon('info')}<p><strong>${t('proof')}.</strong> ${t('disclosure')}</p></div></div>`;
}

export function footer() {
  return `<div class="shell footer-inner">${brand()}<p>${t('proof')}<br>${l('Version 1.0 · Local demonstration', 'الإصدار ١٫٠ · عرض محلي')}</p><nav aria-label="${l('Project links', 'روابط المشروع')}"><a href="#about">${t('about')}</a><a href="#roadmap">${t('roadmap')}</a><a href="#jury">${t('jury')}</a></nav></div>`;
}

export function pageFrame(page, title, intro, content, label = t('simulated')) {
  const tabs = workspace.includes(page) ? `<nav class="module-nav" aria-label="${l('Demonstration modules','أقسام العرض')}">${nav(workspace.map(route => [route, route === 'demo' ? 'demoNav' : route]), page)}</nav>` : '';
  return `<div class="shell workspace">${tabs}<div class="page-head">${chip(label)}<h1>${title}</h1><p>${intro}</p></div>${content}</div>`;
}

