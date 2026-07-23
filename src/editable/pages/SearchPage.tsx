import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Search } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { toPlainText } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'
import { getTaskTheme } from '@/editable/theme/task-themes'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) => typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : ''
const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const compactRaw = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const getImage = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.find((item) => typeof item?.url === 'string')?.url : ''
  const images = Array.isArray(content.images) ? content.images.find((item) => typeof item === 'string') as string | undefined : ''
  return media || compactRaw(content.featuredImage) || compactRaw(content.image) || compactRaw(content.thumbnail) || images || ''
}
const summaryOf = (post: SitePost) => {
  const content = getContent(post)
  return toPlainText(
    (typeof post.summary === 'string' && post.summary) ||
    compactRaw(content.description) ||
    compactRaw(content.excerpt) ||
    compactRaw(content.body) ||
    '',
  )
}

const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((value) => compactText(value).includes(query))
}

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = SITE_CONFIG.tasks.find((item) => item.key === task)?.route
  const href = `${taskRoute || `/${task || 'article'}`}/${post.slug}`
  const image = getImage(post)
  const summary = summaryOf(post)
  const kicker = task ? getTaskTheme(task).kicker : 'Journal'

  return (
    <Link href={href} className="group grid gap-6 border-t border-[var(--editable-border)] py-8 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)] sm:gap-10">
      <div className={`${dc.media.frame} aspect-[4/5]`}>
        {image ? (
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--slot4-panel-bg)]">
            <span className="editable-display text-[48px] font-light text-[var(--slot4-page-text)]">Aa</span>
          </div>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <span className="editable-eyebrow">No. {String(index + 1).padStart(2, '0')}</span>
          <span className="h-px w-8 bg-[var(--editable-border)]" />
          <span className="editable-eyebrow">{kicker}</span>
        </div>
        <h2 className="editable-display mt-4 line-clamp-3 text-[clamp(1.35rem,2.2vw,2rem)] font-light leading-[1.1] tracking-[-0.005em] transition-opacity duration-300 group-hover:opacity-70">
          {post.title}
        </h2>
        {summary ? <p className="mt-4 line-clamp-3 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{summary}</p> : null}
        <span className="mt-5 inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)]">
          Open entry <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(useMaster ? 1000 : 300, useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined)
  const posts = feed?.posts?.length ? feed.posts : useMaster ? [] : SITE_CONFIG.tasks.filter((item) => item.enabled).flatMap((item) => getMockPostsForTask(item.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled)

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container)] px-5 pt-16 pb-24 sm:px-6 sm:pt-24 lg:px-10">
          <EditableReveal className="mx-auto max-w-3xl text-center">
            <span className="editable-eyebrow">{pagesContent.search.hero.badge}</span>
            <h1 className="editable-display mt-6 text-[clamp(2.5rem,6vw,5.25rem)] font-light leading-[0.98] tracking-[-0.015em]">
              {pagesContent.search.hero.title}
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-[17px] leading-[1.6] text-[var(--slot4-muted-text)]">
              {pagesContent.search.hero.description}
            </p>
          </EditableReveal>

          <EditableReveal index={1} className="mx-auto mt-12 max-w-3xl">
            <form action="/search" className="grid gap-3">
              <input type="hidden" name="master" value="1" />
              <label className="flex items-center gap-3 border-b border-[var(--slot4-page-text)] pb-3">
                <Search className="h-4 w-4 text-[var(--slot4-page-text)]" />
                <input
                  name="q"
                  defaultValue={query}
                  placeholder={pagesContent.search.hero.placeholder}
                  className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-[var(--slot4-muted-text)]"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr_auto]">
                <input
                  name="category"
                  defaultValue={category}
                  placeholder="Category"
                  className="rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-5 py-2.5 text-[13px] font-medium outline-none transition-colors duration-300 hover:border-[var(--slot4-page-text)]"
                />
                <select
                  name="task"
                  defaultValue={task}
                  className="rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-5 py-2.5 text-[13px] font-medium outline-none transition-colors duration-300 hover:border-[var(--slot4-page-text)]"
                >
                  <option value="">All entries</option>
                  {enabledTasks.map((item) => <option key={item.key} value={item.key}>{getTaskTheme(item.key).kicker}</option>)}
                </select>
                <button className={dc.button.accent} type="submit">Search</button>
              </div>
            </form>
          </EditableReveal>

          <div className="mt-20 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--editable-border)] pb-6">
            <div>
              <span className="editable-eyebrow">{results.length} entries</span>
              <h2 className="editable-display mt-3 text-[clamp(1.5rem,2.5vw,2.25rem)] font-light tracking-[-0.005em]">
                {query ? `Results for “${query}”` : pagesContent.search.resultsTitle}
              </h2>
            </div>
          </div>

          {results.length ? (
            <div className="mt-4">
              {results.map((post, index) => (
                <EditableReveal key={post.id || post.slug} index={index % 6}>
                  <SearchResultCard post={post} index={index} />
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className="mt-16 border-y border-[var(--editable-border)] py-16 text-center">
              <h3 className="editable-display text-3xl font-light tracking-[-0.005em]">Nothing found in the archive.</h3>
              <p className="mt-4 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">Try a different keyword or clear the category filter.</p>
            </div>
          )}
        </section>
      </main>
    </EditableSiteShell>
  )
}
