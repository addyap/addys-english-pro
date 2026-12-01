
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import BlogSearch from '../components/BlogSearch';
import { PageHero } from '@/components/site/PageHero';
import CtaBand from '@/components/site/CtaBand';
import { useScrollTracking, useTimeTracking } from '@/hooks/useScrollTracking';
import { grammarArticles } from '@/data/grammarBlogPosts';
import { legacyBlogPosts } from '@/data/legacyBlogPosts';
import { runDevAudit } from '@/utils/blogInternalLinks';

const Blog = () => {
  useScrollTracking('blog');
  useTimeTracking('blog');
  
  // Derived from legacyBlogPosts, not retyped. These three were hardcoded here
  // with titles that did not match the articles themselves — the index offered
  // "Pourquoi l'anglais professionnel est une compétence essentielle en 2025"
  // and the page it opened was headed "L'anglais pro : compétence clé en 2025".
  // All three diverged. One source now feeds both.
  const baseArticles = useMemo(
    () =>
      Object.entries(legacyBlogPosts).map(([id, post]) => ({
        id,
        title: post.title,
        excerpt: post.description,
        date: post.date,
        author: post.author,
        category: post.category,
        readTime: post.readTime,
      })),
    [],
  );

  // Combine base articles with grammar articles - memoized
  const articles = useMemo(() => 
    [...baseArticles, ...grammarArticles].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ), [baseArticles]);

  // Derived from the newest post rather than hardcoded. The literal that used to
  // sit in dateModified said 2026-01-17 while the most recent article was dated
  // 2026-07-13 — six months of publishing that the index told Google to ignore.
  const lastPublished = useMemo(
    () => (articles[0]?.date ? `${articles[0].date}T10:00:00+01:00` : undefined),
    [articles],
  );

  // Run internal links audit in dev mode only (once)
  useEffect(() => {
    const allPosts = articles.map(a => ({ id: a.id, category: a.category }));
    runDevAudit(allPosts);
  }, [articles]);

  const [filteredArticles, setFilteredArticles] = useState<typeof articles>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize filtered articles on mount to avoid hydration mismatch
  useEffect(() => {
    if (!isInitialized) {
      setFilteredArticles(articles);
      setIsInitialized(true);
    }
  }, [articles, isInitialized]);

  // Stable callback for filter changes
  const handleFilterChange = useCallback((filtered: typeof articles) => {
    setFilteredArticles(filtered);
  }, []);

  // Use articles as initial display before filters are applied
  const displayArticles = isInitialized ? filteredArticles : articles;

  return (
    <>
      <SEOHead
        title="Blog : conseils d'anglais professionnel"
        description="Conseils d'expert pour l'anglais au travail : emails, présentations, entretiens, téléphone et erreurs courantes. Articles par un formateur FPA certifié."
        canonicalUrl="https://www.antonyaddy.com/blog"
        datePublished="2024-12-19T10:00:00+01:00"
        dateModified={lastPublished}
        image="/og/og-blog.png"
        imageHeight={640}
        imageAlt="Blog anglais professionnel par Antony Addy"
        enableOrgJsonLd
        enableWebSiteJsonLd
        keywords={[
          "blog anglais",
          "conseils anglais",
          "anglais au travail",
          "vocabulaire professionnel"
        ]}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "Blog Anglais Professionnel - Antony Addy",
            description: "Conseils d'expert, astuces pratiques et ressources pour progresser en anglais professionnel. Articles rédigés par un formateur britannique natif certifié FPA.",
            url: "https://www.antonyaddy.com/blog",
            author: {
              "@type": "Person",
              name: "Antony Addy",
              url: "https://www.antonyaddy.com",
              jobTitle: "Formateur Professionnel d'Adultes certifié"
            },
            inLanguage: "fr",
            publisher: {
              "@type": "Person",
              name: "Antony Addy"
            }
          }
        ]}
      />
      
      <PageHero
        eyebrow="Notes de terrain · Anglais professionnel"
        title="Blog anglais professionnel"
        lede={<>Conseils, astuces pratiques et ressources pour progresser en anglais. Articles rédigés par un formateur britannique certifié FPA, avec plus de {EXPERIENCE_FLOOR} ans d'expérience.</>}
      />

      <section className="section-sm tone-paper">
        <div className="container-site">
          <BlogSearch articles={articles} onFilterChange={handleFilterChange} />

          {displayArticles.length > 0 && (
            <Link
              to={`/blog/${displayArticles[0].id}`}
              className="card card-link group mb-10 grid overflow-hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"
            >
              <div className="tone-ink relative flex flex-col justify-between gap-10 p-6 sm:p-8">
                <span className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-signal" aria-hidden="true" />
                <p className="eyebrow">À la une</p>
                <img src="/brand/antony-addy-formations-roundel-240.webp" alt="" width={240} height={274} loading="lazy" className="w-20 opacity-90" />
              </div>
              <article className="flex flex-col p-6 sm:p-8">
                <span className="text-xs font-semibold uppercase tracking-[.12em] text-red">{displayArticles[0].category}</span>
                <h2 className="h2 mt-3">{displayArticles[0].title}</h2>
                <p className="lede mt-4 flex-1">{displayArticles[0].excerpt}</p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm body-muted">
                  <span>
                    {new Date(displayArticles[0].date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
                    {' · '}{displayArticles[0].author}{' · '}{displayArticles[0].readTime} de lecture
                  </span>
                  <span className="btn btn-dark btn-sm">Lire l'article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                </div>
              </article>
            </Link>
          )}

          {displayArticles.length > 1 && (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayArticles.slice(1).map((article) => (
                <li key={article.id}>
                  <Link to={`/blog/${article.id}`} className="card card-link group flex h-full flex-col p-6">
                    <span className="text-xs font-semibold uppercase tracking-[.12em] text-red">{article.category}</span>
                    <h3 className="h3 mt-3 line-clamp-3">{article.title}</h3>
                    <div className="mt-2 flex-1"><p className="text-[.9375rem] leading-relaxed body-muted line-clamp-3">{article.excerpt}</p></div>
                    <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4 text-sm">
                      <span className="body-muted">
                        {new Date(article.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-ink">
                        Lire <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {displayArticles.length === 0 && isInitialized && (
            <div className="card card-pad text-center">
              <p className="h3">Aucun article ne correspond à vos critères de recherche</p>
              <p className="mt-2 body-muted">Essayez de modifier votre recherche ou vos filtres.</p>
            </div>
          )}
        </div>
      </section>

      {/* There is no newsletter: the CTA leads to a training conversation. */}
      <CtaBand
        page="blog"
        title="Envie d'aller plus loin qu'un article ?"
        lede="Je construis des formations en anglais professionnel autour de vos situations réelles : réunions, appels, emails, présentations. Premier échange gratuit, réponse sous 24 h ouvrées."
        contactLabel="Parler de ma formation en anglais"
      />
    </>
  );
};

export default Blog;
