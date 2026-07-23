import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import type { SitePost, SiteFeedPagination } from '@/lib/site-connector'
import { CATEGORY_OPTIONS } from '@/lib/categories'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { pagesContent } from '@/editable/content/pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { ArticleListCard, postHref } from '@/editable/cards/PostCards'
import { getTaskTheme } from '@/editable/theme/task-themes'

export function EditableArticleArchive({ posts, pagination, category = 'all', basePath = '/article' }: { posts: SitePost[]; pagination: SiteFeedPagination; category?: string; basePath?: string }) {
  const voice = taskPageVoices.article
  const theme = getTaskTheme('article')
  const page = pagination.page || 1
  const pageHref = (nextPage: number) => `${basePath}?${new URLSearchParams({ ...(category && category !== 'all' ? { category } : {}), page: String(nextPage) }).toString()}`
  return (
    <main className={dc.shell.page}>
      <section className="mx-auto max-w-[var(--editable-container)] px-5 pt-16 pb-14 sm:px-6 sm:pt-24 lg:px-10">
        <span className="editable-eyebrow">{theme.kicker}</span>
        <h1 className="editable-display mt-6 max-w-4xl text-[clamp(2.5rem,6vw,5.5rem)] font-light leading-[0.98] tracking-[-0.015em]">{voice.headline}</h1>
        <p className={`mt-8 max-w-2xl ${dc.type.body} text-[var(--slot4-muted-text)]`}>{voice.description}</p>
        <form action={basePath} className="mt-10 flex max-w-xl flex-wrap items-center gap-3">
          <select name="category" defaultValue={category || 'all'} className="rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-5 py-2.5 text-[13px] font-medium outline-none transition-colors duration-300 hover:border-[var(--slot4-page-text)]">
            <option value="all">All categories</option>
            {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
          <button className={dc.button.accent}>Filter</button>
        </form>
      </section>

      <section className="mx-auto max-w-[var(--editable-container)] px-5 pb-24 sm:px-6 lg:px-10">
        {posts.length ? (
          <div>
            {posts.map((post, index) => <ArticleListCard key={post.id} post={post} href={postHref('article', post, basePath)} index={index + (page - 1) * pagination.limit} />)}
          </div>
        ) : (
          <div className="border-y border-[var(--editable-border)] py-24 text-center">
            <h2 className="editable-display text-[clamp(1.75rem,3vw,2.5rem)] font-light tracking-[-0.005em]">Nothing filed in this section yet</h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">Try another category or return to the front page.</p>
          </div>
        )}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          {pagination.hasPrevPage ? <Link href={pageHref(page - 1)} className={dc.button.primary}>Previous</Link> : null}
          <span className="editable-eyebrow">Page {page} of {pagination.totalPages || 1}</span>
          {pagination.hasNextPage ? <Link href={pageHref(page + 1)} className={dc.button.accent}>Next</Link> : null}
        </div>
      </section>
    </main>
  )
}

export function EditableArticleDetailShell({ slug, post }: { slug: string; post: SitePost | null }) {
  const voice = taskPageVoices.article
  const theme = getTaskTheme('article')
  return (
    <main className={dc.shell.page}>
      <section className="mx-auto max-w-4xl px-5 pt-16 pb-24 sm:px-6 sm:pt-24 lg:px-8">
        <Link href="/article" className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--slot4-muted-text)] transition-colors duration-300 hover:text-[var(--slot4-page-text)]">
          <ArrowLeft className="h-3.5 w-3.5" /> {theme.kicker}
        </Link>
        <span className="editable-eyebrow mt-10 block">{voice.eyebrow}</span>
        <h1 className="editable-display mt-6 text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-[1] tracking-[-0.015em]">
          {post?.title || pagesContent.detailPages.article.fallbackTitle}
        </h1>
        <p className="mt-10 max-w-3xl editable-serif-italic text-[clamp(1.2rem,2vw,1.5rem)] leading-[1.4]">
          {post?.summary || `Article detail content for ${slug} will render through the editable detail page.`}
        </p>
        <Link href="/contact" className={`${dc.button.primary} mt-10`}>
          Contact the desk <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </main>
  )
}
