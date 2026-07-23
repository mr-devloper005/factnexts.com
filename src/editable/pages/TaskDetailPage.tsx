import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Bookmark, Camera, CheckCircle2, Download, ExternalLink, FileText, Globe2, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { Ads } from '@/lib/ads'
import { getSlotSizes } from '@/lib/ads/ad-slots'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export const revalidate = 3

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 7)).filter((item) => item.slug !== post.slug).slice(0, 4)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

/* -------------------------------- helpers -------------------------------- */
const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const raw = content[key]
    if (typeof raw === 'string' && raw.trim()) return raw.trim()
    if (typeof raw === 'number' && Number.isFinite(raw)) return String(raw)
  }
  return ''
}

// Turn a byte count into a compact human label.
function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  const kb = bytes / 1024
  if (kb < 1) return `${bytes} B`
  const mb = kb / 1024
  if (mb < 1) return `${Math.max(1, Math.round(kb))} KB`
  return `${mb.toFixed(mb >= 10 ? 0 : 1)} MB`
}

// Fetch a PDF and derive its true byte size + page count.
// Runs on the server, cached for an hour so we hit the origin at most once.
async function fetchPdfMeta(url: string): Promise<{ size: string; pages: string }> {
  const empty = { size: '', pages: '' }
  if (!/^https?:\/\//i.test(url)) return empty
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } })
    if (!res.ok) return empty
    const buffer = await res.arrayBuffer()
    const bytes = buffer.byteLength
    const size = formatBytes(bytes)
    let pages = ''
    try {
      const text = new TextDecoder('latin1').decode(new Uint8Array(buffer))
      const matches = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)
      if (matches?.length) pages = String(matches.length)
    } catch {
      /* decode failed — fall through */
    }
    return { size, pages }
  } catch {
    return empty
  }
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const singleImages = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar'].map((key) => asText(content[key])).filter((url) => url && isUrl(url))
  return [...media, ...images, ...singleImages].filter(Boolean).slice(0, 12)
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || post.summary || 'Details will appear here once available.'
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const safeUrl = (value: string) => /^https?:\/\//i.test(value) ? value : '#'

const linkifyMarkdown = (value: string) => value
  .replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_match, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) => linkifyMarkdown(value)
  .replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_match, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) => html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
  let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  if (!/\starget=/i.test(next)) next += ' target="_blank"'
  if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
  return `<a ${next}>`
})

const sanitizeHtml = (html: string) => hardenLinks(html
  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'))

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const summaryText = (post: SitePost) => post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const leadText = (post: SitePost) => {
  const summary = summaryText(post)
  if (!summary) return ''
  const lead = stripHtml(summary)
  return lead && lead !== stripHtml(getBody(post)) ? lead : ''
}
const categoryOf = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const tagsOf = (post: SitePost) => (Array.isArray(post.tags) ? post.tags.filter((t): t is string => typeof t === 'string' && !!t) : []).slice(0, 8)

const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

// Deterministic slot-size pick per post so SSR hydration matches.
function pickSize(slot: string, seed: string) {
  const sizes = getSlotSizes(slot)
  if (!sizes.length) return ''
  let h = 0
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return sizes[h % sizes.length]
}

/* -------------------------------- root switch -------------------------------- */
export function TaskDetailView({ task, post, related, comments = [] }: { task: TaskKey; post: SitePost; related: SitePost[]; comments?: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

/* -------------------------------- shared UI -------------------------------- */
function Kicker({ task, right }: { task: TaskKey; right?: string }) {
  const theme = getTaskTheme(task)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="editable-eyebrow text-[var(--slot4-page-text)]">{theme.kicker}</span>
      {right ? (
        <>
          <span className="h-px w-8 bg-[var(--editable-border)]" />
          <span className="editable-eyebrow">{right}</span>
        </>
      ) : null}
    </div>
  )
}

function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  const theme = getTaskTheme(task)
  return (
    <Link href={taskConfig?.route || '/'} className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--slot4-muted-text)] transition-colors duration-300 hover:text-[var(--slot4-page-text)]">
      <ArrowLeft className="h-3.5 w-3.5" /> Back to {theme.kicker}
    </Link>
  )
}

/* -------------------------------- Article -------------------------------- */
function ArticleDetail({ post, related, comments }: { post: SitePost; related: SitePost[]; comments: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  const images = getImages(post)
  return (
    <>
      <article className="mx-auto max-w-4xl px-5 py-16 sm:px-6 sm:py-24 lg:px-8">
        <BackLink task="article" />
        <EditableReveal className="mt-12">
          <Kicker task="article" right={categoryOf(post, getTaskTheme('article').kicker)} />
          <h1 className="editable-display mt-6 text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-[1] tracking-[-0.015em] text-[var(--slot4-page-text)]">{post.title}</h1>
          {leadText(post) ? (
            <p className="mt-10 max-w-3xl editable-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.35] text-[var(--slot4-page-text)]">
              {leadText(post)}
            </p>
          ) : null}
        </EditableReveal>

        {images[0] ? (
          <EditableReveal index={1} className="mt-12">
            <div className={`${dc.media.frame} aspect-[16/9]`}>
              <img src={images[0]} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </EditableReveal>
        ) : null}

        <BodyContent post={post} />

        {tagsOf(post).length ? (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-[var(--editable-border)] pt-8">
            {tagsOf(post).map((tag) => <span key={tag} className={dc.badge.tag}>{tag}</span>)}
          </div>
        ) : null}

        <EditableArticleComments slug={post.slug} comments={comments} />
      </article>
      <RelatedStrip task="article" related={related} />
    </>
  )
}

/* -------------------------------- Listing -------------------------------- */
function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const hero = images[0]
  const gallery = images.slice(1, 7)
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const hours = getField(post, ['hours', 'openingHours', 'schedule'])
  const category = categoryOf(post, getTaskTheme('listing').kicker)
  const mapSrc = mapSrcFor(post)
  const sidebarSize = pickSize('sidebar', post.slug || post.id || post.title)
  const trust = [
    'Independently verified entry',
    'Reviewed by the editorial desk',
    'Updated within the last cycle',
  ]

  return (
    <section className="mx-auto max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-10">
      <div className="pt-10 sm:pt-14">
        <BackLink task="listing" />
      </div>

      <EditableReveal className="mt-8 grid gap-8 border-b border-[var(--editable-border)] pb-12 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:pb-16">
        <div>
          <Kicker task="listing" right={category} />
          <h1 className="editable-display mt-6 text-[clamp(2.75rem,7vw,5.75rem)] font-light leading-[0.98] tracking-[-0.015em] text-[var(--slot4-page-text)]">
            {post.title}
          </h1>
          {leadText(post) ? (
            <p className={`mt-8 max-w-xl ${dc.type.body} text-[var(--slot4-muted-text)]`}>{leadText(post)}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-6 lg:justify-end">
          <QuickFact label="Location" value={address || 'By appointment'} />
          {phone ? <QuickFact label="Direct line" value={phone} /> : null}
          {hours ? <QuickFact label="Hours" value={hours} /> : null}
          <QuickFact label="Status" value="Verified entry" />
        </div>
      </EditableReveal>

      {hero ? (
        <EditableReveal index={1} className="mt-12">
          <div className={`${dc.media.frame} aspect-[16/9] lg:aspect-[21/9]`}>
            <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </EditableReveal>
      ) : null}

      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
        <article className="min-w-0">
          <EditableReveal>
            <h2 className="editable-display text-[clamp(1.75rem,3vw,2.75rem)] font-light leading-[1.1] tracking-[-0.005em]">
              About this entry
            </h2>
            <BodyContent post={post} />
          </EditableReveal>

          {tagsOf(post).length ? (
            <div className="mt-10 flex flex-wrap gap-2 border-t border-[var(--editable-border)] pt-8">
              {tagsOf(post).map((tag) => <span key={tag} className={dc.badge.tag}>{tag}</span>)}
            </div>
          ) : null}

          {gallery.length ? (
            <EditableReveal className="mt-16">
              <div className="flex items-end justify-between border-t border-[var(--editable-border)] pt-8">
                <div>
                  <span className="editable-eyebrow">Portfolio</span>
                  <h3 className="editable-display mt-3 text-[clamp(1.5rem,2.4vw,2rem)] font-light tracking-[-0.005em]">A closer look</h3>
                </div>
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.map((image, i) => (
                  <div key={`${image}-${i}`} className={`${dc.media.frame} aspect-[4/5]`}>
                    <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
            </EditableReveal>
          ) : null}

          {mapSrc ? (
            <EditableReveal className="mt-16">
              <div className="border-t border-[var(--editable-border)] pt-8">
                <span className="editable-eyebrow">Where to find it</span>
                <h3 className="editable-display mt-3 text-[clamp(1.5rem,2.4vw,2rem)] font-light tracking-[-0.005em]">On the map</h3>
                <div className={`${dc.media.frame} mt-6 h-[380px]`}>
                  <iframe src={mapSrc} title="Map" loading="lazy" className="absolute inset-0 h-full w-full border-0" />
                </div>
                {address ? <p className="mt-4 text-[14px] text-[var(--slot4-muted-text)]">{address}</p> : null}
              </div>
            </EditableReveal>
          ) : null}
        </article>

        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <EditableReveal className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7">
            <span className="editable-eyebrow">Get in touch</span>
            <h3 className="editable-display mt-4 text-[24px] font-light leading-[1.15] tracking-[-0.005em]">Contact the studio</h3>
            <div className="mt-6 divide-y divide-[var(--editable-border)]">
              {address ? <ContactRow icon={MapPin} label="Address" value={address} /> : null}
              {phone ? <ContactRow icon={Phone} label="Phone" value={phone} href={`tel:${phone}`} /> : null}
              {email ? <ContactRow icon={Mail} label="Email" value={email} href={`mailto:${email}`} /> : null}
              {website ? <ContactRow icon={Globe2} label="Website" value={website.replace(/^https?:\/\//, '').replace(/\/$/, '')} href={website} external /> : null}
              {hours ? <ContactRow icon={CheckCircle2} label="Hours" value={hours} /> : null}
            </div>
            <Link href={website || `mailto:${email || ''}`} target={website ? '_blank' : undefined} className={`${dc.button.accent} mt-8 w-full`}>
              {website ? 'Visit official site' : 'Send a message'} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </EditableReveal>

          <div>
            <Ads slot="sidebar" size={sidebarSize} showLabel className="mx-auto w-full" />
          </div>

          <EditableReveal className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7">
            <span className="editable-eyebrow">Editorial trust</span>
            <ul className="mt-5 grid gap-4">
              {trust.map((point) => (
                <li key={point} className="flex items-start gap-3 text-[14px] leading-[1.5] text-[var(--slot4-page-text)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--slot4-page-text)]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </EditableReveal>
        </aside>
      </div>

      <RelatedStrip task="listing" related={related} />
    </section>
  )
}

/* -------------------------------- Classified -------------------------------- */
function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const hero = images[0]
  const gallery = images.slice(1, 5)
  return (
    <section className="mx-auto max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-10">
      <div className="pt-10">
        <BackLink task="classified" />
      </div>
      <EditableReveal className="mt-8 grid gap-8 border-b border-[var(--editable-border)] pb-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <Kicker task="classified" right={categoryOf(post, getTaskTheme('classified').kicker)} />
          <h1 className="editable-display mt-6 text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-[1] tracking-[-0.015em]">{post.title}</h1>
          {leadText(post) ? <p className={`mt-8 max-w-xl ${dc.type.body} text-[var(--slot4-muted-text)]`}>{leadText(post)}</p> : null}
        </div>
        <div className="flex flex-wrap justify-start gap-6 lg:justify-end">
          <QuickFact label="Asking" value={price || 'Open offer'} big />
          {condition ? <QuickFact label="Condition" value={condition} /> : null}
          {location ? <QuickFact label="Location" value={location} /> : null}
        </div>
      </EditableReveal>

      {hero ? (
        <EditableReveal index={1} className="mt-10">
          <div className={`${dc.media.frame} aspect-[16/9]`}>
            <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </EditableReveal>
      ) : null}

      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="min-w-0">
          <BodyContent post={post} />
          {gallery.length ? (
            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {gallery.map((image, i) => (
                <div key={`${image}-${i}`} className={`${dc.media.frame} aspect-[4/3]`}>
                  <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                </div>
              ))}
            </div>
          ) : null}
        </article>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7">
            <span className="editable-eyebrow">Respond directly</span>
            <div className="mt-4 flex flex-col gap-3">
              {phone ? <a href={`tel:${phone}`} className={dc.button.accent}><Phone className="h-3.5 w-3.5" /> Call</a> : null}
              {email ? <a href={`mailto:${email}`} className={dc.button.primary}><Mail className="h-3.5 w-3.5" /> Email</a> : null}
              {website ? <a href={website} target="_blank" rel="noreferrer" className={dc.button.primary}><ExternalLink className="h-3.5 w-3.5" /> Website</a> : null}
            </div>
          </div>
        </aside>
      </div>
      <RelatedStrip task="classified" related={related} />
    </section>
  )
}

/* -------------------------------- Image -------------------------------- */
function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  return (
    <section className="mx-auto max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-10">
      <div className="pt-10">
        <BackLink task="image" />
      </div>
      <EditableReveal className="mt-8 border-b border-[var(--editable-border)] pb-10">
        <Kicker task="image" right={categoryOf(post, getTaskTheme('image').kicker)} />
        <h1 className="editable-display mt-6 max-w-4xl text-[clamp(2.5rem,6vw,5rem)] font-light leading-[1] tracking-[-0.015em]">{post.title}</h1>
        {leadText(post) ? <p className={`mt-8 max-w-2xl ${dc.type.body} text-[var(--slot4-muted-text)]`}>{leadText(post)}</p> : null}
      </EditableReveal>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:gap-14">
        <div className="columns-1 gap-4 [column-fill:_balance] sm:columns-2">
          {gallery.map((image, index) => (
            <figure key={`${image}-${index}`} className="mb-4 break-inside-avoid">
              <div className={`${dc.media.frame}`}>
                <img src={image} alt="" className="w-full object-cover" />
              </div>
            </figure>
          ))}
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <span className="editable-eyebrow inline-flex items-center gap-2"><Camera className="h-3.5 w-3.5" /> Image story</span>
          <BodyContent post={post} compact />
        </aside>
      </div>
      <RelatedStrip task="image" related={related} />
    </section>
  )
}

/* -------------------------------- Bookmark -------------------------------- */
function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-6 sm:py-24">
        <BackLink task="sbm" />
        <EditableReveal className="mt-12">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-page-text)]"><Bookmark className="h-5 w-5" /></div>
          <div className="mt-6"><Kicker task="sbm" right={categoryOf(post, getTaskTheme('sbm').kicker)} /></div>
          <h1 className="editable-display mt-6 text-[clamp(2.25rem,5vw,4rem)] font-light leading-[1.02] tracking-[-0.015em]">{post.title}</h1>
          {leadText(post) ? <p className={`mt-8 ${dc.type.body} text-[var(--slot4-muted-text)]`}>{leadText(post)}</p> : null}
          {website ? (
            <Link href={website} target="_blank" rel="noreferrer" className={`${dc.button.accent} mt-8`}>
              Open the source <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </EditableReveal>
        <BodyContent post={post} />
      </article>
      <RelatedStrip task="sbm" related={related} />
    </>
  )
}

/* -------------------------------- PDF (document workspace) -------------------------------- */
async function PdfDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url', 'file', 'attachment'])
  const storedPages = getField(post, ['pages', 'pageCount', 'page_count', 'numPages', 'num_pages', 'totalPages'])
  const storedSize = getField(post, ['fileSize', 'size', 'file_size', 'filesize', 'bytes', 'sizeBytes'])
  const uploader = getField(post, ['author', 'uploadedBy', 'contributor'])
  const updated = getField(post, ['revision', 'edition', 'version'])
  const category = categoryOf(post, getTaskTheme('pdf').kicker)
  const filename = getField(post, ['filename', 'fileName']) || `${post.slug || 'document'}.pdf`

  // If the post itself doesn't carry pages/size, derive them from the real PDF.
  // Cached on the server for an hour, so this hits the origin at most once per URL.
  let derived: { size: string; pages: string } = { size: '', pages: '' }
  if (fileUrl && (!storedPages || !storedSize)) {
    derived = await fetchPdfMeta(fileUrl)
  }
  // Numeric byte counts get formatted; string values pass through as-is.
  const numericSize = Number(storedSize)
  const sizeLabel = storedSize
    ? Number.isFinite(numericSize) && numericSize > 1024
      ? formatBytes(numericSize)
      : storedSize
    : derived.size || '—'
  const pages = storedPages || derived.pages || '—'
  const size = sizeLabel
  const inside = ['Executive overview', 'Detailed findings', 'Notes & references']
  const articleBottomSize = pickSize('article-bottom', post.slug || post.id || post.title)

  return (
    <>
      <section className="mx-auto max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-10">
        <div className="pt-10">
          <BackLink task="pdf" />
        </div>

        <EditableReveal className="mt-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className={dc.badge.pill}><FileText className="h-3.5 w-3.5" /> Reference entry</span>
            <span className={dc.badge.pill}>Filed reference</span>
            {category ? <span className={dc.badge.pill}>{category}</span> : null}
          </div>
          <h1 className="editable-display mt-8 max-w-5xl text-[clamp(3rem,8vw,7rem)] font-light leading-[0.95] tracking-[-0.02em] text-[var(--slot4-page-text)]">
            {post.title}
          </h1>
          {leadText(post) ? (
            <blockquote className="mt-12 max-w-4xl border-l-2 border-[var(--slot4-page-text)] pl-6 editable-serif-italic text-[clamp(1.35rem,2.4vw,2rem)] leading-[1.4] text-[var(--slot4-page-text)]">
              {leadText(post)}
            </blockquote>
          ) : null}
          <div className="mt-10 flex flex-wrap gap-3">
            {fileUrl ? (
              <Link href={fileUrl} target="_blank" rel="noreferrer" className={dc.button.accent}>
                <Download className="h-3.5 w-3.5" /> Take a copy
              </Link>
            ) : null}
            {fileUrl ? (
              <Link href={fileUrl} target="_blank" rel="noreferrer" className={dc.button.primary}>
                <ExternalLink className="h-3.5 w-3.5" /> Open in a new tab
              </Link>
            ) : null}
          </div>
        </EditableReveal>

        <EditableReveal index={1} className="mt-14 grid gap-6 border-y border-[var(--editable-border)] py-6 sm:grid-cols-2 md:grid-cols-4">
          <MiniFact label="Pages" value={pages || '—'} />
          <MiniFact label="File size" value={size || '—'} />
          <MiniFact label="Format" value="PDF" />
          <MiniFact label="Edition" value={updated || 'Current'} />
        </EditableReveal>

        {fileUrl ? (
          <EditableReveal index={2} className="mt-12">
            <div className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)]">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--editable-border)] px-6 py-4">
                <span className="editable-eyebrow">Preview</span>
                <Link href={fileUrl} target="_blank" rel="noreferrer" className="text-[13px] font-medium text-[var(--slot4-page-text)] transition-opacity duration-300 hover:opacity-70">
                  Open in a new tab ↗
                </Link>
              </div>
              <iframe
                src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                title={post.title}
                className="block h-[82vh] w-full border-0 bg-[var(--slot4-page-bg)]"
              />
            </div>
          </EditableReveal>
        ) : null}

        <div className="mt-20 grid gap-14 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-20">
          <article className="min-w-0">
            <EditableReveal>
              <h2 className="editable-display text-[clamp(2rem,3.5vw,3.25rem)] font-light leading-[1.05] tracking-[-0.01em]">
                Inside this entry
              </h2>
              <BodyContent post={post} />
            </EditableReveal>

            {tagsOf(post).length ? (
              <div className="mt-10 flex flex-wrap gap-2 border-t border-[var(--editable-border)] pt-8">
                {tagsOf(post).map((tag) => <span key={tag} className={dc.badge.tag}>{tag}</span>)}
              </div>
            ) : null}

            <EditableReveal className="mt-16">
              <Ads slot="article-bottom" size={articleBottomSize} showLabel className="mx-auto w-full" />
            </EditableReveal>

            {fileUrl ? (
              <EditableReveal className="mt-16 border border-[var(--slot4-page-text)] bg-[var(--slot4-page-text)] p-10 text-[var(--slot4-page-bg)]">
                <span className="editable-eyebrow text-white/60">Take it with you</span>
                <h3 className="editable-display mt-4 text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-[1.1] tracking-[-0.005em] text-white">
                  Take the full file with you and read it at your own pace.
                </h3>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className={dc.button.onDark}>
                    <Download className="h-3.5 w-3.5" /> Take a copy
                  </Link>
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className={dc.button.onDark}>
                    Open in a new tab <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </EditableReveal>
            ) : null}
          </article>

          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            <EditableReveal className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7">
              <div className="editable-display flex h-40 items-center justify-center border-b border-[var(--editable-border)] pb-6 text-[112px] font-light leading-none tracking-[-0.03em] text-[var(--slot4-page-text)]">
                Aa
              </div>
              <p className="mt-6 text-[13px] font-medium text-[var(--slot4-page-text)]">{filename}</p>
              <dl className="mt-5 grid gap-3 text-[13px]">
                <MetaRow label="Category" value={category} />
                <MetaRow label="Pages" value={pages || '—'} />
                <MetaRow label="File size" value={size || '—'} />
                {uploader ? <MetaRow label="Filed by" value={uploader} /> : null}
                <MetaRow label="Edition" value={updated || 'Current'} />
              </dl>
              {fileUrl ? (
                <Link href={fileUrl} target="_blank" rel="noreferrer" className={`${dc.button.accent} mt-7 w-full`}>
                  <Download className="h-3.5 w-3.5" /> Take a copy
                </Link>
              ) : null}
            </EditableReveal>

            <EditableReveal className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7">
              <span className="editable-eyebrow">What&rsquo;s inside</span>
              <ul className="mt-5 grid gap-4">
                {inside.map((section, i) => (
                  <li key={section} className="flex items-start gap-3 text-[14px] leading-[1.5] text-[var(--slot4-page-text)]">
                    <span className="editable-mono w-6 shrink-0 text-[var(--slot4-muted-text)]">{String(i + 1).padStart(2, '0')}</span>
                    <span>{section}</span>
                  </li>
                ))}
              </ul>
            </EditableReveal>
          </aside>
        </div>

        <RelatedStripDocuments related={related} />
      </section>
    </>
  )
}

/* -------------------------------- Profile -------------------------------- */
function ProfileDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  const website = getField(post, ['website', 'url'])
  const email = getField(post, ['email'])
  return (
    <section className="mx-auto max-w-[var(--editable-container)] px-5 py-14 sm:px-6 sm:py-20 lg:px-10">
      <BackLink task="profile" />
      <EditableReveal className="mt-10 grid gap-12 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-8 text-center">
            <div className="mx-auto flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border border-[var(--editable-border)]">
              {images[0] ? <img src={images[0]} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-12 w-12 text-[var(--slot4-muted-text)]" />}
            </div>
            <h1 className="editable-display mt-6 text-[26px] font-light tracking-[-0.005em]">{post.title}</h1>
            {role ? <p className="mt-3 editable-eyebrow">{role}</p> : null}
            <div className="mt-6 flex flex-col gap-3">
              {website ? <a href={website} target="_blank" rel="noreferrer" className={dc.button.accent}><ExternalLink className="h-3.5 w-3.5" /> Visit official site</a> : null}
              {email ? <a href={`mailto:${email}`} className={dc.button.primary}><Mail className="h-3.5 w-3.5" /> Email</a> : null}
            </div>
          </div>
        </aside>
        <article className="min-w-0">
          <Kicker task="profile" right={getTaskTheme('profile').kicker} />
          <BodyContent post={post} />
          {images.length > 1 ? (
            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {images.slice(1, 5).map((image, i) => (
                <div key={`${image}-${i}`} className={`${dc.media.frame} aspect-[4/5]`}>
                  <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                </div>
              ))}
            </div>
          ) : null}
        </article>
      </EditableReveal>
      <RelatedStrip task="profile" related={related} />
    </section>
  )
}

/* -------------------------------- shared bits -------------------------------- */
function BodyContent({ post, compact = false }: { post: SitePost; compact?: boolean }) {
  return (
    <div
      className={`article-content mt-8 max-w-none ${compact ? 'text-[15px] leading-[1.7]' : 'text-[17px] leading-[1.75]'}`}
      dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
    />
  )
}

function QuickFact({ label, value, big = false }: { label: string; value: string; big?: boolean }) {
  return (
    <div className="min-w-[140px]">
      <p className="editable-eyebrow">{label}</p>
      <p className={`${big ? 'editable-display text-[clamp(1.75rem,3vw,2.5rem)] font-light tracking-[-0.005em]' : 'mt-2 text-[16px] font-medium leading-[1.4] text-[var(--slot4-page-text)]'}`}>
        {value}
      </p>
    </div>
  )
}

function MiniFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="editable-eyebrow">{label}</p>
      <p className="editable-display mt-2 text-[clamp(1.35rem,2vw,1.75rem)] font-light leading-[1.1] tracking-[-0.005em] text-[var(--slot4-page-text)]">{value}</p>
    </div>
  )
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--editable-border)] pb-3 last:border-0">
      <dt className="editable-eyebrow">{label}</dt>
      <dd className="text-right text-[13px] font-medium text-[var(--slot4-page-text)]">{value}</dd>
    </div>
  )
}

function ContactRow({ icon: Icon, label, value, href, external }: { icon: typeof MapPin; label: string; value: string; href?: string; external?: boolean }) {
  const inner = (
    <div className="flex items-start gap-4 py-4">
      <Icon className="mt-1 h-4 w-4 shrink-0 text-[var(--slot4-page-text)]" />
      <div className="min-w-0 flex-1">
        <p className="editable-eyebrow">{label}</p>
        <p className="mt-1 truncate text-[14px] font-medium text-[var(--slot4-page-text)]">{value}</p>
      </div>
      {external ? <ExternalLink className="mt-1 h-3.5 w-3.5 text-[var(--slot4-muted-text)]" /> : null}
    </div>
  )
  if (href) {
    return (
      <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className="block transition-opacity duration-300 hover:opacity-70">
        {inner}
      </a>
    )
  }
  return <div>{inner}</div>
}

/* -------------------------------- Related strips -------------------------------- */
function RelatedStrip({ task, related }: { task: TaskKey; related: SitePost[] }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  const theme = getTaskTheme(task)
  return (
    <section className="mt-24 border-t border-[var(--editable-border)] pt-16 pb-24">
      <div className="flex items-end justify-between gap-6">
        <div>
          <span className="editable-eyebrow">Continue reading</span>
          <h2 className="editable-display mt-3 text-[clamp(1.75rem,3vw,2.75rem)] font-light leading-[1.05] tracking-[-0.005em]">
            More from the {theme.kicker.toLowerCase()}
          </h2>
        </div>
        <Link href={taskConfig?.route || '/'} className={dc.button.primary}>
          View all <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {related.map((item, i) => <RelatedCard key={item.id || item.slug} task={task} post={item} index={i} />)}
      </div>
    </section>
  )
}

function RelatedCard({ task, post, index }: { task: TaskKey; post: SitePost; index: number }) {
  const image = getImages(post)[0]
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  return (
    <Link href={href} className="group block min-w-0">
      <div className={`${dc.media.frame} aspect-[4/5]`}>
        {image ? (
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--slot4-panel-bg)]">
            <span className="editable-display text-[64px] font-light text-[var(--slot4-page-text)]">Aa</span>
          </div>
        )}
      </div>
      <div className="mt-5">
        <span className="editable-eyebrow">{String(index + 1).padStart(2, '0')} · {categoryOf(post, getTaskTheme(task).kicker)}</span>
        <h3 className="editable-display mt-3 line-clamp-3 text-[clamp(1.15rem,1.7vw,1.4rem)] font-light leading-[1.15] tracking-[-0.005em] transition-opacity duration-300 group-hover:opacity-70">{post.title}</h3>
      </div>
    </Link>
  )
}

/*
  Related-documents strip for the PDF detail page.
  No hero photography — every tile renders a serif document glyph, the title,
  and a file-size chip.
*/
function RelatedStripDocuments({ related }: { related: SitePost[] }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig('pdf')
  return (
    <section className="mt-24 border-t border-[var(--editable-border)] pt-16 pb-24">
      <div className="flex items-end justify-between gap-6">
        <div>
          <span className="editable-eyebrow">On the same shelf</span>
          <h2 className="editable-display mt-3 text-[clamp(1.75rem,3vw,2.75rem)] font-light leading-[1.05] tracking-[-0.005em]">
            More from the {getTaskTheme('pdf').kicker.toLowerCase()}
          </h2>
        </div>
        <Link href={taskConfig?.route || '/'} className={dc.button.primary}>
          Browse all <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {related.map((item, i) => {
          const size = getField(item, ['fileSize', 'size'])
          const pages = getField(item, ['pages', 'pageCount'])
          const href = `${taskConfig?.route || '/pdf'}/${item.slug}`
          return (
            <Link key={item.id || item.slug} href={href} className="group flex flex-col border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-6 transition-colors duration-300 hover:bg-[var(--slot4-cream)]">
              <div className="flex h-40 items-center justify-center border-b border-[var(--editable-border)]">
                <span className="editable-display text-[96px] font-light leading-none tracking-[-0.03em] text-[var(--slot4-page-text)]">Aa</span>
              </div>
              <div className="mt-5">
                <span className="editable-eyebrow">Entry {String(i + 1).padStart(2, '0')}</span>
                <h3 className="editable-display mt-3 line-clamp-3 text-[18px] font-light leading-[1.2] tracking-[-0.005em] transition-opacity duration-300 group-hover:opacity-70">{item.title}</h3>
                <div className="mt-4 flex flex-wrap gap-2 text-[12px]">
                  {size ? <span className={dc.badge.tag}>{size}</span> : null}
                  {pages ? <span className={dc.badge.tag}>{pages} pages</span> : null}
                  <span className={dc.badge.tag}>Filed reference</span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
