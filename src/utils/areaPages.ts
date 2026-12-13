import type { LuxuryAreaDetail } from '../data/luxuryAreasData';
import {
  SITE_DOMAIN,
  PHONE_DISPLAY,
  WHATSAPP_INTL,
  escapeHtml,
  buildSharedHeadScripts,
  buildSharedStyles,
  buildHeaderHtml,
  buildStickyCtaHtml,
} from './seoArticles';

export const AREAS_BASE_PATH = '/areas';

export const BRAND_NAME = 'رويال موفرز VIP';

/**
 * صفحات المناطق لا تعرض أي أسعار. بعض نصوص البيانات على الموقع تحتوي أسعاراً
 * (مثل "تبدأ من 2500 ج.م")، ويتم حذف جملة السعر عند بناء الصفحة مع إبقاء باقي الوصف.
 */
const PRICE_PATTERNS: RegExp[] = [
  /\s*بسعر\s*يبدأ\s*من\s*[\d,.]+\s*ج(?:\.م|نيه)?(?:\s*فقط)?(?:\s*للوحدة)?/g,
  /\s*يبدأ\s*من\s*[\d,.]+\s*ج(?:\.م|نيه)?(?:\s*فقط)?(?:\s*للوحدة)?/g,
  /\s*تبدأ\s*من\s*[\d,.]+\s*ج(?:\.م|نيه)?(?:\s*فقط)?(?:\s*للوحدة)?/g,
  /\s*بسعر\s*[\d,.]+\s*ج(?:\.م|نيه)?(?:\s*للوحدة)?/g,
  /\s*[\d,.]+\s*ج\.م(?:\s*للوحدة)?/g,
  /\s*[\d,.]+\s*ج(?:نيه)?(?=\s|$|[،.])/g,
];

export function stripPrices(input: string): string {
  let out = input;
  for (const re of PRICE_PATTERNS) {
    out = out.replace(re, '');
  }
  return out.replace(/\s{2,}/g, ' ').replace(/\s+([،.])/g, '$1').trim();
}

export function containsPrice(input: string): boolean {
  return /[\d,.]+\s*ج(?:\.م|نيه)?(?![ا-ي])/.test(input) || input.includes('جنيه');
}

/**
 * خدمة النقل والتغليف كما هي معروضة على الموقع (بدون أي أسعار أو وعود إضافية).
 */
export const AREA_SERVICES = [
  {
    title: 'نقل الأثاث والعفش',
    desc: 'بسيارات مغلقة ومبطنة خصيصاً للشوارع والكمبوندات.',
  },
  {
    title: 'فك وتركيب الأثاث',
    desc: 'فنيون ونجارون متخصصون في غرف النوم الإيطالية والمطابخ.',
  },
  {
    title: 'فك وتركيب التكييفات',
    desc: 'فنيو تكييف معتمدون مع حفظ شحنة الفريون وإعادة التشغيل.',
  },
  {
    title: 'تغليف الأثاث الشامل',
    desc: 'بابلز 3 طبقات، فوم عازل، واسترتش لمنع أي خدوش.',
  },
  {
    title: 'ونش رفع الأثاث الهيدروليكي',
    desc: 'رفع وتنزيل حتى الدور 25 دون لمس السلالم.',
  },
  {
    title: 'نقل المقتنيات الحساسة',
    desc: 'حماية فائقة للأنتيكات، النجف الكريستال، والأطقم الصيني.',
  },
];

export function areaPagePath(slug: string): string {
  return `${AREAS_BASE_PATH}/${slug}/`;
}

export function areaPageUrl(slug: string): string {
  return `${SITE_DOMAIN}${areaPagePath(slug)}`;
}

export function areaSeoTitle(area: LuxuryAreaDetail): string {
  return `${area.fullName} | ${BRAND_NAME}`;
}

export function areaWhatsappUrl(area: LuxuryAreaDetail): string {
  const text = `السلام عليكم، أرغب في حجز نقل أثاث في منطقة (${area.name}) مع ${BRAND_NAME}`;
  return `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(text)}`;
}

function buildAreaExtraStyles(): string {
  return `    <style>
      .area-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 20px; padding: 0; list-style: none; }
      .area-chips li { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 8px 12px; font-size: 14px; font-weight: 700; color: #e2e8f0; }
      .area-chips .tag { color: var(--gold); font-size: 11px; font-weight: 800; margin-inline-start: 6px; }
      .service-list { margin: 14px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
      .service-list li { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 14px 16px; }
      .service-list h3 { margin: 0 0 6px; font-size: 16px; }
      .service-list p { margin: 0; font-size: 14px; color: var(--muted); }
      .contact-strip { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0 26px; }
      .contact-strip a { font-size: 15px; }
      .area-nav-links { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 0; padding: 0; list-style: none; }
      .area-nav-links a { display: inline-block; background: var(--surface-2); border: 1px solid var(--border); border-radius: 999px; padding: 7px 14px; font-size: 14px; font-weight: 700; color: #e2e8f0; }
      .area-nav-links a:hover { border-color: var(--gold); color: var(--gold); text-decoration: none; }
      .area-nav-links a[aria-current="page"] { background: rgba(251, 191, 36, 0.16); border-color: var(--gold); color: var(--gold); }
    </style>`;
}

export interface AreaPageValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateAreaPages(areas: LuxuryAreaDetail[]): AreaPageValidationResult {
  const errors: string[] = [];
  const seenSlugs = new Set<string>();
  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();
  const seenH1 = new Set<string>();

  if (areas.length === 0) {
    errors.push('No areas registered');
  }

  for (const area of areas) {
    if (!/^[a-z0-9-]+$/.test(area.slug)) {
      errors.push(`Invalid area slug: "${area.slug}"`);
    }
    if (seenSlugs.has(area.slug)) {
      errors.push(`Duplicate area slug: "${area.slug}"`);
    }
    seenSlugs.add(area.slug);

    const title = areaSeoTitle(area);
    if (title.length < 20 || title.length > 72) {
      errors.push(`Area title length out of bounds (${title.length}): "${area.slug}"`);
    }
    if (seenTitles.has(title)) {
      errors.push(`Duplicate area title: "${title}"`);
    }
    seenTitles.add(title);

    if (area.metaDescription.length < 100 || area.metaDescription.length > 185) {
      errors.push(`Area meta description length out of bounds (${area.metaDescription.length}): "${area.slug}"`);
    }
    if (seenDescriptions.has(area.metaDescription)) {
      errors.push(`Duplicate area meta description: "${area.slug}"`);
    }
    seenDescriptions.add(area.metaDescription);

    if (seenH1.has(area.fullName)) {
      errors.push(`Duplicate area H1: "${area.fullName}"`);
    }
    seenH1.add(area.fullName);

    if (area.subDistricts.length === 0) {
      errors.push(`Area "${area.slug}" has no districts`);
    }
  }

  return { valid: errors.length === 0, errors };
}

function buildAreaSchema(area: LuxuryAreaDetail): string {
  const canonicalUrl = areaPageUrl(area.slug);
  const graph: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${canonicalUrl}#service`,
        name: area.fullName,
        serviceType: 'نقل وتغليف الأثاث',
        description: area.metaDescription,
        url: canonicalUrl,
        inLanguage: 'ar-EG',
        areaServed: [
          { '@type': 'Place', name: area.name },
          ...area.subDistricts.map((d) => ({ '@type': 'Place', name: d.name })),
        ],
        provider: {
          '@type': 'Organization',
          name: `${BRAND_NAME} لنقل وتغليف الأثاث`,
          url: `${SITE_DOMAIN}/`,
          telephone: PHONE_DISPLAY,
          image: `${SITE_DOMAIN}/assets/logos/royal_movers_logo.jpg`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_DOMAIN}/` },
          { '@type': 'ListItem', position: 2, name: 'مناطق الخدمة', item: `${SITE_DOMAIN}${AREAS_BASE_PATH}/` },
          { '@type': 'ListItem', position: 3, name: area.name, item: canonicalUrl },
        ],
      },
    ],
  };

  if (area.customFaqs.length > 0) {
    (graph['@graph'] as Record<string, unknown>[]).push({
      '@type': 'FAQPage',
      mainEntity: area.customFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    });
  }

  return JSON.stringify(graph);
}

function buildOtherAreasLinks(areas: LuxuryAreaDetail[], currentSlug: string): string {
  return areas
    .map((a) => {
      const isCurrent = a.slug === currentSlug;
      return `          <li><a href="${areaPagePath(a.slug)}"${isCurrent ? ' aria-current="page"' : ''}>${escapeHtml(a.name)}</a></li>`;
    })
    .join('\n');
}

export function buildAreaPageHtml(area: LuxuryAreaDetail, allAreas: LuxuryAreaDetail[]): string {
  const canonicalUrl = areaPageUrl(area.slug);
  const waUrl = areaWhatsappUrl(area);
  const coverImage = area.coverImage.startsWith('http')
    ? area.coverImage
    : `${SITE_DOMAIN}${area.coverImage}`;

  const servicesHtml = AREA_SERVICES.map(
    (srv) => `          <li>
            <h3>${escapeHtml(srv.title)}</h3>
            <p>${escapeHtml(srv.desc)}</p>
          </li>`
  ).join('\n');

  const districtsHtml = area.subDistricts
    .map(
      (d) =>
        `          <li>${escapeHtml(stripPrices(d.name))}<span class="tag">${escapeHtml(stripPrices(d.tag))}</span></li>`
    )
    .join('\n');

  const compoundsHtml =
    area.compounds.length > 0
      ? `        <section class="article-section">
          <h2>كمبوندات ومناطق سكنية نخدمها في ${escapeHtml(area.name)}</h2>
          <p>ننسق مع إدارات الأمن والبوابات لتسهيل إجراءات الدخول، ونحدد مسار العفش ومكان وقوف السيارة قبل يوم النقل.</p>
          <ul class="styled-list">
${area.compounds
  .map((c) => `            <li><strong>${escapeHtml(c.nameAr)}</strong> (${escapeHtml(c.name)}) — ${escapeHtml(stripPrices(c.type))}</li>`)
  .join('\n')}
          </ul>
        </section>
`
      : '';

  const pillarsHtml = area.pillars
    .map(
      (p) => `          <li>
            <h3>${escapeHtml(stripPrices(p.title))}</h3>
            <p>${escapeHtml(stripPrices(p.desc))}</p>
          </li>`
    )
    .join('\n');

  const faqsHtml = area.customFaqs
    .map(
      (faq, idx) => `        <details class="faq-item"${idx === 0 ? ' open' : ''}>
          <summary>${escapeHtml(stripPrices(faq.q))}</summary>
          <p>${escapeHtml(stripPrices(faq.a))}</p>
        </details>`
    )
    .join('\n');

  const faqSection =
    area.customFaqs.length > 0
      ? `        <section id="area-faq" class="faq-section">
          <h2>أسئلة شائعة حول نقل الأثاث في ${escapeHtml(area.name)}</h2>
${faqsHtml}
        </section>
`
      : '';

  return `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
${buildSharedHeadScripts()}
    <title>${escapeHtml(areaSeoTitle(area))}</title>
    <meta name="description" content="${escapeHtml(area.metaDescription)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${escapeHtml(areaSeoTitle(area))}" />
    <meta property="og:description" content="${escapeHtml(area.metaDescription)}" />
    <meta property="og:site_name" content="${BRAND_NAME} | Royal Movers Egypt" />
    <meta property="og:locale" content="ar_EG" />
    <meta property="og:image" content="${coverImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(areaSeoTitle(area))}" />
    <meta name="twitter:description" content="${escapeHtml(area.metaDescription)}" />
    <meta name="twitter:image" content="${coverImage}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;700;800;900&display=swap" media="print" onload="this.media='all'" />
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;700;800;900&display=swap" /></noscript>
    <script type="application/ld+json">${buildAreaSchema(area)}</script>
${buildSharedStyles()}
${buildAreaExtraStyles()}
  </head>
  <body>
${buildHeaderHtml()}
    <main class="container">
      <article class="article-wrap">
        <nav aria-label="مسار الصفحة" class="breadcrumb">
          <a href="/">الرئيسية</a>
          <span aria-hidden="true">/</span>
          <a href="${AREAS_BASE_PATH}/">مناطق الخدمة</a>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(area.name)}</span>
        </nav>

        <span class="badge">${escapeHtml(area.badge)}</span>
        <h1>${escapeHtml(stripPrices(area.fullName))}</h1>
        <p class="lead">${escapeHtml(stripPrices(area.heroSubtitle))}</p>

        <div class="contact-strip">
          <a class="btn btn-call" href="tel:${PHONE_DISPLAY}" onclick="return gtag_report_conversion('tel:${PHONE_DISPLAY}');">اتصل الآن: <span dir="ltr">${PHONE_DISPLAY}</span></a>
          <a class="btn btn-wa" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">واتساب الحجز المباشر</a>
        </div>

        <figure class="hero-figure">
          <img src="${escapeHtml(area.coverImage)}" alt="${escapeHtml(area.fullName)} — ${BRAND_NAME}" width="800" height="520" fetchpriority="high" />
          <figcaption>${escapeHtml(area.fullName)} — ${BRAND_NAME}</figcaption>
        </figure>

        <section class="article-section">
          <h2>خدمتنا في ${escapeHtml(area.name)}</h2>
          <p>${escapeHtml(stripPrices(area.experienceText))}</p>
        </section>

        <section class="article-section">
          <h2>خدمات النقل والتغليف المتاحة في ${escapeHtml(area.name)}</h2>
          <p>ننفذ كل خدمة بطاقم متخصص وأدوات مناسبة لنوع الأثاث والمبنى في ${escapeHtml(area.name)}.</p>
          <ul class="service-list">
${servicesHtml}
          </ul>
        </section>

        <section class="article-section">
          <h2>الأحياء والمناطق الفرعية التي نغطيها في ${escapeHtml(area.name)}</h2>
          <ul class="area-chips">
${districtsHtml}
          </ul>
        </section>

${compoundsHtml}        <section class="article-section">
          <h2>طريقة عملنا في ${escapeHtml(area.name)}</h2>
          <ul class="service-list">
${pillarsHtml}
          </ul>
        </section>

${faqSection}        <div class="cta-box">
          <h2>احجز نقل الأثاث في ${escapeHtml(area.name)}</h2>
          <p>الخط الساخن الموحد ${BRAND_NAME}: ${PHONE_DISPLAY} — متاحون 24 ساعة طوال أيام الأسبوع، مع معاينة قبل التنفيذ وخطة نقل واضحة.</p>
          <div class="cta-actions">
            <a class="btn btn-call" href="tel:${PHONE_DISPLAY}" onclick="return gtag_report_conversion('tel:${PHONE_DISPLAY}');">اتصال فوري: <span dir="ltr">${PHONE_DISPLAY}</span></a>
            <a class="btn btn-wa" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">احجز عبر واتساب</a>
          </div>
        </div>

        <section aria-label="مناطق الخدمة الأخرى">
          <h2>كل مناطق الخدمة</h2>
          <ul class="area-nav-links">
${buildOtherAreasLinks(allAreas, area.slug)}
          </ul>
          <p style="margin-top:18px">
            <a href="/">الصفحة الرئيسية لموقع ${BRAND_NAME}</a> ·
            <a href="${AREAS_BASE_PATH}/">كل مناطق الخدمة</a> ·
            <a href="/articles/">مقالات وأدلة نقل الأثاث</a>
          </p>
        </section>
      </article>
    </main>

    <footer class="site-footer">
      <p>© ${new Date().getFullYear()} شركة ${BRAND_NAME} لنقل وتغليف الأثاث — ${escapeHtml(area.name)} — الخط الساخن: <a href="tel:${PHONE_DISPLAY}" onclick="return gtag_report_conversion('tel:${PHONE_DISPLAY}');" dir="ltr">${PHONE_DISPLAY}</a></p>
      <p><a href="/">shelhaegypt.com</a> · <a href="${AREAS_BASE_PATH}/">مناطق الخدمة</a> · <a href="/articles/">مقالات وأدلة النقل</a></p>
    </footer>
${buildStickyCtaHtml(waUrl)}
  </body>
</html>
`;
}

export function buildAreasIndexHtml(areas: LuxuryAreaDetail[]): string {
  const canonicalUrl = `${SITE_DOMAIN}${AREAS_BASE_PATH}/`;
  const waUrl = `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(
    'السلام عليكم، أرغب في الاستفسار عن خدمات نقل وتغليف الأثاث مع رويال موفرز VIP'
  )}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        url: canonicalUrl,
        name: `مناطق خدمة نقل الأثاث | ${BRAND_NAME}`,
        description:
          'صفحات مناطق خدمة رويال موفرز VIP لنقل وتغليف الأثاث في القاهرة والجيزة والساحل الشمالي: الشيخ زايد، التجمع الخامس، 6 أكتوبر، مدينتي والرحاب، العاصمة الإدارية، الساحل الشمالي، المعادي والزمالك، والعجوزة والدقي والهرم وفيصل ووسط البلد.',
        inLanguage: 'ar-EG',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: areas.map((a, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: areaPageUrl(a.slug),
            name: a.name,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_DOMAIN}/` },
          { '@type': 'ListItem', position: 2, name: 'مناطق الخدمة', item: canonicalUrl },
        ],
      },
    ],
  };

  const cardsHtml = areas
    .map(
      (area) => `        <article class="card">
          <img src="${escapeHtml(area.coverImage)}" alt="${escapeHtml(area.fullName)} — ${BRAND_NAME}" width="400" height="220" loading="lazy" decoding="async" />
          <div class="card-body">
            <span class="card-cat">${escapeHtml(area.badge)}</span>
            <h2><a href="${areaPagePath(area.slug)}" style="color:#fff">${escapeHtml(stripPrices(area.name))}</a></h2>
            <p>${escapeHtml(stripPrices(area.heroSubtitle))}</p>
            <a class="card-link" href="${areaPagePath(area.slug)}">صفحة ${escapeHtml(area.name)} ←</a>
          </div>
        </article>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
${buildSharedHeadScripts()}
    <title>مناطق خدمة نقل الأثاث في القاهرة والجيزة | ${BRAND_NAME}</title>
    <meta name="description" content="مناطق خدمة رويال موفرز VIP لنقل وتغليف الأثاث: الشيخ زايد، التجمع الخامس، 6 أكتوبر، مدينتي والرحاب، العاصمة الإدارية، المعادي والعجوزة والدقي. 01233391255." />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="مناطق خدمة نقل الأثاث | ${BRAND_NAME}" />
    <meta property="og:description" content="كل منطقة نخدمها في صفحة مستقلة: الأحياء والكمبوندات وطريقة العمل وأرقام التواصل." />
    <meta property="og:image" content="${SITE_DOMAIN}/assets/logos/royal_movers_logo.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;700;800;900&display=swap" media="print" onload="this.media='all'" />
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;700;800;900&display=swap" /></noscript>
    <script type="application/ld+json">${JSON.stringify(schemaGraph)}</script>
${buildSharedStyles()}
${buildAreaExtraStyles()}
  </head>
  <body>
${buildHeaderHtml()}
    <main class="container">
      <nav aria-label="مسار الصفحة" class="breadcrumb">
        <a href="/">الرئيسية</a>
        <span aria-hidden="true">/</span>
        <span>مناطق الخدمة</span>
      </nav>

      <span class="badge">مناطق خدمة ${BRAND_NAME}</span>
      <h1>مناطق خدمة نقل وتغليف الأثاث</h1>
      <p class="lead">لكل منطقة صفحة مستقلة توضح ما تغطيه خدمتنا فيها، والأحياء والكمبوندات التي نصل إليها، وطريقة العمل، وأرقام التواصل. اختر منطقتك من القائمة.</p>

      <div class="cards-grid">
${cardsHtml}
      </div>

      <div class="cta-box">
        <h2>منطقتك غير مذكورة؟</h2>
        <p>اتصل على الخط الساخن الموحد ${PHONE_DISPLAY} أو راسلنا على واتساب لمعرفة تغطية منطقتك وترتيب معاينة قبل التنفيذ.</p>
        <div class="cta-actions">
          <a class="btn btn-call" href="tel:${PHONE_DISPLAY}" onclick="return gtag_report_conversion('tel:${PHONE_DISPLAY}');">اتصل الآن: <span dir="ltr">${PHONE_DISPLAY}</span></a>
          <a class="btn btn-wa" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">احجز عبر واتساب</a>
        </div>
      </div>
    </main>

    <footer class="site-footer">
      <p>© ${new Date().getFullYear()} شركة ${BRAND_NAME} لنقل وتغليف الأثاث — الخط الساخن: <a href="tel:${PHONE_DISPLAY}" onclick="return gtag_report_conversion('tel:${PHONE_DISPLAY}');" dir="ltr">${PHONE_DISPLAY}</a></p>
      <p><a href="/">shelhaegypt.com</a> · <a href="/articles/">مقالات وأدلة النقل</a></p>
    </footer>
${buildStickyCtaHtml(waUrl)}
  </body>
</html>
`;
}
