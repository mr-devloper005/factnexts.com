import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { getEditablePostImage, postHref, toPlainText } from '@/editable/cards/PostCards'
import { getTaskTheme } from '@/editable/theme/task-themes'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { EditableReveal } from '@/editable/shell/EditableReveal'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

function excerpt(post?: SitePost | null, limit = 160) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}…` : clean
}

function categoryOf(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Feature'
}

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

const container = 'mx-auto w-full max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-10'

/* --------------------------- Hero — featured story --------------------------- */
export function EditableHomeHero({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((section) => section.posts)])
  const feature = pool[0]
  const primaryKicker = getTaskTheme(primaryTask).kicker
  const heroCopy = pagesContent.home.hero
  const introTitle = heroCopy.title?.join(' ') || `The ${SITE_CONFIG.name} field guide`

  return (
    <section className="relative bg-[var(--slot4-page-bg)] pt-6 pb-16 sm:pt-10 sm:pb-24">
      <div className={container}>
        <EditableReveal className="mx-auto max-w-4xl text-center">
          <span className="editable-eyebrow">Issue · {new Date().getFullYear()}</span>
          <h1 className="editable-display mt-6 text-[clamp(2.75rem,7vw,6rem)] font-light leading-[0.98] tracking-[-0.015em] text-[var(--slot4-page-text)]">
            {introTitle}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-[1.6] text-[var(--slot4-muted-text)]">
            {heroCopy.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href={primaryRoute} className={dc.button.accent}>
              Enter the {primaryKicker.toLowerCase()} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/search" className={dc.button.primary}>
              Search the archive
            </Link>
          </div>
        </EditableReveal>

        {feature ? (
          <EditableReveal index={1} className="mt-16 sm:mt-24">
            <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
              <Link href={postHref(primaryTask, feature, primaryRoute)} className="group block">
                <div className={`${dc.media.frame} aspect-[16/11] lg:aspect-[5/4]`}>
                  <img
                    src={getEditablePostImage(feature)}
                    alt={feature.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    loading="eager"
                  />
                </div>
              </Link>
              <div className="flex flex-col justify-between gap-8 lg:py-8">
                <div>
                  <div className="flex items-center gap-3">
                    <span className={dc.type.kicker}>{primaryKicker}</span>
                    <span className="h-px w-10 bg-[var(--editable-border)]" />
                    <span className={dc.type.eyebrow}>{categoryOf(feature)}</span>
                  </div>
                  <h2 className="editable-display mt-6 text-[clamp(2rem,4vw,3.5rem)] font-light leading-[1] tracking-[-0.01em] text-[var(--slot4-page-text)]">
                    <Link href={postHref(primaryTask, feature, primaryRoute)} className="transition-opacity duration-300 hover:opacity-70">
                      {feature.title}
                    </Link>
                  </h2>
                  <p className={`mt-6 max-w-lg ${dc.type.body} text-[var(--slot4-muted-text)]`}>{excerpt(feature, 230)}</p>
                </div>
                <Link href={postHref(primaryTask, feature, primaryRoute)} className={`${dc.button.primary} w-fit`}>
                  Read the feature <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </EditableReveal>
        ) : null}
      </div>
    </section>
  )
}

/* --------------------------- Magazine cluster --------------------------- */
export function EditableStoryRail({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts.slice(1), ...timeSections.flatMap((section) => section.posts)])
  const cluster = pool.slice(0, 6)
  if (!cluster.length) return null
  const enabled = SITE_CONFIG.tasks.filter((t) => t.enabled)

  return (
    <section className="border-t border-[var(--editable-border)] bg-[var(--slot4-page-bg)] py-16 sm:py-24">
      <div className={container}>
        <EditableReveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="editable-eyebrow">Latest work</span>
            <h2 className="editable-display mt-5 text-[clamp(2rem,3.5vw,3.25rem)] font-light leading-[1.05] tracking-[-0.01em]">
              The rooms, streets and studios we&rsquo;re thinking about now.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {enabled.slice(0, 4).map((task) => (
              <Link key={task.key} href={task.route} className={dc.badge.pill}>
                {getTaskTheme(task.key).kicker}
              </Link>
            ))}
          </div>
        </EditableReveal>

        <div className="mt-14 grid gap-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20">
          {cluster.map((post, i) => (
            <EditableReveal key={post.id || post.slug} index={i} className="min-w-0">
              <Link href={postHref(primaryTask, post, primaryRoute)} className="group block">
                <div className={`${dc.media.frame} ${i === 0 ? 'aspect-[4/5]' : 'aspect-[4/5]'}`}>
                  <img
                    src={getEditablePostImage(post)}
                    alt={post.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                </div>
                <div className="mt-5">
                  <div className="flex items-center gap-3">
                    <span className={dc.type.eyebrow}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="h-px w-6 bg-[var(--editable-border)]" />
                    <span className={dc.type.eyebrow}>{categoryOf(post)}</span>
                  </div>
                  <h3 className="editable-display mt-4 line-clamp-3 text-[clamp(1.35rem,2vw,1.75rem)] font-light leading-[1.1] tracking-[-0.005em] text-[var(--slot4-page-text)] transition-opacity duration-300 group-hover:opacity-70">
                    {post.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-[15px] leading-[1.55] text-[var(--slot4-muted-text)]">
                    {excerpt(post, 130)}
                  </p>
                </div>
              </Link>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* --------------------------- Second feature — mirrored --------------------------- */
export function EditableMagazineSplit({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((section) => section.posts)])
  const feature = pool[7] || pool[1] || pool[0]
  if (!feature) return null
  const support = pool.filter((p) => p.slug !== feature.slug).slice(0, 4)
  const secondaryTask = SITE_CONFIG.tasks.find((task) => task.enabled && task.key !== primaryTask)?.key || primaryTask
  const secondaryTheme = getTaskTheme(secondaryTask)

  return (
    <section className="bg-[var(--slot4-page-text)] py-20 text-[var(--slot4-page-bg)] sm:py-24">
      <div className={container}>
        <EditableReveal className="grid gap-14 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-20">
          <div>
            <span className="editable-eyebrow text-white/60">{secondaryTheme.kicker}</span>
            <h2 className="editable-display mt-5 text-[clamp(2.25rem,4.5vw,4rem)] font-light leading-[1] tracking-[-0.01em] text-white">
              {secondaryTheme.note}
            </h2>
            <p className="mt-6 max-w-md text-[16px] leading-[1.6] text-white/70">
              Move slowly. Read carefully. Every entry has been considered, filed and cross-linked so you can follow a thread from the first paragraph through to the shelf of {getTaskTheme('pdf').kicker.toLowerCase()}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${secondaryTask}`} className={dc.button.onDark}>
                Browse the {secondaryTheme.kicker.toLowerCase()} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          <Link href={postHref(primaryTask, feature, primaryRoute)} className="group block">
            <div className={`${dc.media.frame} bg-white/5 aspect-[5/4]`}>
              <img
                src={getEditablePostImage(feature)}
                alt={feature.title}
                className="absolute inset-0 h-full w-full object-cover opacity-95 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                loading="lazy"
              />
            </div>
            <div className="mt-6">
              <span className="editable-eyebrow text-white/60">{categoryOf(feature)}</span>
              <h3 className="editable-display mt-4 text-[clamp(1.5rem,2.5vw,2.25rem)] font-light leading-[1.1] tracking-[-0.005em] text-white">
                {feature.title}
              </h3>
            </div>
          </Link>
        </EditableReveal>

        {support.length ? (
          <div className="mt-16 grid gap-10 border-t border-white/10 pt-10 md:grid-cols-2 lg:grid-cols-4">
            {support.map((post, i) => (
              <EditableReveal key={post.id || post.slug} index={i}>
                <Link href={postHref(primaryTask, post, primaryRoute)} className="group block">
                  <span className="editable-eyebrow text-white/60">{String(i + 1).padStart(2, '0')} · {categoryOf(post)}</span>
                  <h4 className="editable-display mt-4 line-clamp-3 text-[18px] font-light leading-[1.2] tracking-[-0.005em] text-white transition-opacity duration-300 group-hover:opacity-70">
                    {post.title}
                  </h4>
                </Link>
              </EditableReveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}

/* --------------------------- Time-based archive rails --------------------------- */
export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const sections =
    timeSections.length > 0
      ? timeSections
      : ([
          { key: 'spotlight', posts: posts.slice(0, 8), href: primaryRoute },
          { key: 'browse', posts: posts.slice(8, 16), href: primaryRoute },
          { key: 'index', posts: posts.slice(16, 24), href: primaryRoute },
        ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])

  const visible = sections.filter((section) => section.posts.length)
  if (!visible.length) return null

  const sectionCopy: Record<string, { kicker: string; title: string; note: string }> = {
    spotlight: {
      kicker: 'Filed this week',
      title: 'Freshly drafted',
      note: 'The entries our contributors are still ink-fresh about — filed within the last seven days.',
    },
    browse: {
      kicker: 'In circulation',
      title: 'Trending this month',
      note: 'Pieces earning the longest read times and the most re-visits across the site.',
    },
    index: {
      kicker: 'From the archive',
      title: 'Slow reads worth returning to',
      note: 'Timeless entries — the kind we still open a year later.',
    },
  }

  return (
    <>
      {visible.map((section, sectionIndex) => {
        const copy = sectionCopy[section.key] || {
          kicker: 'Discover',
          title: 'More to explore',
          note: '',
        }
        return (
          <section
            key={section.key}
            className={`border-t border-[var(--editable-border)] py-16 sm:py-24 ${sectionIndex % 2 === 0 ? 'bg-[var(--slot4-page-bg)]' : 'bg-[var(--slot4-panel-bg)]'}`}
          >
            <div className={container}>
              <EditableReveal className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
                <div className="max-w-2xl">
                  <span className="editable-eyebrow">{copy.kicker}</span>
                  <h2 className="editable-display mt-5 text-[clamp(2rem,3.5vw,3rem)] font-light leading-[1.05] tracking-[-0.01em]">
                    {copy.title}
                  </h2>
                  {copy.note ? (
                    <p className="mt-4 max-w-lg text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{copy.note}</p>
                  ) : null}
                </div>
                <Link href={section.href || primaryRoute} className={dc.button.primary}>
                  See all <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </EditableReveal>

              <div className="mt-14 grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-16">
                {section.posts.slice(0, 8).map((post, i) => (
                  <EditableReveal key={post.id || post.slug} index={i}>
                    <Link href={postHref(primaryTask, post, primaryRoute)} className="group block">
                      <div className={`${dc.media.frame} aspect-[3/4]`}>
                        <img
                          src={getEditablePostImage(post)}
                          alt={post.title}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                      </div>
                      <div className="mt-4">
                        <span className={dc.type.eyebrow}>{categoryOf(post)}</span>
                        <h3 className="editable-display mt-3 line-clamp-3 text-[clamp(1.15rem,1.7vw,1.4rem)] font-light leading-[1.15] tracking-[-0.005em] text-[var(--slot4-page-text)]">
                          {post.title}
                        </h3>
                      </div>
                    </Link>
                  </EditableReveal>
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/* --------------------------- CTA band --------------------------- */
export function EditableHomeCta() {
  return (
    <section className="border-t border-[var(--editable-border)] bg-[var(--slot4-page-bg)] py-20 sm:py-28">
      <div className={container}>
        <EditableReveal className="mx-auto max-w-3xl text-center">
          <span className="editable-eyebrow">Have something worth filing?</span>
          <h2 className="editable-display mt-6 text-[clamp(2.25rem,5vw,4.25rem)] font-light leading-[1.02] tracking-[-0.015em] text-[var(--slot4-page-text)]">
            Contribute a place, share a page, or add to the shelf.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-[1.6] text-[var(--slot4-muted-text)]">
            {SITE_CONFIG.name} is built by its contributors. Send a listing to the {getTaskTheme('listing').kicker.toLowerCase()}, or file a document into the {getTaskTheme('pdf').kicker.toLowerCase()} — we&rsquo;ll read every submission.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/create" className={dc.button.accent}>
              Submit an entry <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/contact" className={dc.button.primary}>
              Talk to the editors
            </Link>
          </div>
        </EditableReveal>
      </div>
    </section>
  )
}
