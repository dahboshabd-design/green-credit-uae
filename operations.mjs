import { categories, locations, providers, fundingSources } from './data.mjs';
import { billPaid, estimate, scaled, totals } from './model.mjs';
import { l, t, local, e, n, money, weight, date, idDisplay, icon, chip, link, action, field, option, table, metric, section, smallStatus, checkField, pageFrame } from './ui.mjs';

const siteName = id => local(locations.find(site => site.id === id));
const onSite = () => l('I confirm this safe waste was collected at the selected demonstration site.', 'أقرّ بأن هذه النفايات الآمنة جُمعت في موقع العرض المحدد.');
const safety = () => `<p class="callout">${icon('shield')}<span>${l('Safety and eligibility. Exclude sharp objects, hazardous materials, medical waste and unknown substances. Waste brought in from elsewhere is ineligible.', 'السلامة والأهلية. استبعد الأدوات الحادة والمواد الخطرة والنفايات الطبية والمواد المجهولة. النفايات المجلوبة من أماكن أخرى غير مؤهلة.')}</span></p>`;
const selection = (name, items) => `<select name="${name}">${items}</select>`;
export const numberInput = (name, value = '', step = '0.01', bounds = '') => `<input type="number" inputmode="decimal" name="${name}" value="${e(value)}" step="${step}" ${bounds} required>`;
const decimalEntry = (name, value = '', more = '') => `<input type="text" inputmode="decimal" name="${name}" value="${e(value)}" ${more} required>`;
const stepTitle = (index, label, symbol) => `<div class="step-heading"><span class="icon-tile">${icon(symbol)}</span><div><p class="eyebrow">${l('Step', 'الخطوة')} ${n(index)}</p><h2>${label}</h2></div></div>`;

export function demo(state, ui) {
  const current = totals(state);
  return pageFrame('demo', t('demo'), l('Choose a demonstration site, simulate a QR check-in and record your collection. A separate operator step verifies the contribution.', 'اختر موقعاً للعرض وحاكِ تسجيل الحضور عبر الرمز وسجّل مجموعتك. يتحقق المشغّل من المساهمة في خطوة منفصلة.'), `
    <div class="grid two">
      <section class="panel">${stepTitle(1, l('Select a location', 'اختر موقعاً'), 'pin')}
        <form id="scan-form" class="stack">${field(t('location'), selection('location', locations.map(site => option(site.id, `${local(site)} · ${site.id}` , ui.location ?? state.scan ?? 'DUB-01')).join('')))}
        <div class="callout">${icon('scan')}<span>${l('The QR scan is simulated. It uses no camera or GPS and earns zero points.', 'المسح محاكاة ولا يستخدم الكاميرا أو تحديد الموقع ولا يكسب نقاطاً.')}</span></div>
        <div class="actions">${action(l('Simulate QR scan','حاكِ مسح الرمز'), 'primary', 'scan')} ${state.scan ? `<span id="scan-result" class="status approved">${l('Checked in', 'تم تسجيل الحضور')} · <bdi>${e(state.scan)}</bdi></span>` : ''}</div></form>
      </section>
      <section class="panel">${stepTitle(2, l('Record collected waste', 'سجّل النفايات المجمّعة'), 'recycle')}
        <form id="submit-form" class="stack" novalidate>
          <p>${state.scan ? `${siteName(state.scan)} · <bdi>${e(state.scan)}</bdi>` : l('The form unlocks after you simulate a QR scan.', 'يُفتح النموذج بعد محاكاة مسح الرمز.')}</p>
          <fieldset ${state.scan ? '' : 'disabled'} class="stack"><legend class="sr-only">${l('Contribution details','تفاصيل المساهمة')}</legend><div class="field-grid">
          ${field(t('category'), selection('category', categories.map(key => option(key, t(key), ui.category)).join('')))}
          ${field(`${t('submitted')} (${t('kgUnit')})`, decimalEntry('grams', '', 'placeholder="0.000"'))}</div>
          ${safety()}${checkField('siteWaste', onSite())}${action(t('submit'), 'primary', 'arrow', !state.scan)}</fieldset>
        </form>
      </section>
    </div>
    <div class="review-band slim"><div><h2>${l('Verify, then use your credits', 'تحقّق ثم استخدم رصيدك')}</h2><p>${l('Pending', 'قيد المراجعة')} <bdi>${n(state.records.filter(record => record.status === 'pending').length)}</bdi> · ${t('available')} <bdi>${n(current.balance)}</bdi></p></div><div class="actions">${link('operator', t('operator'), 'hero-primary')}${link('wallet', t('wallet'), 'hero-secondary')}</div></div>`);
}

function rewardText(reward) {
  const reasons = [
    reward.capped && l('monthly cap', 'السقف الشهري'),
    reward.unfunded && l('available funding', 'التمويل المتاح'),
  ].filter(Boolean);
  return `<span><strong>${n(reward.points)} ${t('points')}</strong> · ${money(reward.points)}<br>${l('Nominal', 'الاسمية')} ${n(reward.nominal)} ${t('points')} · ${n(reward.rate)} ${l('pts/kg','نقطة/كغ')}${reasons.length ? `<br>${l('Reduced by', 'خُفّضت بسبب')} ${reasons.join(l(' and ', ' و'))}.` : !reward.eligible ? `<br>${t('ineligible')}.` : ''}</span>`;
}

export function reviewEstimate(state, record, input) {
  try {
    const grams = scaled(input, 3);
    if (grams > record.submitted) throw new Error('badVerified');
    return rewardText(estimate(state, record.category, grams));
  } catch (error) {
    return t(error.message);
  }
}

function contributionTable(records) {
  return table([t('id'), t('date'), t('location'), t('category'), t('submitted'), t('verified'), t('status'), t('eligibility'), t('points'), t('note')],
    [...records].reverse().map(row => [idDisplay(row.id), date(row.time), `<bdi>${e(row.location)}</bdi>`, t(row.category), weight(row.submitted), weight(row.verified), smallStatus(row.status), row.status === 'pending' ? t('none') : t(row.eligible ? 'eligible' : 'ineligible'), n(row.points), e(row.note || t('none'))]), t('history'));
}

export function operator(state) {
  const pending = state.records.filter(record => record.status === 'pending');
  return pageFrame('operator', t('operator'), l('Operator access is simulated and is open to every reviewer. Confirm material origin and weight before approval, or record a reason for rejection.', 'صلاحية المشغّل محاكاة ومتاحة لجميع المراجعين. أكّد مصدر المادة ووزنها قبل الاعتماد، أو سجّل سبب الرفض.'), `
  ${safety()}
  <section class="panel"><div class="section-head"><h2>${l('Pending submissions', 'المساهمات المعلّقة')}</h2><span class="status pending">${n(pending.length)}</span></div>
  ${pending.length ? pending.map(record => `<article class="review-record"><div class="section-head"><div><h3>${t(record.category)}</h3><p>${siteName(record.location)} · ${weight(record.submitted)} · ${date(record.time)}</p><code class="full-id" dir="ltr">${e(record.id)}</code></div>${smallStatus('pending')}</div>
    <form class="review-form stack" data-id="${e(record.id)}" novalidate><div class="field-grid">${field(`${t('verified')} (${t('kgUnit')})`, decimalEntry('grams', record.submitted / 1000))}
    ${field(l('Notes or required rejection reason', 'ملاحظات أو سبب الرفض الإلزامي'), '<textarea name="note" rows="2" maxlength="240"></textarea>')}</div>
    ${checkField('siteWaste', onSite())}<div class="reward-breakdown" aria-live="polite">${reviewEstimate(state, record, record.submitted / 1000)}</div>
    <div class="actions"><button type="submit" class="button primary" value="approve">${t('approve')}${icon('check')}</button><button type="submit" class="button secondary" value="reject">${t('reject')}</button></div></form></article>`).join('') : `<p class="empty">${l('No contributions are awaiting review.', 'لا توجد مساهمات بانتظار المراجعة.')}</p>`}</section>
  ${section(t('history'), contributionTable(state.records.filter(row => row.status !== 'pending')))}
  ${section(l('Transaction integrity', 'سلامة المعاملات'), `<p>${l('Repeated identifiers or invalid state transitions invalidate the stored log. A reviewed contribution cannot be processed a second time.', 'تؤدي المعرّفات المكررة أو انتقالات الحالة غير الصالحة إلى رفض السجل المخزّن. لا يمكن معالجة مساهمة تمت مراجعتها مرة ثانية.')}</p>${link('wallet', t('wallet'), 'text-link')}`)}
  `);
}

const labelEvent = type => type === 'rules' ? l('Reward rules saved', 'حُفظت قواعد المكافآت') : type === 'funding' ? l('Funding saved', 'حُفظ التمويل') : type === 'redeem' ? t('spent') : t(type);

export function wallet(state) {
  const value = totals(state);
  return pageFrame('wallet', t('wallet'), l('Balances are reconstructed from approved awards and completed redemptions. One hundred demo points equal AED 1.00.', 'تُحسب الأرصدة من المكافآت المعتمدة وعمليات الاستبدال المكتملة. كل مئة نقطة محاكاة تعادل درهماً واحداً.'), `
  <div class="metric-grid wallet-metrics">
    ${metric(t('available'), n(value.balance), 'accent-metric')}${metric(t('equivalent'), money(value.balance))}
    ${metric(t('redeemed'), n(value.redeemed))}${metric(t('allowance'), money(state.rules.cap))}
    ${metric(t('remainingAllowance'), money(value.allowance))}
    ${['pending','approved','rejected'].map(status => metric(t(status), n(state.records.filter(record => record.status === status).length))).join('')}
  </div>
  <div class="actions">${link('bills', l('Apply credits to a bill', 'طبّق الرصيد على فاتورة'))}${link('funding', t('funding'), 'secondary')}</div>
  ${section(t('ledger'), table([t('date'), t('details'), t('id'), t('points'), t('equivalent')], [...state.ledger].reverse().map(row => [date(row.time), row.kind === 'spent' ? `<a href="#bills" data-receipt="${e(row.id)}">${t('spent')}</a>` : t('earned'), idDisplay(row.id), `<bdi>${row.points > 0 ? '+' : ''}${n(row.points)}</bdi>`, money(row.points)]), t('ledger')))}
  ${section(l('Contributions', 'المساهمات'), contributionTable(state.records))}
  ${section(t('audit'), table([t('date'), t('details'), t('id'), l('Reference','المرجع'), t('points')], [...state.audit].reverse().map(row => [date(row.time), labelEvent(row.type), idDisplay(row.id), idDisplay(row.ref ?? t('none')), row.points == null ? t('none') : n(row.points)]), t('audit')))}
  ${section(l('Accounting method', 'الطريقة المحاسبية'), `<p>${l('Verified grams × category rate ÷ 1,000, rounded down to whole points. Issuance is limited by the allowance for the approval month in UAE time and the uncommitted reward budget. Each point is one fils. The balance equals issued points less points redeemed.', 'يُضرب الوزن المتحقَّق منه بالغرام في معدل الفئة ويُقسم على ١٬٠٠٠ مع التقريب إلى الأدنى. يحدّ الإصدارَ السقفُ المتاح لشهر الاعتماد بتوقيت الإمارات والتمويل غير الملتزم به. كل نقطة تساوي فلساً، والرصيد هو النقاط الصادرة مطروحاً منها المستبدلة.')}</p>`)}
  `);
}

function receipt(state, row) {
  const provider = providers.find(item => item.bills.some(bill => bill.id === row.bill));
  const records = state.records.filter(record => row.contributions.includes(record.id));
  return `<section class="panel receipt" id="receipt" tabindex="-1"><div class="section-head"><div>${chip()}<h2>${t('receipt')}</h2><p>${local(provider)} · <bdi>${e(row.bill.toUpperCase())}</bdi> · ${date(row.time)}</p><code class="full-id" dir="ltr">${e(row.id)}</code></div><button type="button" class="button secondary" id="print-receipt">${t('print')}</button></div>
  <div class="metric-grid">${metric(t('original'), money(row.original))}${metric(t('previous'), money(row.previousPaid))}${metric(t('applied'), money(-row.points), 'accent-metric')}${metric(t('remaining'), money(row.remaining))}</div>
  <h3>${l('Rewarded contribution history at redemption', 'سجل المساهمات المكافأة وقت الاستبدال')}</h3><p>${weight(records.reduce((sum, item) => sum + item.verified, 0))} · ${n(-row.points)} ${l('points used in this redemption','نقطة مستخدمة في هذا الاستبدال')}</p>
  ${contributionTable(records)}<p>${t('proof')}. ${t('disclosure')}</p></section>`;
}

export function billing(state, ui) {
  const provider = providers.find(item => item.id === ui.provider) ?? providers[0];
  const bill = provider.bills.find(item => item.id === ui.bill) ?? provider.bills[0];
  const paid = billPaid(state, bill.id);
  const max = Math.min(bill.amount - paid, totals(state).balance);
  const receipts = state.ledger.filter(row => row.kind === 'spent').reverse();
  const selectedReceipt = receipts.find(row => row.id === ui.receipt) ?? receipts[0];
  return pageFrame('bills', t('bills'), l('Select an illustrative provider category and sample bill. The simulator uses no utility account details or real payments.', 'اختر فئة مزوّد توضيحية وفاتورة نموذجية. لا يستخدم المحاكي بيانات حسابات المرافق أو مدفوعات فعلية.'), `
  <div class="grid two">
  ${section(l('Choose a sample bill','اختر فاتورة نموذجية'), `<form class="stack" id="redeem-form" novalidate>${field(l('Potential provider category', 'فئة مزوّد محتملة'), selection('provider', providers.map(item => option(item.id, local(item), provider.id)).join('')))}${field(l('Sample bill', 'الفاتورة النموذجية'), selection('bill', provider.bills.map(item => option(item.id, `${item.id.toUpperCase()} · ${money(item.amount)}`, bill.id)).join('')))}
  ${field(l('Redemption amount (AED)', 'مبلغ الاستبدال (درهم)'), decimalEntry('amount', max ? (max / 100).toFixed(2) : '', max ? '' : 'disabled'))}<p>${l('Maximum eligible credit', 'الحد الأقصى للرصيد المؤهل')} <strong><bdi>${money(max)}</bdi></strong></p>${action(l('Apply simulated credit', 'طبّق الرصيد المحاكي'), 'primary', 'arrow', !max)}</form>`)}
  ${section(l('Bill summary', 'ملخص الفاتورة'), `<div class="stack">${metric(t('original'), money(bill.amount))}${metric(t('previous'), money(paid))}${metric(t('remaining'), money(bill.amount - paid), 'accent-metric')}${link('wallet', t('wallet'), 'text-link')}</div>`)}</div>
  ${receipts.length > 1 ? `<div class="panel">${field(l('Choose a receipt', 'اختر إيصالاً'), `<select id="receipt-select">${receipts.map(row => option(row.id, `${row.bill.toUpperCase()} · ${date(row.time)} · ${idDisplayText(row.id)}`, selectedReceipt.id)).join('')}</select>`)}</div>` : ''}
  ${selectedReceipt ? receipt(state, selectedReceipt) : ''}`);
}
const idDisplayText = id => id.slice(0, 12);

export function funding(state) {
  const value = totals(state);
  return pageFrame('funding', t('funding'), l('Explore illustrative funding sources and configure reward rules. The prototype tracks operations separately from the reward pool.', 'استكشف مصادر التمويل التوضيحية واضبط قواعد المكافآت. يسجّل النموذج تكاليف التشغيل بمعزل عن صندوق المكافآت.'), `
  <div class="metric-grid">${metric(t('budget'), money(value.budget))}${metric(t('committed'), money(value.committed))}${metric(t('outstanding'), money(value.balance))}${metric(l('Redeemed rewards','المكافآت المستبدلة'), money(value.redeemed))}${metric(t('capacity'), money(value.capacity), 'accent-metric')}${metric(t('operating'), money(state.operating))}</div>
  <div class="grid two">
  ${section(l('Potential funding sources', 'مصادر التمويل المحتملة'), `<p>${l('Recovery revenue depends on usable materials and market terms. The simulator assigns no funding responsibility to utility providers.', 'تعتمد إيرادات الاسترداد على المواد الصالحة للاستخدام وشروط السوق. لا يسند المحاكي مسؤولية التمويل إلى مزوّدي المرافق.')}</p><form id="funding-form" class="stack" novalidate><div class="field-grid">${fundingSources.map(key => field(`${t(key)} (${l('AED', 'درهم')})`, decimalEntry(key, (state.funding[key] / 100).toFixed(2)))).join('')}${field(l('Operating and transport costs (AED)', 'تكاليف التشغيل والنقل (درهم)'), decimalEntry('operating', (state.operating / 100).toFixed(2)))}</div>${action(t('save'))}</form>`)}
  ${section(l('Reward rates and cap', 'معدلات المكافأة والسقف'), `<p>${l('Rates are illustrative points per kg. Set paper to zero to record it without a reward. General waste always earns zero. New rates affect future approvals only.', 'المعدلات التوضيحية بالنقاط لكل كغ. اضبط الورق على صفر لتسجيله دون مكافأة. النفايات العامة لا تكسب نقاطاً. تسري المعدلات الجديدة على الاعتمادات المستقبلية فقط.')}</p><form id="rules-form" class="stack" novalidate><div class="field-grid">${categories.slice(0,3).map(key => field(t(key), decimalEntry(key, state.rules.rates[key]))).join('')}${field(l('Monthly cap (AED)', 'السقف الشهري (درهم)'), decimalEntry('cap', (state.rules.cap / 100).toFixed(2)))}</div>${action(t('save'))}</form>`)}</div>`);
}


