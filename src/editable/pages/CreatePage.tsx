'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Lock, Send } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { getTaskTheme } from '@/editable/theme/task-themes'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const fieldClass = 'w-full border-b border-[var(--editable-border)] bg-transparent px-1 py-3 text-[15px] font-medium text-[var(--slot4-page-text)] outline-none transition-colors duration-300 placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-page-text)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((task) => task.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
          <section className="mx-auto max-w-[var(--editable-container)] px-5 pt-16 pb-24 sm:px-6 sm:pt-24 lg:px-10">
            <EditableReveal className="mx-auto max-w-3xl text-center">
              <span className="editable-eyebrow">{pagesContent.create.locked.badge}</span>
              <div className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-full border border-[var(--editable-border)]">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="editable-display mt-8 text-[clamp(2.5rem,6vw,5rem)] font-light leading-[0.98] tracking-[-0.015em]">
                {pagesContent.create.locked.title}
              </h1>
              <p className="mx-auto mt-6 max-w-lg text-[16px] leading-[1.65] text-[var(--slot4-muted-text)]">
                {pagesContent.create.locked.description}
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <Link href="/login" className={dc.button.accent}>Sign in <ArrowUpRight className="h-3.5 w-3.5" /></Link>
                <Link href="/signup" className={dc.button.primary}>Get started</Link>
              </div>
            </EditableReveal>
          </section>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container)] px-5 pt-16 pb-24 sm:px-6 sm:pt-24 lg:px-10">
          <EditableReveal className="max-w-4xl">
            <span className="editable-eyebrow">{pagesContent.create.hero.badge}</span>
            <h1 className="editable-display mt-6 text-[clamp(2.75rem,6vw,5.5rem)] font-light leading-[0.98] tracking-[-0.015em]">
              {pagesContent.create.hero.title}
            </h1>
            <p className="mt-8 max-w-2xl text-[17px] leading-[1.6] text-[var(--slot4-muted-text)]">
              {pagesContent.create.hero.description}
            </p>
          </EditableReveal>

          <div className="mt-16 grid gap-14 border-t border-[var(--editable-border)] pt-14 lg:grid-cols-[0.9fr_1.4fr] lg:gap-20">
            <EditableReveal>
              <span className="editable-eyebrow">Choose a lane</span>
              <div className="mt-6 grid gap-1 divide-y divide-[var(--editable-border)] border-y border-[var(--editable-border)]">
                {enabledTasks.map((item) => {
                  const active = item.key === task
                  const theme = getTaskTheme(item.key)
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTask(item.key)}
                      className={`grid grid-cols-[auto_1fr_auto] items-start gap-6 py-5 text-left transition-opacity duration-300 ${active ? '' : 'opacity-60 hover:opacity-100'}`}
                    >
                      <span className="editable-mono">{active ? '●' : '○'}</span>
                      <div className="min-w-0">
                        <p className="editable-display text-[18px] font-light tracking-[-0.005em] text-[var(--slot4-page-text)]">
                          {theme.kicker}
                        </p>
                        <p className="mt-1 text-[13px] leading-[1.5] text-[var(--slot4-muted-text)]">{theme.note}</p>
                      </div>
                      <ArrowUpRight className={`h-4 w-4 transition-transform duration-300 ${active ? 'translate-x-0' : '-translate-x-1'}`} />
                    </button>
                  )
                })}
              </div>
              <p className="mt-8 text-[13px] uppercase tracking-[0.16em] text-[var(--slot4-muted-text)]">Signed in as {session.name}</p>
            </EditableReveal>

            <EditableReveal index={1}>
              <form onSubmit={submit} className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7 sm:p-10">
                <span className="editable-eyebrow">{getTaskTheme(task).kicker} · new entry</span>
                <h2 className="editable-display mt-4 text-[clamp(1.75rem,3vw,2.5rem)] font-light tracking-[-0.005em]">
                  {pagesContent.create.formTitle}
                </h2>

                <div className="mt-8 grid gap-6">
                  <input className={fieldClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Working title" required />
                  <div className="grid gap-6 sm:grid-cols-2">
                    <input className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Category" />
                    <input className={fieldClass} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Reference URL" />
                  </div>
                  <input className={fieldClass} value={image} onChange={(event) => setImage(event.target.value)} placeholder="Featured image URL" />
                  <textarea className={`${fieldClass} min-h-24 resize-none`} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Short summary (lead paragraph)" required />
                  <textarea className={`${fieldClass} min-h-48 resize-none`} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Main body — notes, details, description" required />
                </div>

                {created ? (
                  <div className="mt-8 flex items-start gap-3 border-t border-[var(--editable-border)] pt-6 text-[14px] text-[var(--slot4-page-text)]">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" />
                    <div>
                      <p className="editable-eyebrow">{pagesContent.create.successTitle}</p>
                      <p className="mt-1 text-[15px] font-medium">{created.title}</p>
                    </div>
                  </div>
                ) : null}

                <button type="submit" className={`${dc.button.accent} mt-10 w-full`}>
                  <Send className="h-3.5 w-3.5" /> {pagesContent.create.submitLabel}
                </button>
              </form>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
