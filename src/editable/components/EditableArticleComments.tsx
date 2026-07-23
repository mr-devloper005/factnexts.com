'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

type Comment = { id: string; name: string; comment: string; createdAt: string }

const storageKey = (slug: string) => `editable:article-comments:${slug}`

function initial(name: string) {
  return (name.trim()[0] || 'G').toUpperCase()
}

export function EditableArticleComments({ slug, comments = [] }: { slug: string; comments?: Comment[] }) {
  const [stored, setStored] = useState<Comment[]>([])
  const [name, setName] = useState('')
  const [text, setText] = useState('')

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(slug))
      setStored(raw ? (JSON.parse(raw) as Comment[]) : [])
    } catch {
      setStored([])
    }
  }, [slug])

  const persist = (next: Comment[]) => {
    setStored(next)
    try {
      window.localStorage.setItem(storageKey(slug), JSON.stringify(next))
    } catch {
      /* storage unavailable — keep the in-memory list */
    }
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const body = text.trim()
    if (!body) return
    const entry: Comment = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim() || 'Guest',
      comment: body,
      createdAt: new Date().toISOString(),
    }
    persist([entry, ...stored])
    setText('')
  }

  const all = useMemo(() => [...stored, ...comments], [stored, comments])
  const inputCls = 'w-full border-b border-[var(--editable-border)] bg-transparent px-1 py-3 text-[15px] font-medium outline-none transition-colors duration-300 placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-page-text)]'

  return (
    <section className="mt-16 border-t border-[var(--editable-border)] pt-10">
      <div className="flex items-baseline gap-3">
        <MessageCircle className="h-4 w-4 text-[var(--slot4-page-text)]" />
        <h2 className="editable-display text-[clamp(1.5rem,2.4vw,2rem)] font-light tracking-[-0.005em]">Comments</h2>
        <span className="editable-eyebrow">{all.length}</span>
      </div>

      <form onSubmit={submit} className="mt-8 grid gap-6 border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name (optional)"
          maxLength={60}
          className={inputCls}
        />
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Add to the conversation…"
          rows={4}
          maxLength={1500}
          className={`${inputCls} resize-none`}
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!text.trim()}
            className={`${dc.button.accent} disabled:cursor-not-allowed disabled:opacity-40`}
          >
            <Send className="h-3.5 w-3.5" /> Post comment
          </button>
        </div>
      </form>

      <div className="mt-10 divide-y divide-[var(--editable-border)] border-y border-[var(--editable-border)]">
        {all.map((comment) => (
          <div key={comment.id} className="grid grid-cols-[auto_1fr] gap-5 py-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--editable-border)] text-[13px] font-medium text-[var(--slot4-page-text)]">
              {initial(comment.name)}
            </span>
            <div className="min-w-0">
              <p className="editable-eyebrow">{comment.name || 'Guest'}</p>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.7] text-[var(--slot4-page-text)]">{comment.comment}</p>
            </div>
          </div>
        ))}
        {!all.length ? <p className="py-8 text-[14px] text-[var(--slot4-muted-text)]">Be the first to add to the thread.</p> : null}
      </div>
    </section>
  )
}
