import providersRaw from '@data/providers.json';
import plansRaw from '@data/plans.json';
import affiliatesRaw from '@data/affiliates.json';
import editorialRankingRaw from '@data/editorial-ranking.json';
import evidenceRaw from '@data/evidence.json';

export type CommercialTier = 'PRIMARY' | 'FEATURED' | 'PARTNER';

export interface Provider {
  id: string;
  slug: string;
  code: string;
  name: string;
  aliases: string[];
  rank: number;
  tier: CommercialTier;
  tierLabel: string;
  priceMonthly: number;
  currency: string;
  dataGB: number;
  billingCycle: string;
  coupon: string;
  affiliateUrl: string;
  goPath: string;
  directoryPath: string;
  assessmentPath: string;
  logo: string;
  sourceType: string;
  sourceLabel: string;
  verifiedDate: string;
  status: string;
  tagline: string;
  rankingReason: string;
  highlights: string[];
  limitations: string[];
  bestFor: string[];
  relatedTopics: string[];
}

export interface Plan {
  planId: string;
  providerSlug: string;
  planName: string;
  billingCycle: string;
  billingLabel: string;
  priceBeforeDiscount: number;
  currency: string;
  dataGB: number;
  unitCostPerGB: number;
  coupon: string;
  discountRateVerified: boolean;
  verifiedDate: string;
  source: string;
}

export const EDITORIAL_ORDER: string[] = editorialRankingRaw.order;
export const RANKING_POLICY: string = editorialRankingRaw.policy;
export const EVIDENCE_DISCLOSURE: string = evidenceRaw.disclosure;

export function getProviders(): Provider[] {
  const list = providersRaw as Provider[];
  return [...list].sort(
    (a, b) => EDITORIAL_ORDER.indexOf(a.slug) - EDITORIAL_ORDER.indexOf(b.slug)
  );
}

export function getProviderBySlug(slug: string): Provider | undefined {
  return getProviders().find((p) => p.slug === slug);
}

export function getPlans(): Plan[] {
  return plansRaw as Plan[];
}

export function getPlanByProvider(slug: string): Plan | undefined {
  return getPlans().find((p) => p.providerSlug === slug);
}

export function getUnitCost(provider: Pick<Provider, 'priceMonthly' | 'dataGB'>): number {
  return Number((provider.priceMonthly / provider.dataGB).toFixed(2));
}

export function getAffiliateMap() {
  return affiliatesRaw as Record<
    string,
    { slug: string; name: string; url: string; coupon: string; tier: CommercialTier; rel: string }
  >;
}

export function getEvidenceByProvider(slug: string) {
  return evidenceRaw.records.find((r) => r.providerSlug === slug);
}

export function getProvidersBySlugs(slugs: string[]): Provider[] {
  const all = getProviders();
  return slugs
    .map((s) => all.find((p) => p.slug === s))
    .filter((p): p is Provider => Boolean(p));
}
