import { l, t, e, icon, link, chip, pageFrame, section, metric } from './ui.mjs';
import { evidence } from './test-evidence.mjs';

const steps = [
  ['pin', 'Choose and scan', 'اختر الموقع وامسح الرمز', 'Pick a demonstration location and simulate a QR check-in before recording the waste collected there.', 'اختر موقعاً للعرض وحاكِ تسجيل الحضور بالرمز قبل تسجيل النفايات المجمّعة فيه.'],
  ['recycle', 'Collect and verify', 'اجمع وتحقّق', 'Record your collection by material. A simulated operator reviews the weight and approves or rejects it.', 'سجّل ما جمعته حسب المادة. يراجع مشغّل المحاكاة الوزن ثم يعتمد المساهمة أو يرفضها.'],
  ['wallet', 'Earn and redeem', 'اكسب واستبدل', 'Approved eligible material earns Green Credits that can be applied to an illustrative utility bill.', 'تحصل المواد المؤهلة والمعتمدة على رصيد أخضر يمكن تطبيقه على فاتورة مرافق توضيحية.'],
];
const topics = [
  ['recycle', 'Why it matters', 'أهمية المشروع', 'Wind can disperse lightweight plastic, cans and packaging left at desert recreation sites. Capturing these materials at collection points could keep more of them in recovery streams.', 'قد تشتت الرياح البلاستيك والعلب والعبوات الخفيفة المتروكة في مواقع الترفيه الصحراوية. ويمكن لجمعها في نقاط مخصصة أن يعيد مزيداً من هذه المواد إلى مسارات الاسترداد.'],
  ['shield', 'How it works', 'آلية العمل', 'A QR check-in records a site in the browser. Operator review, an event-based ledger and explicit funding limits connect each eligible contribution to its reward.', 'يسجّل رمز الاستجابة موقعاً في المتصفح. وتربط مراجعة المشغّل ودفتر الأحداث وحدود التمويل كل مساهمة مؤهلة بمكافأتها.'],
  ['chart', 'How it could be funded', 'التمويل المحتمل', 'CSR contributions, sponsorship and potential material recovery revenue could support a capped reward pool. The model compares these assumptions with operating and transport costs.', 'قد تدعم مساهمات المسؤولية الاجتماعية والرعاية وإيرادات استرداد المواد المحتملة صندوق مكافآت محدوداً. يقارن النموذج هذه الافتراضات بتكاليف التشغيل والنقل.'],
  ['route', 'Where it could go', 'مسار التوسّع', 'An interested institution could evaluate a controlled seasonal deployment, establish material traceability and assess utility integration before considering UAE-wide expansion.', 'يمكن لمؤسسة مهتمة تقييم تشغيل موسمي مضبوط وإنشاء تتبّع للمواد ودراسة تكامل المرافق قبل النظر في التوسّع على مستوى الإمارات.'],
];

export function home() {
  return `<div class="shell home-shell">
    <section class="hero">
      <div class="hero-content">
        ${chip(l('UAE desert waste recovery', 'استرداد النفايات في صحراء الإمارات'), 'hero-chip')}
        <h1>${l('Small actions.<br><em>Greener horizons.</em>', 'خطوات صغيرة.<br><em>آفاق أكثر خضرة.</em>')}</h1>
        <p class="hero-tagline">${t('tagline')}</p>
        <p class="hero-description">${l('Explore how verified waste recovery in the UAE desert could earn Green Credits toward an everyday utility bill.', 'استكشف كيف يمكن لاسترداد النفايات المتحقَّق منه في صحراء الإمارات أن يكسبك رصيداً أخضر لفاتورة مرافق يومية.')}</p>
        <div class="actions">${link('demo', t('start'), 'hero-primary')}${link('impact', l('Explore Impact', 'استكشف الأثر'), 'hero-secondary', 'diagonal')}</div>
      </div>
      <div class="hero-caption">${icon('pin')}${l('UAE desert · Original illustration', 'صحراء الإمارات · رسم أصلي')}</div>
    </section>
    <div class="sample-band" aria-label="${l('Illustrative sample outcomes', 'نتائج المثال التوضيحي')}">
      <div class="sample-label">${icon('leaf')}<span>${l('THE SAMPLE SCENARIO', 'السيناريو النموذجي')}<small>${l('Simulated outcomes', 'نتائج محاكاة')}</small></span></div>
      ${metric(l('Waste verified', 'نفايات متحقَّق منها'), l('5 kg', '٥ كغ'))}
      ${metric(l('Green Credits earned', 'رصيد أخضر مكتسب'), l('600 pts', '٦٠٠ نقطة'))}
      ${metric(l('Applied to a utility bill', 'مطبّقة على فاتورة مرافق'), l('AED 6', '٦ د.إ.'))}
    </div>
    <section class="how">
      <div class="center-heading"><p class="eyebrow">${l('The green credit cycle', 'دورة الرصيد الأخضر')}</p><h2>${l('From the dunes to your bill', 'من الكثبان إلى فاتورتك')}</h2><p>${l('Follow one contribution through collection, verification and a simulated redemption.', 'تابع مساهمة واحدة من الجمع والتحقق إلى الاستبدال بالمحاكاة.')}</p></div>
      <div class="steps-grid">${steps.map(([symbol, en, ar, body, bodyAr], index) => `<article class="step-card"><div class="step-top"><span class="icon-tile">${icon(symbol)}</span><span class="step-index">${String(index + 1).padStart(2, '0')}</span></div><h3>${l(en, ar)}</h3><p>${l(body, bodyAr)}</p></article>`).join('')}</div>
    </section>
    <section class="home-details"><div class="section-head"><div><p class="eyebrow">${l('About the prototype', 'عن النموذج الأولي')}</p><h2>${l('A second life for desert waste', 'حياة ثانية لنفايات الصحراء')}</h2></div>${link('about', t('about'), 'secondary')}</div><div class="topic-grid">${topics.map(([symbol, en, ar, body, bodyAr]) => `<article>${icon(symbol)}<h3>${l(en,ar)}</h3><p>${l(body,bodyAr)}</p></article>`).join('')}</div></section>
    <section class="review-band"><div><h2>${t('juryMode')}</h2><p>${l('Walk through the complete sample, inspect the ledger and review the software test evidence.', 'راجع المثال الكامل وافحص الدفتر واطّلع على أدلة اختبار البرمجيات.')}</p></div>${link('jury', t('juryMode'), 'hero-primary', 'diagonal')}</section>
  </div>`;
}

export function about() {
  return pageFrame('about', t('about'), l('A local, bilingual prototype for connecting verified environmental contributions with simulated household value.', 'نموذج أولي محلي وثنائي اللغة يربط المساهمات البيئية المتحقَّق منها بقيمة معيشية محاكية.'), `
  <div class="grid two">${topics.map(([symbol, en, ar, body, bodyAr]) => section(l(en, ar), `<span class="icon-tile">${icon(symbol)}</span><p>${l(body,bodyAr)}</p>`)).join('')}
  ${section(l('Circular economy and community benefits', 'الاقتصاد الدائري والفوائد المجتمعية'), `<p>${l('Separate materials at collection, record their verified weights, and make reusable material available for recovery. The proposed feedback loop rewards responsible recreation and gives operators clearer collection records. These benefits require field evaluation.', 'تُفرز المواد عند الجمع وتُسجّل أوزانها المتحقَّق منها ثم تتاح المواد القابلة للاسترداد. تحفّز الدورة المقترحة الترفيه المسؤول وتتيح سجلات جمع أوضح للمشغّلين. وتتطلب هذه الفوائد تقييماً ميدانياً.')}</p>`)}
  ${section(l('Development status and limits', 'حالة التطوير والقيود'), `<p>${l('Version 1.0 runs in one browser. Roles, sites, verifications and reward funding are illustrative. Independent qualification for any award and institutional feasibility would need external review. The owner has made no commitment to conduct a trial, buy equipment or finance implementation.', 'يعمل الإصدار ١٫٠ في متصفح واحد. الأدوار والمواقع وعمليات التحقق وتمويل المكافآت توضيحية. وتتطلب أهلية أي جائزة والجدوى المؤسسية مراجعة خارجية. لم يلتزم المالك بإجراء تجربة أو شراء معدات أو تمويل التنفيذ.')}</p>`)}</div>
  <div class="actions">${link('roadmap', t('roadmap'), 'secondary')}${link('demo', t('start'))}</div>`, t('proof'));
}

const phases = [
  ['Digital proof of concept', 'نموذج رقمي لإثبات المفهوم', 'Explore eligibility, ledger accounting, billing and seasonal projections in a local browser.', 'استكشاف الأهلية ومحاسبة الدفتر والفواتير والتوقعات الموسمية في متصفح محلي.'],
  ['Institutional assessment and partnership development', 'التقييم المؤسسي وتطوير الشراكات', 'Interested institutions could assess waste handling, funding, safeguarding, data governance and incentives.', 'يمكن للمؤسسات المهتمة تقييم إدارة النفايات والتمويل والسلامة وحوكمة البيانات والحوافز.'],
  ['Potential controlled field evaluation', 'تقييم ميداني منضبط محتمل', 'Interested institutions could evaluate QR-enabled collection points, electronic weighing and material traceability at an approved site.', 'قد تختبر مؤسسات مهتمة نقاط جمع مزوّدة برموز استجابة وأنظمة وزن إلكترونية وتتبّع المواد في موقع معتمد.'],
  ['Potential utility integration', 'تكامل محتمل مع خدمات المرافق', 'Institutions could assess UAE PASS, secure billing APIs, reconciled settlements and access-controlled dashboards.', 'قد تدرس المؤسسات الهوية الرقمية الإماراتية وواجهات الفوترة الآمنة وتسوية المستحقات ولوحات المعلومات المقيّدة بالصلاحيات.'],
  ['Potential expansion across the UAE', 'توسّع محتمل في أنحاء الإمارات', 'Seasonal performance, contract terms, regional capacity and evaluation results could inform phased expansion.', 'قد تستند مراحل التوسّع إلى الأداء الموسمي وشروط العقود والطاقة الاستيعابية للمناطق ونتائج التقييم.'],
];

export function roadmap() {
  return pageFrame('roadmap', t('roadmap'), l('Each phase is a possible institutional decision. The project owner has made no commitment to field trials, equipment purchases or implementation funding.', 'تمثل كل مرحلة قراراً مؤسسياً محتملاً. لم يلتزم مالك المشروع بتجارب ميدانية أو شراء معدات أو تمويل التنفيذ.'), `<ol class="roadmap">${phases.map(([en, ar, body, bodyAr], index) => `<li><span class="phase">${index + 1}</span><div><h2>${l(en,ar)}</h2><p>${l(body,bodyAr)}</p></div></li>`).join('')}</ol>`, l('Potential future implementation','تنفيذ مستقبلي محتمل'));
}

export function jury() {
  return pageFrame('jury', t('juryMode'), l('Green Credit UAE proposes a way to link verified waste recovery at UAE desert recreation sites with capped Green Credits for simulated household bills.', 'يقترح رصيد أخضر ربط استرداد النفايات المتحقَّق منه في مواقع الترفيه الصحراوية في الإمارات برصيد محدود لفواتير منزلية محاكية.'), `
  <div class="review-band jury-intro"><div><h2>${l('Review the full contribution lifecycle', 'راجع دورة حياة المساهمة كاملة')}</h2><p>${l('The complete sample scans Al Qudra, verifies 3 kg of plastic and 2 kg of aluminium, earns 600 points and applies AED 6 to an AED 450 sample bill.', 'يمسح المثال الكامل رمز القدرة ويتحقق من ٣ كغ بلاستيك و٢ كغ ألمنيوم ويكسب ٦٠٠ نقطة ويطبّق ٦ دراهم على فاتورة نموذجية بقيمة ٤٥٠ درهماً.')}</p><div class="actions"><button id="run-sample" class="button hero-primary" type="button">${t('runSample')}${icon('arrow')}</button>${link('demo', t('guided'), 'hero-secondary')}<button id="reset-demo" class="button hero-secondary" type="button">${t('reset')}</button></div></div></div>
  <div class="grid two">
  ${section(l('Problem and proposed innovation', 'المشكلة والابتكار المقترح'), `<p>${l('Lightweight litter can disperse from winter recreation areas. Common recycling incentives may use item counts, vouchers or points. This proposal ties a site check-in and verified material weight to a seasonal reward pool and a household bill simulation. The comparison describes design choices, with no claim of market firsts.', 'قد تتطاير النفايات الخفيفة من مناطق الترفيه الشتوي. وقد تستخدم الحوافز التقليدية عدّ القطع أو القسائم أو النقاط. يربط المقترح تسجيل الموقع والوزن المتحقَّق منه بصندوق مكافآت موسمي ومحاكاة لفاتورة منزلية. تصف المقارنة خيارات التصميم دون ادعاء السبق في السوق.')}</p>`)}
  ${section(l('Architecture and fraud controls', 'البنية وضوابط الاحتيال'), `<p>${l('A static app reconstructs wallet, bill and funding balances from validated browser events. Unique IDs, one-time review, site-origin declarations, weight bounds and funding checks illustrate safeguards. Browser roles and records remain editable by someone with local access.', 'يعيد تطبيق ثابت بناء أرصدة المحفظة والفاتورة والتمويل من أحداث المتصفح المتحقَّق منها. توضّح المعرّفات الفريدة والمراجعة مرة واحدة وإقرار مصدر النفايات وحدود الوزن وفحوص التمويل الضوابط. تظل أدوار المتصفح وسجلاته قابلة للتعديل لمن لديه وصول محلي.')}</p>${link('operator', t('operator'), 'text-link')}`)}
  ${section(l('Financial and environmental assumptions', 'الافتراضات المالية والبيئية'), `<p>${l('Compare seasonal verified kilograms, reward liabilities and the funding gap under different participation, cost and sponsorship assumptions. Recovery revenues are contingent and utilities are potential integration categories.', 'قارن الكيلوغرامات الموسمية المتحقَّق منها والتزامات المكافآت وفجوة التمويل بافتراضات مختلفة للمشاركة والتكاليف والرعاية. إيرادات الاسترداد محتملة والمرافق فئات للتكامل المحتمل.')}</p>${link('impact', t('explore'), 'text-link')}`)}
  ${section(l('Scalability and limitations', 'قابلية التوسّع والقيود'), `<p>${l('Scaling would require server-side authorization, trustworthy collection records, independent evaluation and institutional agreements. The prototype has no real utility accounts, cash settlement, field data or confirmed partners.', 'يتطلب التوسّع صلاحيات على الخادم وسجلات جمع موثوقة وتقييماً مستقلاً واتفاقات مؤسسية. لا يتضمن النموذج حسابات مرافق حقيقية أو تسويات نقدية أو بيانات ميدانية أو شركاء مؤكدين.')}</p>${link('roadmap', t('roadmap'), 'text-link')}`)}
  </div>
  ${section(l('Actual software test evidence', 'أدلة اختبار البرمجيات الفعلية'), `<p>${l(evidence.en, evidence.ar)}</p><p><code>npm test</code> · <code>npm run test:browser</code> · <code>docs/TEST_REPORT.md</code></p>`)}
  <dialog id="confirmation"><h2 id="confirm-title"></h2><p id="confirm-text"></p><form method="dialog" class="actions"><button class="button secondary" value="cancel">${t('cancel')}</button><button class="button primary" value="confirm">${t('confirm')}</button></form></dialog>`, t('proof'));
}

