import { categories, locations, scenarios } from './data.mjs';
import { monthOf, project, totals } from './model.mjs';
import { l, t, local, e, n, money, weight, icon, link, action, field, option, table, metric, section, pageFrame } from './ui.mjs';
import { numberInput } from './operations.mjs';

const names = {
  conservative: ['Conservative', 'متحفظ'], base: ['Base case', 'الأساسي'], optimistic: ['Optimistic', 'متفائل'],
};
const scenarioFields = [
  ['households', 'Participating households', 'الأسر المشاركة', 1, 10000000, 1],
  ['months', 'Active months per year', 'الأشهر النشطة سنوياً', 1, 12, 1],
  ['kg', 'Collected per household per active month (kg)', 'الوزن المجمّع لكل أسرة في الشهر النشط (كغ)', 0.01, 1000, 0.01],
  ['acceptance', 'Verification acceptance (%)', 'قبول التحقق (٪)', 0, 100, 0.01],
  ['plastic', 'Plastic share (%)', 'نسبة البلاستيك (٪)', 0, 100, 0.01],
  ['aluminium', 'Aluminium share (%)', 'نسبة الألمنيوم (٪)', 0, 100, 0.01],
  ['other', 'Other waste share (%)', 'نسبة النفايات الأخرى (٪)', 0, 100, 0.01],
  ['plasticRate', 'Plastic reward (AED/kg)', 'مكافأة البلاستيك (درهم/كغ)', 0, 100, 0.01],
  ['aluminiumRate', 'Aluminium reward (AED/kg)', 'مكافأة الألمنيوم (درهم/كغ)', 0, 100, 0.01],
  ['cap', 'Monthly reward cap per household (AED)', 'سقف المكافأة الشهري لكل أسرة (درهم)', 0, 100000, 0.01],
  ['plasticRevenue', 'Plastic recovery revenue (AED/kg)', 'إيراد استرداد البلاستيك (درهم/كغ)', 0, 100, 0.01],
  ['aluminiumRevenue', 'Aluminium recovery revenue (AED/kg)', 'إيراد استرداد الألمنيوم (درهم/كغ)', 0, 100, 0.01],
  ['otherRevenue', 'Other material recovery revenue (AED/kg)', 'إيراد استرداد المواد الأخرى (درهم/كغ)', 0, 100, 0.01],
  ['operating', 'Annual operating costs (AED)', 'التكاليف التشغيلية السنوية (درهم)', 0, 1000000000, 0.01],
  ['transport', 'Annual transportation costs (AED)', 'تكاليف النقل السنوية (درهم)', 0, 1000000000, 0.01],
  ['sponsors', 'Annual sponsorship funding (AED)', 'تمويل الرعاية السنوي (درهم)', 0, 1000000000, 0.01],
];
export const scenarioKeys = scenarioFields.map(item => item[0]);
const kg = amount => `${n(amount)} ${t('kgUnit')}`;
const aed = value => money(Math.round(value * 100));
const outcome = result => `<div class="metric-grid">
  ${metric(l('Annual verified waste', 'النفايات المتحقَّق منها سنوياً'), kg(result.verifiedAnnual), 'accent-metric')}
  ${metric(l('Verified per active month', 'المتحقَّق منها في الشهر النشط'), kg(result.verifiedMonth))}
  ${metric(l('Verified per calendar month on average', 'متوسط الوزن المتحقَّق منه في الشهر التقويمي'), kg(result.calendarAverage))}
  ${metric(l('Annual submitted waste', 'النفايات المقدَّمة سنوياً'), kg(result.submittedAnnual))}
  ${metric(l('Submitted per active month', 'الوزن المقدَّم في الشهر النشط'), kg(result.submittedMonth))}
  ${metric(l('Annual reward liabilities', 'التزامات المكافآت السنوية'), aed(result.liabilities))}
  ${metric(l('Material recovery revenue', 'إيراد استرداد المواد'), aed(result.revenue))}
  ${metric(l('Operating and transport costs', 'تكاليف التشغيل والنقل'), aed(result.costs))}
  ${metric(l('Required annual sponsorship', 'الرعاية السنوية المطلوبة'), aed(result.required))}
  ${metric(l('Funding gap after sponsorship', 'فجوة التمويل بعد الرعاية'), aed(result.gap), 'accent-metric')}
  ${metric(l('Gross cost per kg recovered', 'التكلفة الإجمالية لكل كغ مستردّ'), result.costKg === null ? l('Unavailable', 'غير متاح') : aed(result.costKg))}
</div>`;

export function impact(ui) {
  const preset = ui.preset ?? 'base';
  const input = ui.scenario ?? scenarios[preset];
  const result = ui.result ?? project(scenarios[preset]);
  return pageFrame('impact', t('impact'), l('Estimate verified waste and annual programme costs using seasonal participation assumptions. Modelled outputs depend on the inputs below.', 'قدّر وزن النفايات المتحقَّق منه والتكاليف السنوية بافتراضات المشاركة الموسمية. تعتمد النتائج التقديرية على المدخلات أدناه.'), `
  <div class="grid impact-layout">
  ${section(t('illustrative'), `<div class="preset-group" role="group" aria-label="${l('Scenario presets', 'السيناريوهات الجاهزة')}">${Object.entries(names).map(([key, labels]) => `<button type="button" class="button secondary preset" data-preset="${key}" aria-pressed="${preset === key}">${l(...labels)}</button>`).join('')}</div>
   <form class="stack" id="impact-form" novalidate><div class="field-grid">${scenarioFields.map(([key, en, ar, min, max, step]) => field(l(en, ar), `${numberInput(key, input[key], step, `min="${min}" max="${max}"`)}<small><bdi>${n(min)}–${n(max)}</bdi></small>`)).join('')}</div>${action(l('Calculate projection', 'احسب التوقع'), 'primary', 'chart')}</form>`)}
  <div class="stack">
  ${section(t('projected'), `<div id="impact-results" aria-live="polite">${outcome(result)}</div>`)}
  ${section(l('Projected material mix', 'التركيبة التقديرية للمواد'), bars([['plastic', result.plasticKg],['aluminium',result.aluminiumKg],['other',result.otherKg]].map(([key, value]) => ({ key, label: t(key), value, display: kg(value) }))))}
  </div></div>
  ${section(l('Seasonal methodology','المنهجية الموسمية'), `<p>${l('Active-month verified mass equals households × kg per household × acceptance. Annual mass multiplies by active months. Each household’s expected monthly reward is capped before scaling. Required sponsorship covers operating and transport costs plus rewards, less estimated material recovery revenue. Gross cost per kilogram includes rewards and operating costs before revenue or sponsorship.', 'يساوي الوزن المتحقَّق منه في الشهر النشط عدد الأسر × وزن النفايات لكل أسرة × نسبة القبول. يُضرب الوزن الشهري في عدد الأشهر النشطة لحساب الوزن السنوي. تُطبّق حدود المكافأة الشهرية لكل أسرة قبل التعميم. تغطي الرعاية المطلوبة تكاليف التشغيل والنقل والمكافآت بعد طرح إيرادات الاسترداد المقدّرة. تشمل تكلفة الكيلوغرام الإجمالية المكافآت والتشغيل قبل الإيرادات أو الرعاية.')}</p>`)}`, t('projected'));
}

function bars(items, filterable = false, active = '') {
  const max = Math.max(1, ...items.map(item => item.value));
  return `<div class="bars">${items.map((item, index) => {
    const inner = `<div class="bar-label"><span>${item.label}</span><bdi>${item.display}</bdi></div><span class="bar-track" aria-hidden="true"><span style="--pct:${item.value / max * 100}%;--bar:var(--chart-${index % 4})"></span></span>`;
    return filterable ? `<button class="bar-button" type="button" data-category="${item.key}" aria-pressed="${active === item.key}">${inner}</button>` : `<div class="bar-item">${inner}</div>`;
  }).join('')}</div>`;
}

function monthLabel(key) {
  return new Intl.DateTimeFormat(l('en-AE', 'ar-AE'), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${key}-02T00:00:00Z`));
}

function trendMonths(records) {
  const today = new Date();
  const [year, month] = monthOf(today.toISOString()).split('-').map(Number);
  const recent = Array.from({ length: 6 }, (_, index) => new Date(Date.UTC(year, month - 6 + index, 2)).toISOString().slice(0, 7));
  return [...new Set([...recent, ...records.map(row => monthOf(row.time))])].sort();
}

export function dashboard(state, ui) {
  const filter = ui.filters ?? {};
  const months = trendMonths(state.records);
  const records = state.records.filter(row => (!filter.site || row.location === filter.site) && (!filter.month || monthOf(row.time) === filter.month) && (!filter.category || row.category === filter.category));
  const approved = records.filter(row => row.status === 'approved');
  const total = (items, key) => items.reduce((sum, row) => sum + (typeof key === 'function' ? key(row) : row[key]), 0);
  const value = totals(state);
  const material = category => total(approved.filter(row => row.category === category), 'verified');
  const nonRewarded = total(approved.filter(row => !row.points), 'verified');
  const trend = months.slice(-12).map(key => {
    const subset = state.records.filter(row => monthOf(row.time) === key && (!filter.site || row.location === filter.site) && (!filter.category || row.category === filter.category));
    const amount = filter.trend === 'weight' ? total(subset, row => row.verified ?? 0) : subset.length;
    return { key, amount, display: filter.trend === 'weight' ? weight(amount) : n(amount) };
  });
  const trendMax = Math.max(1, ...trend.map(item => item.amount));
  return pageFrame('dashboard', t('dashboard'), l('Review the simulated verification log. Collection filters affect material and contribution views. Funding metrics cover the full demonstration account.', 'راجع سجل التحقق المحاكي. تؤثر مرشحات الجمع على عروض المواد والمساهمات. تشمل مقاييس التمويل حساب العرض بأكمله.'), `
    <section class="panel"><h2>${l('Filter simulated collection data', 'رشّح بيانات الجمع المحاكية')}</h2><form id="dash-filters" class="field-grid">
    ${field(t('location'), `<select name="site">${option('',t('all'),filter.site ?? '')}${locations.map(site => option(site.id, local(site), filter.site)).join('')}</select>`)}
    ${field(t('month'), `<select name="month">${option('',t('all'),filter.month ?? '')}${months.map(key => option(key,monthLabel(key),filter.month)).join('')}</select>`)}
    ${field(t('category'), `<select name="category">${option('',t('all'),filter.category ?? '')}${categories.map(key => option(key,t(key),filter.category)).join('')}</select>`)}
    </form></section>
    <div class="metric-grid">${metric(l('Verified waste recovered','النفايات المستردّة المتحقَّق منها'), weight(total(approved,'verified')), 'accent-metric')}${metric(t('plastic'),weight(material('plastic')))}${metric(t('aluminium'),weight(material('aluminium')))}${metric(l('Verified waste with no issued reward','نفايات محققة دون مكافأة صادرة'),weight(nonRewarded))}${metric(l('Simulated contributions','المساهمات المحاكية'),n(records.length))}${metric(t('approved'),n(approved.length))}${metric(t('rejected'),n(records.filter(row => row.status === 'rejected').length))}${metric(t('pending'),n(records.filter(row => row.status === 'pending').length))}</div>
    <div class="grid two">${section(l('Material distribution · Simulated','توزيع المواد · محاكاة'), `<p>${l('Select a bar to filter collection records. Select it again to clear the filter.', 'اختر شريطاً لترشيح سجلات الجمع. اختره مجدداً لمسح المرشح.')}</p>${bars(categories.map(key => ({ key, label: t(key), value: material(key), display: weight(material(key)) })), true, filter.category)}`)}
    ${section(l('Monthly trends · Simulated','الاتجاهات الشهرية · محاكاة'), `${field(l('Trend measure','مقياس الاتجاه'), `<select id="trend-select">${option('count',l('Contributions','المساهمات'), filter.trend ?? 'count')}${option('weight',l('Verified weight','الوزن المتحقَّق منه'),filter.trend)}</select>`)}<div class="trend">${trend.map(item => `<button type="button" class="trend-item" data-month="${item.key}" aria-pressed="${filter.month === item.key}" aria-label="${e(monthLabel(item.key))} · ${e(item.display)}"><bdi>${item.display}</bdi><span class="trend-bar" style="--pct:${item.amount / trendMax * 100}%"></span><small>${monthLabel(item.key)}</small></button>`).join('')}</div>`)}</div>
    ${section(l('Seven Emirates collection schematic','مخطط مواقع الجمع في الإمارات السبع'), `<p>${l('Illustrative locations. This schematic gives no geographic or hotspot intelligence. Select a point to filter the collection data.', 'مواقع توضيحية. لا يقدّم المخطط معلومات جغرافية أو عن بؤر النفايات. اختر نقطة لترشيح بيانات الجمع.')}</p>
      <div class="map-grid"><div class="map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#dfdfc5" stroke="#a4a686" stroke-width=".45" d="M7 42l6 5 4-1 5 6 7 1 10-3 9 3 8-2 7-12 7-2 8-9 2-7 8-14 4 4-1 11 4 7-2 22-8 12-4 3-3 16-22 12-43-5-7-33Z"/><path d="M48 53 54 92m9-53 7 10-12 12m12-24 12 1 8-14m-8 14-1 13 4 12m-15-14 11 2m-2 12-21-2" fill="none" stroke="#a4a686" stroke-width=".4" stroke-dasharray="1.1 1.1"/></svg>
      ${locations.map((site,index) => `<button type="button" class="map-pin" style="left:${site.x}%;top:${site.y}%" data-site="${site.id}" aria-pressed="${filter.site === site.id}" aria-label="${l(site.emirate,site.emirateAr)} · ${site.id}">${n(index + 1)}</button>`).join('')}</div>
      ${table([l('Emirate and illustrative site','الإمارة والموقع التوضيحي'), l('Submissions','المساهمات'), t('verified')], locations.map((site,index) => {
        const list = records.filter(row => row.location === site.id);
        return [`<button class="table-button" type="button" data-site="${site.id}" aria-pressed="${filter.site === site.id}">${n(index+1)}. ${l(site.emirate,site.emirateAr)}</button><br><small>${local(site)} · <bdi>${site.id}</bdi></small>`, n(list.length), weight(total(list, row => row.verified ?? 0))];
      }), l('Illustrative collection sites','مواقع الجمع التوضيحية'))}</div>`)}
    ${section(l('Account funding · Simulated','تمويل الحساب · محاكاة'), `<div class="metric-grid">${metric(t('outstanding'),money(value.balance))}${metric(l('Redeemed credits','الرصيد المستبدل'),money(value.redeemed))}${metric(t('capacity'),money(value.capacity))}</div>${link('funding',t('funding'),'text-link')}`)}
    `);
}

