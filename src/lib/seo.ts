export const SITE_URL = 'https://chatizi.net';
export const SITE_NAME = '查梯子 CHAtizi';
export const SITE_TAGLINE = 'INDEX LAB 动态索引实验室 · 查清楚，再选择';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function canonicalUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const withSlash = clean.endsWith('/') || clean.includes('.') ? clean : `${clean}/`;
  return `${SITE_URL}${withSlash}`;
}

export function buildOrgGraph() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: ['查梯子', 'CHAtizi', 'INDEX LAB'],
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo.svg`,
    },
    description:
      '查梯子（CHAtizi）是一个面向中文用户的网络服务查询、机场推荐、品牌档案、套餐价格比较与深度评测平台。',
  };
}

export function buildWebsiteGraph() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    inLanguage: 'zh-CN',
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/search/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : canonicalUrl(item.url),
    })),
  };
}

export function buildFaqSchema(faqs: Array<{ question: string; answer: string }>) {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

export function buildArticleSchema(opts: {
  url: string;
  title: string;
  description: string;
  pubDate: string;
  updatedDate: string;
  author?: string;
  image?: string;
  type?: 'Article' | 'BlogPosting';
}) {
  return {
    '@type': opts.type || 'Article',
    '@id': `${opts.url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': opts.url },
    headline: opts.title,
    description: opts.description,
    image: opts.image ? (opts.image.startsWith('http') ? opts.image : `${SITE_URL}${opts.image}`) : `${SITE_URL}/og-default.svg`,
    datePublished: opts.pubDate,
    dateModified: opts.updatedDate,
    inLanguage: 'zh-CN',
    author: {
      '@type': 'Organization',
      name: opts.author || '查梯子编辑部',
      url: `${SITE_URL}/about/`,
    },
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}
