import React from 'react';
import { BUSINESS_ID, BUSINESS_NAME, PERSON_ID, PERSON_NAME } from './business';

interface ArticleSchemaProps {
  headline: string;
  description: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  author: {
    name: string;
    url?: string;
  };
  publisher: {
    name: string;
    logo?: string;
  };
}

export const ArticleSchema: React.FC<ArticleSchemaProps> = ({
  headline,
  description,
  image,
  datePublished,
  dateModified,
  author,
  publisher,
}) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    ...(image && { image }),
    datePublished,
    dateModified: dateModified || datePublished,
    author: {
      '@type': 'Person',
      ...(author.name === PERSON_NAME && { '@id': PERSON_ID }),
      name: author.name,
      ...(author.url && { url: author.url }),
    },
    publisher: {
      '@type': 'Organization',
      ...(publisher.name === BUSINESS_NAME && { '@id': BUSINESS_ID }),
      name: publisher.name,
      ...(publisher.logo && { logo: { '@type': 'ImageObject', url: publisher.logo } }),
    },
  };

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
  );
};
