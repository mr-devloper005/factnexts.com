import Link from 'next/link'
import { ArrowUpRight, BriefcaseBusiness, ChevronDown, Download, FileText, Globe, MapPin, Phone, Search, UserRound } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts, buildPostUrl } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  return [...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : [])].filter(Boolean).slice(0, 8)
}

const placeholder = '/placeholder.svg?height=900&width=1200'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const stripHtml = (value: string) => value
  .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&#0?39;|&apos;/gi, "'")
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
const getSummary = (post: SitePost) => stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || asText(getContent(post).body))
const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}
const cleanDomain = (value: string) => value.replace(/^https?:\/\//, '').replace(/\/$/, '')

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

const taskGrid: Record<TaskKey, string> = {
  article: 'grid gap-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20',
  listing: 'grid gap-10 lg:gap-x-14 lg:gap-y-16 md:grid-cols-2',
  classified: 'grid gap-10 md:grid-cols-2 lg:grid-cols-3',
  image: 'columns-1 gap-6 [column-fill:_balance] sm:columns-2 xl:columns-3',
  sbm: 'grid gap-10 md:grid-cols-2 lg:grid-cols-3',
  pdf: 'grid gap-10 lg:gap-x-14 lg:gap-y-16 md:grid-cols-2',
  profile: 'grid gap-10 sm:grid-cols-2 lg:grid-cols-3',
}

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath || taskConfig?.route || `/${task}`} />
}

export function TaskArchiveView({ task, posts, pagination, category, basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; basePath: string }) {
  const voice = taskPageVoices[task]
  const theme = getTaskTheme(task)
  const page = pagination.page || 1
  const categoryLabel = category === 'all' ? 'All categories' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <header className="relative border-b border-[var(--editable-border)]">
          <div className="mx-auto max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-10">
            <EditableReveal className="pt-16 pb-14 sm:pt-24 sm:pb-20">
              <span className="editable-eyebrow">The {theme.kicker.toLowerCase()}</span>
              <h1 className="editable-display mt-6 max-w-4xl text-[clamp(2.5rem,6vw,5.5rem)] font-light leading-[0.98] tracking-[-0.015em] text-[var(--slot4-page-text)]">
                {voice?.headline || theme.note}
              </h1>
              <div className="mt-10 grid gap-10 border-t border-[var(--editable-border)] pt-8 md:grid-cols-[1.4fr_1fr] md:items-start">
                <p className={`max-w-2xl ${dc.type.body} text-[var(--slot4-muted-text)]`}>
                  {voice?.description || theme.note}
                </p>
                <div className="flex flex-col items-end gap-4">
                  <form action={basePath} className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <select
                        name="category"
                        defaultValue={category}
                        className="h-10 appearance-none rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] pl-5 pr-11 text-[13px] font-medium text-[var(--slot4-page-text)] outline-none transition-colors duration-300 hover:border-[var(--slot4-page-text)]"
                        aria-label={voice?.filterLabel || 'Filter category'}
                      >
                        <option value="all">All categories</option>
                        {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-muted-text)]" />
                    </div>
                    <button className={dc.button.accent}>Apply</button>
                  </form>
                  <p className={`text-[12px] uppercase tracking-[0.14em] text-[var(--slot4-muted-text)]`}>
                    {posts.length} {posts.length === 1 ? 'entry' : 'entries'} · {categoryLabel}
                  </p>
                </div>
              </div>
            </EditableReveal>
          </div>
        </header>

        <section className="mx-auto max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-10">
          <div className="py-14 sm:py-20">
            {posts.length ? (
              <div className={taskGrid[task]}>
                {posts.map((post, index) => (
                  <EditableReveal key={post.id || post.slug} index={index % 6}>
                    <ArchivePostCard post={post} task={task} basePath={basePath} index={index} />
                  </EditableReveal>
                ))}
              </div>
            ) : (
              <div className="mx-auto max-w-xl border-y border-[var(--editable-border)] py-24 text-center">
                <Search className="mx-auto h-6 w-6 text-[var(--slot4-muted-text)]" />
                <h2 className="editable-display mt-6 text-3xl font-light tracking-[-0.005em]">Nothing filed here yet</h2>
                <p className="mt-3 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">Try another category — new {theme.kicker.toLowerCase()} entries are added regularly.</p>
              </div>
            )}

            {posts.length ? (
              <nav className="mt-20 flex items-center justify-center gap-4 text-[13px]">
                {pagination.hasPrevPage ? (
                  <Link href={pageHref(basePath, category, page - 1)} className={dc.button.primary}>Previous</Link>
                ) : null}
                <span className="editable-eyebrow">Page {page} of {pagination.totalPages || 1}</span>
                {pagination.hasNextPage ? (
                  <Link href={pageHref(basePath, category, page + 1)} className={dc.button.accent}>Next</Link>
                ) : null}
              </nav>
            ) : null}
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}

function ArchivePostCard({ post, task, basePath, index }: { post: SitePost; task: TaskKey; basePath: string; index: number }) {
  const href = `${basePath}/${post.slug}` || buildPostUrl(task, post.slug)
  if (task === 'listing') return <ListingArchiveCard post={post} href={href} index={index} />
  if (task === 'classified') return <ClassifiedArchiveCard post={post} href={href} index={index} />
  if (task === 'image') return <ImageArchiveCard post={post} href={href} index={index} />
  if (task === 'sbm') return <BookmarkArchiveCard post={post} href={href} index={index} />
  if (task === 'pdf') return <PdfArchiveCard post={post} href={href} index={index} />
  if (task === 'profile') return <ProfileArchiveCard post={post} href={href} />
  return <ArticleArchiveCard post={post} href={href} index={index} />
}

function EyebrowRow({ index, category }: { index: number; category: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="editable-eyebrow">No. {String(index + 1).padStart(2, '0')}</span>
      <span className="h-px w-8 bg-[var(--editable-border)]" />
      <span className="editable-eyebrow">{category}</span>
    </div>
  )
}

function ArticleArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const category = getCategory(post, getTaskTheme('article').kicker)
  return (
    <Link href={href} className="group block min-w-0">
      <div className={`${dc.media.frame} aspect-[4/5]`}>
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
      </div>
      <div className="mt-6">
        <EyebrowRow index={index} category={category} />
        <h2 className="editable-display mt-4 line-clamp-3 text-[clamp(1.35rem,2vw,1.75rem)] font-light leading-[1.1] tracking-[-0.005em] transition-opacity duration-300 group-hover:opacity-70">{post.title}</h2>
        <p className="mt-4 line-clamp-3 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
      </div>
    </Link>
  )
}

function ListingArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  const category = getCategory(post, getTaskTheme('listing').kicker)
  return (
    <Link href={href} className="group block">
      <div className={`${dc.media.frame} aspect-[16/11]`}>
        {image ? (
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[var(--slot4-muted-text)]"><BriefcaseBusiness className="h-8 w-8" /></span>
        )}
      </div>
      <div className="mt-6">
        <EyebrowRow index={index} category={category} />
        <h2 className="editable-display mt-4 line-clamp-2 text-[clamp(1.35rem,2.2vw,2rem)] font-light leading-[1.1] tracking-[-0.005em] transition-opacity duration-300 group-hover:opacity-70">{post.title}</h2>
        <p className="mt-4 line-clamp-2 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[var(--slot4-muted-text)]">
          {location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {location}</span> : null}
          {phone ? <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {phone}</span> : null}
          {website ? <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" /> {cleanDomain(website)}</span> : null}
        </div>
      </div>
    </Link>
  )
}

function ClassifiedArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  const category = getCategory(post, getTaskTheme('classified').kicker)
  return (
    <Link href={href} className="group flex min-w-0 flex-col border-t border-[var(--editable-border)] pt-8">
      <EyebrowRow index={index} category={category} />
      <h2 className="editable-display mt-4 text-[clamp(1.35rem,2vw,1.75rem)] font-light leading-[1.1] tracking-[-0.005em] transition-opacity duration-300 group-hover:opacity-70">{post.title}</h2>
      <div className="mt-4 flex items-baseline gap-3">
        <span className="editable-display text-[28px] font-light text-[var(--slot4-page-text)]">{price || 'Open offer'}</span>
        {condition ? <span className={dc.badge.pill}>{condition}</span> : null}
      </div>
      <p className="mt-4 line-clamp-3 flex-1 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
      <div className="mt-6 flex items-center justify-between border-t border-[var(--editable-border)] pt-5 text-[13px] text-[var(--slot4-muted-text)]">
        <span className="inline-flex items-center gap-1.5">{location ? <><MapPin className="h-3.5 w-3.5" /> {location}</> : 'Details inside'}</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </div>
    </Link>
  )
}

function ImageArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  return (
    <Link href={href} className="group mb-6 block break-inside-avoid">
      <div className={`${dc.media.frame} ${index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}>
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <h2 className="editable-display line-clamp-1 text-[16px] font-light tracking-[-0.005em] text-[var(--slot4-page-text)]">{post.title}</h2>
        <ArrowUpRight className="h-4 w-4 text-[var(--slot4-muted-text)] transition-transform duration-300 group-hover:translate-x-1" />
      </div>
    </Link>
  )
}

function BookmarkArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  const category = getCategory(post, getTaskTheme('sbm').kicker)
  return (
    <Link href={href} className="group flex flex-col border-t border-[var(--editable-border)] pt-8">
      <EyebrowRow index={index} category={category} />
      <h2 className="editable-display mt-4 line-clamp-2 text-[clamp(1.25rem,1.8vw,1.6rem)] font-light leading-[1.15] tracking-[-0.005em] transition-opacity duration-300 group-hover:opacity-70">{post.title}</h2>
      <p className="mt-4 line-clamp-3 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
      {website ? (
        <p className="mt-5 inline-flex items-center gap-2 truncate text-[13px] font-medium text-[var(--slot4-page-text)]">
          <Globe className="h-3.5 w-3.5" /> {cleanDomain(website)}
        </p>
      ) : null}
    </Link>
  )
}

function PdfArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = getCategory(post, getTaskTheme('pdf').kicker)
  const size = getField(post, ['fileSize', 'size'])
  const pages = getField(post, ['pages', 'pageCount'])
  return (
    <Link href={href} className="group flex min-w-0 flex-col">
      <div className={`${dc.media.frame} aspect-[4/5] flex items-center justify-center bg-[var(--slot4-panel-bg)]`}>
        <div className="flex flex-col items-center gap-4 text-[var(--slot4-page-text)]">
          <span className="editable-display text-[clamp(4rem,7vw,7rem)] font-light leading-none tracking-[-0.02em]">Aa</span>
          <span className={dc.badge.pill}><FileText className="h-3.5 w-3.5" /> Filed reference</span>
        </div>
      </div>
      <div className="mt-6">
        <EyebrowRow index={index} category={category} />
        <h2 className="editable-display mt-4 line-clamp-2 text-[clamp(1.35rem,2vw,1.75rem)] font-light leading-[1.1] tracking-[-0.005em] transition-opacity duration-300 group-hover:opacity-70">{post.title}</h2>
        <p className="mt-4 line-clamp-2 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
        <div className="mt-6 flex items-center gap-4 border-t border-[var(--editable-border)] pt-4 text-[13px] text-[var(--slot4-muted-text)]">
          {pages ? <span className="editable-eyebrow">{pages} pages</span> : null}
          {size ? <span className="editable-eyebrow">{size}</span> : null}
          <span className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--slot4-page-text)]">
            Read <Download className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function ProfileArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const avatar = getImages(post)[0]
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  return (
    <Link href={href} className="group flex flex-col items-center text-center">
      <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)]">
        {avatar ? (
          <img src={avatar} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <UserRound className="h-10 w-10 text-[var(--slot4-muted-text)]" />
        )}
      </div>
      <h2 className="editable-display mt-6 text-[clamp(1.15rem,1.5vw,1.4rem)] font-light tracking-[-0.005em]">{post.title}</h2>
      {role ? <p className="mt-2 editable-eyebrow">{role}</p> : null}
      <p className="mt-4 line-clamp-3 max-w-xs text-[14px] leading-[1.6] text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
    </Link>
  )
}
