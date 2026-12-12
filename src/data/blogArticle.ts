import type { ArticleData } from './legacyBlogPosts';

export type RelatedPost = [id: string, post: Pick<ArticleData, 'title' | 'category'>];

export interface BlogListItem {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
  readTime: string;
}

export interface BlogArticleData {
  article: ArticleData | null;
  related: RelatedPost[];
}

/*
 * Loader for /blog/:id. vite-react-ssg runs route loaders only at build time
 * and writes the result to one small JSON file per article
 * (dist/static-loader-data/...), which the browser fetches on in-app
 * navigation. So an article page carries its own text and three related
 * titles, not the full text of every post (the two data modules are only
 * imported here, at build time).
 */
// Loaded once and cached. getStaticPaths calls listBlogArticleIds() before any
// page renders, so these import() calls never run during a render: modules
// imported while rendering are what vite-react-ssg modulepreloads on the page,
// and the full text of every post would be preloaded again.
let posts: Promise<[typeof import('./grammarBlogPosts'), typeof import('./legacyBlogPosts')]> | undefined;
const loadPosts = () => (posts ??= Promise.all([import('./grammarBlogPosts'), import('./legacyBlogPosts')]));

export async function listBlogArticleIds(): Promise<string[]> {
  const [{ grammarBlogPosts }, { legacyBlogPosts }] = await loadPosts();
  return [...grammarBlogPosts.map((p) => p.id), ...Object.keys(legacyBlogPosts)];
}

export async function loadBlogArticle(id: string | undefined): Promise<BlogArticleData> {
  const [{ grammarBlogPosts }, { legacyBlogPosts }] = await loadPosts();

  const grammarArticles = Object.fromEntries(
    grammarBlogPosts.map((post): [string, ArticleData] => [
      post.id,
      {
        title: post.title,
        content: post.content,
        date: post.date,
        author: post.author,
        category: post.category,
        readTime: post.readTime,
        description: post.description,
        ogImage: post.ogImage,
      },
    ]),
  );
  const articles: Record<string, ArticleData> = { ...legacyBlogPosts, ...grammarArticles };

  // Up to two articles of the same category, then others. Counting from this
  // article's place in the list (and wrapping round) spreads the links over the
  // whole blog; taking the first three sent them all to the same few.
  const entries = Object.entries(articles);
  const at = entries.findIndex(([key]) => key === id);
  const ring = [...entries.slice(at + 1), ...entries.slice(0, Math.max(at, 0))];
  const sameCategory = ring.filter(([, p]) => p.category === articles[id ?? '']?.category).slice(0, 2);
  const related = [...sameCategory, ...ring.filter((e) => !sameCategory.includes(e))]
    .slice(0, 3)
    .map(([key, post]): RelatedPost => [key, { title: post.title, category: post.category }]);

  return { article: (id && articles[id]) || null, related };
}

/*
 * Loader for /blog: the listing fields of every post, newest first, without
 * their full text (written to its own JSON at build time, like the articles).
 */
export async function loadBlogIndex(): Promise<BlogListItem[]> {
  const [{ grammarArticles }, { legacyBlogPosts }] = await loadPosts();
  const legacy = Object.entries(legacyBlogPosts).map(([id, post]) => ({
    id,
    title: post.title,
    excerpt: post.description,
    date: post.date,
    author: post.author,
    category: post.category,
    readTime: post.readTime,
  }));
  return [...legacy, ...grammarArticles].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}
