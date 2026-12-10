
import React from "react";
import { BUSINESS_ID, BUSINESS_SUMMARY_JSONLD, SITE_URL, WEBSITE_ID } from "./business";

export function RawJsonLd({ json }: { json: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * The business, by the same @id as the home page's full node, so every page
 * points at one entity (src/lib/seo/business.ts). It used to declare a fresh
 * Organization with an empty sameAs on every page.
 */
export function OrgJsonLd({ siteName }: { siteName?: string }) {
  const json = siteName && siteName !== BUSINESS_SUMMARY_JSONLD.name
    ? { ...BUSINESS_SUMMARY_JSONLD, name: siteName }
    : BUSINESS_SUMMARY_JSONLD;
  return <RawJsonLd json={json} />;
}

/**
 * The website, by the home page's @id. Its search box is the blog search,
 * which reads ?q= (BlogSearch.tsx). The SearchAction used to point at
 * "<this page>?q=", a search that exists nowhere else on the site.
 */
export function WebSiteJsonLd({
  siteName,
}: {
  siteName?: string;
  /** Kept for callers; the website node always describes the whole site. */
  url?: string;
}) {
  const json = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: siteName ?? "Antony Addy",
    url: SITE_URL,
    inLanguage: "fr",
    publisher: { "@id": BUSINESS_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/blog?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  return <RawJsonLd json={json} />;
}

/** Breadcrumb JSON-LD */
export function BreadcrumbJsonLd({
  items,
}: {
  items: Array<{ name: string; item: string }>;
}) {
  const json = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.item,
    })),
  };
  return <RawJsonLd json={json} />;
}

/** Article / BlogPosting JSON-LD */
export function ArticleJsonLd({
  headline,
  description,
  image,
  datePublished,
  dateModified,
  authorName,
  type = "Article",
  url,
}: {
  headline: string;
  description?: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  type?: "Article" | "BlogPosting" | "NewsArticle";
  url?: string;
}) {
  const json = {
    "@context": "https://schema.org",
    "@type": type,
    headline,
    url,
    description,
    image,
    datePublished,
    dateModified: dateModified ?? datePublished,
    author: authorName ? { "@type": "Person", name: authorName } : undefined,
    mainEntityOfPage: url ? { "@type": "WebPage", "@id": url } : undefined,
  };
  return <RawJsonLd json={json} />;
}

