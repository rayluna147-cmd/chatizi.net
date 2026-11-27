import { defineCollection, z } from 'astro:content';

const faqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const baseSchema = z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.string(),
  updatedDate: z.string(),
  category: z.string(),
  tags: z.array(z.string()).default([]),
  cover: z.string().default('/og-default.svg'),
  author: z.string().default('查梯子编辑部'),
  faq: z.array(faqItemSchema).default([]),
  relatedSlugs: z.array(z.string()).default([]),
  relatedProviders: z.array(z.string()).default([]),
  pillar: z.string().optional(),
  primaryKeyword: z.string(),
  secondaryKeywords: z.array(z.string()).default([]),
  searchIntent: z.enum(['commercial', 'informational', 'navigational', 'transactional']).default('informational'),
  sources: z.array(z.string()).default(['查梯子真实品牌数据库（2026-11-27核实）']),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  indexCode: z.string().optional(),
});

const reviews = defineCollection({
  type: 'content',
  schema: baseSchema.extend({
    providerSlug: z.string(),
    summaryVerdict: z.string(),
  }),
});

const comparisons = defineCollection({
  type: 'content',
  schema: baseSchema.extend({
    providerA: z.string(),
    providerB: z.string(),
    verdictSummary: z.string(),
  }),
});

const topics = defineCollection({
  type: 'content',
  schema: baseSchema.extend({
    section: z.enum(['find', 'pricing']).default('find'),
    level: z.enum(['pillar', 'cluster']).default('pillar'),
  }),
});

const clients = defineCollection({
  type: 'content',
  schema: baseSchema.extend({
    platform: z.string().default('多平台'),
  }),
});

const wiki = defineCollection({
  type: 'content',
  schema: baseSchema.extend({
    difficulty: z.enum(['入门', '进阶', '排错']).default('入门'),
  }),
});

const notes = defineCollection({
  type: 'content',
  schema: baseSchema.extend({
    cluster: z.string().default('选购研究'),
  }),
});

export const collections = {
  reviews,
  comparisons,
  topics,
  clients,
  wiki,
  notes,
};
