import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export function getEditablePostImage(post?: SitePost | null) {
  const media = Array.isArray(post?.media) ? post?.media : []
  const mediaUrl = media.find((item) => typeof item?.url === 'string' && item.url)?.url
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const images = Array.isArray(content.images) ? content.images : []
  const contentImage = images.find((url): url is string => typeof url === 'string' && Boolean(url))
  const logo = typeof content.logo === 'string' ? content.logo : ''
  return mediaUrl || contentImage || logo || '/placeholder.svg?height=900&width=1400'
}

export function toPlainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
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
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

export function getEditableCategory(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Featured'
}

export function postHref(task: TaskKey, post: SitePost, route = `/${task}`) {
  return `${route}/${post.slug}`
}

/*
  EditorialFeatureCard — a full-bleed magazine cover.
  Fraunces display headline sits below the image on the panel bg. Kicker above.
*/
export function EditorialFeatureCard({ post, href, label = 'Featured story' }: { post: SitePost; href: string; label?: string }) {
  return (
    <Link href={href} className="group flex min-w-0 flex-col gap-8 lg:flex-row lg:items-start lg:gap-14">
      <div className={`${dc.media.frame} ${dc.media.ratioMag} w-full lg:flex-1`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex w-full flex-col justify-between gap-8 lg:max-w-[520px] lg:flex-1 lg:py-10">
        <div>
          <span className={dc.type.kicker}>{label}</span>
          <h2 className="editable-display mt-6 text-[clamp(2rem,4.5vw,4rem)] font-light leading-[1] tracking-[-0.015em] text-[var(--slot4-page-text)]">
            {post.title}
          </h2>
          <p className={`mt-6 max-w-lg ${dc.type.body} text-[var(--slot4-muted-text)]`}>
            {getEditableExcerpt(post, 210)}
          </p>
        </div>
        <div className="flex items-center gap-6">
          <span className={dc.button.primary}>Read the story <ArrowUpRight className="h-3.5 w-3.5" /></span>
          <span className={`editable-eyebrow text-[var(--slot4-muted-text)]`}>{getEditableCategory(post)}</span>
        </div>
      </div>
    </Link>
  )
}

/*
  RailPostCard — magazine post-preview.
  Portrait image → kicker → serif title. Borderless. Subtle image scale on hover.
*/
export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group block min-w-0">
      <div className={`${dc.media.frame} ${dc.media.ratioMag}`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-5">
        <div className="flex items-center gap-3">
          <span className={dc.type.eyebrow}>{String(index + 1).padStart(2, '0')}</span>
          <span className="h-px w-6 bg-[var(--editable-border)]" />
          <span className={dc.type.eyebrow}>{getEditableCategory(post)}</span>
        </div>
        <h3 className="editable-display mt-4 line-clamp-3 text-[clamp(1.35rem,2vw,1.75rem)] font-light leading-[1.1] tracking-[-0.005em] text-[var(--slot4-page-text)] transition-colors duration-300 group-hover:opacity-70">
          {post.title}
        </h3>
      </div>
    </Link>
  )
}

/*
  CompactIndexCard — index-row card.
  Hairline divider on top, uppercase index number, serif title inline, muted excerpt.
*/
export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link
      href={href}
      className="group grid min-w-0 grid-cols-[auto_1fr_auto] items-start gap-6 border-t border-[var(--editable-border)] py-6 transition-colors duration-300 hover:bg-[var(--slot4-panel-bg)]/40"
    >
      <span className="mt-2 min-w-[36px] text-[13px] font-medium tracking-[0.14em] text-[var(--slot4-muted-text)] [font-family:var(--editable-font-body)]">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="min-w-0">
        <span className={dc.type.eyebrow}>{getEditableCategory(post)}</span>
        <h3 className="editable-display mt-3 line-clamp-2 text-[clamp(1.2rem,1.8vw,1.6rem)] font-light leading-[1.15] tracking-[-0.005em] text-[var(--slot4-page-text)]">
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-2 max-w-2xl text-[14px] leading-[1.55] text-[var(--slot4-muted-text)]">
          {getEditableExcerpt(post, 130)}
        </p>
      </div>
      <ArrowUpRight className="mt-2 hidden h-5 w-5 shrink-0 text-[var(--slot4-muted-text)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--slot4-page-text)] sm:block" />
    </Link>
  )
}

/*
  ArticleListCard — wide row card used on archives.
  Sidebar image + serif title + lead paragraph excerpt.
*/
export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link
      href={href}
      className="group grid min-w-0 gap-8 border-t border-[var(--editable-border)] py-10 sm:grid-cols-[minmax(0,280px)_minmax(0,1fr)] sm:gap-12"
    >
      <div className={`${dc.media.frame} ${dc.media.ratio} sm:aspect-[4/5]`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="min-w-0 sm:py-2">
        <div className="flex items-center gap-3">
          <span className={dc.type.eyebrow}>No. {String(index + 1).padStart(2, '0')}</span>
          <span className="h-px w-8 bg-[var(--editable-border)]" />
          <span className={dc.type.eyebrow}>{getEditableCategory(post)}</span>
        </div>
        <h2 className="editable-display mt-5 line-clamp-3 text-[clamp(1.75rem,3vw,2.75rem)] font-light leading-[1.05] tracking-[-0.01em] text-[var(--slot4-page-text)] transition-colors duration-300 group-hover:opacity-70">
          {post.title}
        </h2>
        <p className="mt-5 line-clamp-3 max-w-2xl text-[16px] leading-[1.65] text-[var(--slot4-muted-text)]">
          {getEditableExcerpt(post, 240)}
        </p>
        <span className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)]">
          Continue reading <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
