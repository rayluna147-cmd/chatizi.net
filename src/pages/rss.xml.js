import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const [reviews, comparisons, topics, clients, wiki, notes] = await Promise.all([
    getCollection('reviews', ({ data }) => !data.draft),
    getCollection('comparisons', ({ data }) => !data.draft),
    getCollection('topics', ({ data }) => !data.draft),
    getCollection('clients', ({ data }) => !data.draft),
    getCollection('wiki', ({ data }) => !data.draft),
    getCollection('notes', ({ data }) => !data.draft),
  ]);

  const items = [
    ...reviews.map((e) => ({
      title: e.data.title,
      pubDate: new Date(e.data.pubDate),
      description: e.data.description,
      link: `/assessment/${e.slug}/`,
    })),
    ...comparisons.map((e) => ({
      title: e.data.title,
      pubDate: new Date(e.data.pubDate),
      description: e.data.description,
      link: `/versus/${e.slug}/`,
    })),
    ...topics.map((e) => ({
      title: e.data.title,
      pubDate: new Date(e.data.pubDate),
      description: e.data.description,
      link: `/${e.data.section}/${e.slug}/`,
    })),
    ...clients.map((e) => ({
      title: e.data.title,
      pubDate: new Date(e.data.pubDate),
      description: e.data.description,
      link: `/clients/${e.slug}/`,
    })),
    ...wiki.map((e) => ({
      title: e.data.title,
      pubDate: new Date(e.data.pubDate),
      description: e.data.description,
      link: `/wiki/${e.slug}/`,
    })),
    ...notes.map((e) => ({
      title: e.data.title,
      pubDate: new Date(e.data.pubDate),
      description: e.data.description,
      link: `/notes/${e.slug}/`,
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: '查梯子 CHAtizi — INDEX LAB 动态索引实验室',
    description: '机场推荐、真实品牌档案、套餐价格研究、深度评测与网络百科更新订阅。',
    site: context.site || 'https://chatizi.net',
    items,
    customData: '<language>zh-cn</language>',
  });
}
