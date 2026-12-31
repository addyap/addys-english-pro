
import React, { useRef } from 'react';
import { useParams, useLoaderData, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, GraduationCap, ArrowRight } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import ReadingProgress from '../components/ReadingProgress';
import CtaBand from '@/components/site/CtaBand';
import AssistantLink from '@/components/AssistantLink';
import { RoundelBadge3D } from '@/components/site/RoundelBadge3D';
import SocialShare from '../components/SocialShare';
import { EXPERIENCE_FLOOR, formatDateFR, parisDateTime } from '@/lib/utils';
import { ArticleSchema } from '@/lib/seo/structuredData';
import { BUSINESS_NAME } from '@/lib/seo/business';
import { useScrollTracking } from '@/hooks/useScrollTracking';
import type { BlogArticleData } from '@/data/blogArticle';
import { getRelatedContent, getExerciseLink, getReadingLink } from '@/utils/blogInternalLinks';
import { BLOG_IMAGES } from '@/data/blogImages';

const BlogArticle = () => {
  const { id } = useParams();
  const articleRef = useRef<HTMLDivElement>(null);
  useScrollTracking(`/blog/${id}`);

  // Only this article and three related titles, from the route loader
  // (src/data/blogArticle.ts), not every post's full text.
  const { article, related: relatedPosts } = useLoaderData() as BlogArticleData;

  if (!article) {
    return (
      <section className="section tone-paper">
        <div className="container-narrow text-center">
          <h1 className="h1">Article non trouvé</h1>
          <Link to="/blog" className="btn btn-dark mt-8">Retour au blog</Link>
        </div>
      </section>
    );
  }

  // Generate SEO metadata for this article. Fall back to a sensible default
  // description so we never emit an empty <meta name="description">.
  const fallbackDescription = `${article.title} — article du blog d'Antony Addy, formateur d'anglais professionnel.`;
  // One wide card per article, rendered by scripts/generate-og-cards.mjs
  // (rerun it after adding a post, or the share image 404s).
  const blogCardImage = `https://www.antonyaddy.com/og/blog/${id}.jpg`;
  const articleSEO = {
    // composeTitle() in SEOHead appends " | Antony Addy" when it fits.
    title: article.seoTitle ?? article.title,
    description: (article.description && article.description.trim()) || fallbackDescription,
    canonicalUrl: `https://www.antonyaddy.com/blog/${id}`,
    image: blogCardImage,
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: `${article.title} — blog d'Antony Addy`,
    type: "article" as const,
    datePublished: parisDateTime(article.date),
    dateModified: parisDateTime(article.updated ?? article.date),
    section: article.category,
    keywords: [
      "article anglais",
      "anglais professionnel",
      "anglais des affaires",
      "formation continue",
      "trucs et astuces anglais",
      "anglais pour entreprises",
      "anglais pour adultes",
      "formateur d'anglais",
      "Antony Addy",
      article.category.toLowerCase()
    ]
  };

  return (
    <>
      <SEOHead {...articleSEO} />
      <ArticleSchema
        headline={article.title}
        description={article.description}
        image={blogCardImage}
        datePublished={parisDateTime(article.date)}
        dateModified={parisDateTime(article.updated ?? article.date)}
        author={{ name: article.author, url: 'https://www.antonyaddy.com/qui-je-suis' }}
        publisher={{ name: BUSINESS_NAME, logo: 'https://www.antonyaddy.com/brand/antony-addy-logo.png' }}
      />
      <ReadingProgress />
      
      <div ref={articleRef}>
        <article>
          <header className="tone-paper border-b border-ink/10">
            <div className="container-narrow py-12 sm:py-16">
              <div className="relative">
              {/* The 3D Formations roundel turns in once, top right. */}
              <RoundelBadge3D alt="" className="absolute right-0 top-0 w-16 drop-shadow-xl sm:w-28" />
              <Link to="/blog" className="link-arrow text-sm">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour au blog
              </Link>
              <p className="eyebrow mt-6">{article.category}</p>
              <h1 className="h1 mt-4 sm:pr-36">{article.title}</h1>
              <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm body-muted">
                <time dateTime={article.date}>
                  {formatDateFR(article.date)}
                </time>
                <Link to="/qui-je-suis" className="text-ink hover:underline">{article.author}</Link>
                <span>{article.readTime} de lecture</span>
              </p>
              </div>
              {id && BLOG_IMAGES[id] && (
                <div className="photo mt-10 aspect-[16/9] shadow-[var(--shadow-card)]">
                  <img
                    src={`/blog/${id}-1600.webp`}
                    srcSet={`/blog/${id}-800.webp 800w, /blog/${id}-1600.webp 1600w`}
                    sizes="(max-width: 800px) 100vw, 768px"
                    alt={BLOG_IMAGES[id]}
                    width={1600}
                    height={900}
                    decoding="async"
                    // The hero photo is the article's largest paint: fetch it first.
                    loading="eager"
                    {...{ fetchpriority: 'high' }}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          </header>

          <div className="tone-white">
            <div className="container-narrow py-12 sm:py-16">
              <div
                className="prose prose-lg max-w-none text-[hsl(var(--ink-soft))] prose-headings:font-heading prose-headings:tracking-tight prose-headings:text-ink prose-strong:text-ink prose-a:text-[hsl(var(--red-deep))] prose-blockquote:border-l-signal prose-li:marker:text-signal"
                // Article bodies are HTML written in this repository
                // (src/data/*BlogPosts.ts) and baked in at build time: no
                // visitor input reaches them. DOMPurify used to run here in the
                // browser only, so the prerendered page was never sanitised and
                // it changed none of the articles: ~8 KB gzipped for nothing.
                dangerouslySetInnerHTML={{ __html: article.content }}
              />

              {/* Practice section: internal linking */}
              {(() => {
                const { practiceSection, relatedTopics, showCommercialCTA } = getRelatedContent(id || '', article.category);
                const exerciseLink = getExerciseLink(article.category, id);
                const readingLink = getReadingLink(id);
                return (
                  <aside className="card-flat mt-12 p-6 sm:p-8" aria-labelledby="practice-title">
                    <h2 id="practice-title" className="h3 flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-red" aria-hidden="true" />
                      Pratiquer ce sujet
                    </h2>
                    <p className="mt-2 body-muted">{practiceSection}</p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <a href={exerciseLink.href} target="_blank" rel="noopener" className="btn btn-dark btn-sm">
                        <GraduationCap className="h-4 w-4" aria-hidden="true" /> Accéder aux {exerciseLink.label} ↗
                      </a>
                      <a href={readingLink.href} target="_blank" rel="noopener" className="btn btn-outline btn-sm">
                        <BookOpen className="h-4 w-4" aria-hidden="true" /> {readingLink.label} ↗
                      </a>
                    </div>
                    <div className="assistant-links mt-4">
                      <AssistantLink mode="test_oral" />
                      <AssistantLink>Une question sur ce sujet ? Demandez à l'assistant</AssistantLink>
                    </div>
                    {relatedTopics.length > 0 && (
                      <div className="mt-6 border-t border-ink/10 pt-5">
                        <p className="text-sm font-semibold text-ink">Articles connexes sur ce thème</p>
                        <ul className="mt-2 space-y-1">
                          {relatedTopics.map((topic) => (
                            <li key={topic.id}>
                              <Link to={`/blog/${topic.id}`} className="link-arrow min-h-0 py-1 text-[.9375rem]">
                                {topic.title} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {showCommercialCTA && (
                      <p className="mt-5 text-sm body-muted">
                        Vous utilisez l'anglais au travail ? Je propose des{' '}
                        <Link to="/offres-de-formation" className="text-link text-ink">formations d'anglais professionnel sur mesure</Link>
                        {' '}pour entreprises, cadres et particuliers.
                      </p>
                    )}
                  </aside>
                );
              })()}

              {/* Who wrote it, and why they can be trusted on the subject. */}
              <div className="mt-10 flex items-start gap-4 border-t border-ink/10 pt-8 sm:gap-5">
                <img
                  src="/photos/antony-addy-desk-480.webp"
                  alt="Antony Addy à son bureau"
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 shrink-0 rounded-full object-cover sm:h-20 sm:w-20"
                />
                <div className="min-w-0">
                  <p className="font-heading font-semibold text-ink">Écrit par Antony Addy</p>
                  <p className="mt-1 text-[.9375rem] body-muted">
                    Formateur d’anglais britannique à Fréjus, certifié Formateur Professionnel d’Adultes en 2017, avec plus de {EXPERIENCE_FLOOR} ans d’enseignement auprès d’adultes.
                  </p>
                  <Link to="/qui-je-suis" className="link-arrow text-sm">
                    Mon parcours <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="mt-10 border-t border-ink/10 pt-6">
                <p className="mb-3 text-sm font-semibold text-ink">Partager cet article</p>
                <SocialShare title={article.title} description={article.description} hashtags={['anglais', 'formation', 'BusinessEnglish']} />
              </div>
            </div>
          </div>
        </article>

        {relatedPosts.length > 0 && (
          <section className="section tone-sand" aria-labelledby="related-title">
            <div className="container-site">
              <h2 id="related-title" className="h2 mb-8">À lire ensuite</h2>
              <ul className="grid gap-5 md:grid-cols-3">
                {relatedPosts.map(([key, relatedArticle]) => (
                  <li key={key}>
                    <Link to={`/blog/${key}`} className="card card-link group flex h-full flex-col p-6">
                      <span className="text-xs font-semibold uppercase tracking-[.12em] text-red">{relatedArticle.category}</span>
                      <h3 className="h3 mt-3 line-clamp-3">{relatedArticle.title}</h3>
                      <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-ink">
                        Lire <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Every article ends on English training. */}
        <CtaBand
          page="blog-article"
          title="Passez à l'anglais professionnel."
          lede={<>Je conçois des formations d'anglais sur mesure autour de vos situations réelles : réunions, présentations, emails, entretiens. En présentiel à Fréjus, Saint-Raphaël et alentours, ou à distance partout en France. Vous êtes{' '}
            <Link to="/anglais-entreprise" className="text-link text-white">une entreprise</Link>,{' '}
            <Link to="/anglais-cadres" className="text-link text-white">un cadre</Link> ou{' '}
            <Link to="/anglais-particuliers" className="text-link text-white">un particulier</Link> ?</>}
          contactLabel="Me contacter"
        />
      </div>
    </>
  );
};

export default BlogArticle;
