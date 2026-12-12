
import React from "react";
import { BUSINESS_SUMMARY_JSONLD, WEBSITE_NODE } from "./business";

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
export function OrgJsonLd() {
  // Always the trading name: the site's short brand ("Antony Addy", used in
  // page titles) is not the business name the Google Business Profile shows.
  return <RawJsonLd json={BUSINESS_SUMMARY_JSONLD} />;
}

/** The website: the same node, with the same name, on every page. */
export function WebSiteJsonLd() {
  return <RawJsonLd json={{ "@context": "https://schema.org", ...WEBSITE_NODE }} />;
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

