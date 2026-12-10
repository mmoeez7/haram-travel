import "server-only";

import { unstable_noStore as noStore } from "next/cache";
import { prisma } from "@/lib/db";
import {
  DEFAULT_HOME_CONTENT,
  type HomeContent,
  type HomeFaqItem,
  type HomeStepItem,
  type HomeWhyItem,
} from "@/lib/home-content-shared";

export type {
  HomeContent,
  HomeFaqItem,
  HomeStepItem,
  HomeWhyItem,
} from "@/lib/home-content-shared";
export { DEFAULT_HOME_CONTENT } from "@/lib/home-content-shared";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeHomeContent(raw: unknown): HomeContent {
  if (!isObject(raw)) return DEFAULT_HOME_CONTENT;
  const base = DEFAULT_HOME_CONTENT;
  const hero = isObject(raw.hero) ? { ...base.hero, ...raw.hero } : base.hero;
  const featured = isObject(raw.featured)
    ? { ...base.featured, ...raw.featured }
    : base.featured;
  const whyUsRaw = isObject(raw.whyUs) ? raw.whyUs : {};
  const stepsRaw = isObject(raw.steps) ? raw.steps : {};
  const faqRaw = isObject(raw.faq) ? raw.faq : {};

  return {
    hero: {
      ...base.hero,
      ...hero,
    },
    featured: {
      ...base.featured,
      ...featured,
    },
    whyUs: {
      ...base.whyUs,
      ...whyUsRaw,
      items: Array.isArray(whyUsRaw.items)
        ? (whyUsRaw.items as HomeWhyItem[])
        : base.whyUs.items,
    },
    steps: {
      ...base.steps,
      ...stepsRaw,
      items: Array.isArray(stepsRaw.items)
        ? (stepsRaw.items as HomeStepItem[])
        : base.steps.items,
    },
    faq: {
      ...base.faq,
      ...faqRaw,
      items: Array.isArray(faqRaw.items)
        ? (faqRaw.items as HomeFaqItem[])
        : base.faq.items,
    },
    seoHtml:
      typeof raw.seoHtml === "string" && raw.seoHtml.trim()
        ? raw.seoHtml
        : base.seoHtml,
    metaTitle:
      typeof raw.metaTitle === "string" && raw.metaTitle.trim()
        ? raw.metaTitle
        : base.metaTitle,
    metaDescription:
      typeof raw.metaDescription === "string" && raw.metaDescription.trim()
        ? raw.metaDescription
        : base.metaDescription,
  };
}

export async function getHomeContent(): Promise<HomeContent> {
  noStore();
  try {
    const page = await prisma.sitePage.findUnique({ where: { id: "home" } });
    if (!page) return DEFAULT_HOME_CONTENT;
    return mergeHomeContent({
      ...(isObject(page.content) ? page.content : {}),
      metaTitle: page.metaTitle ?? undefined,
      metaDescription: page.metaDescription ?? undefined,
    });
  } catch {
    return DEFAULT_HOME_CONTENT;
  }
}

export function homeContentToDbPayload(content: HomeContent) {
  const { metaTitle, metaDescription, ...sections } = content;
  return {
    metaTitle,
    metaDescription,
    content: sections,
  };
}
