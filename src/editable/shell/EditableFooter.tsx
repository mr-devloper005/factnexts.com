'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { getTaskTheme } from '@/editable/theme/task-themes'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

export function EditableFooter() {
  const taskLinks = SITE_CONFIG.tasks.filter((task) => task.enabled)
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()

  return (
    <footer className="relative bg-[var(--editable-footer-bg)] text-[var(--editable-footer-text)] [font-family:var(--editable-font-body)]">
      {/* CTA strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto grid w-full max-w-[var(--editable-container)] gap-8 px-5 py-14 sm:px-6 sm:py-16 md:grid-cols-[1.4fr_1fr] md:items-end lg:px-10">
          <div>
            <p className="editable-eyebrow text-white/60">Stay in the loop</p>
            <h2 className="editable-display mt-4 text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.05] tracking-[-0.01em] text-white">
              A quieter dispatch, once a fortnight.
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-[1.6] text-white/70">
              Field notes, new entries in the {getTaskTheme('listing').kicker.toLowerCase()} and freshly filed
              {' '}{getTaskTheme('pdf').kicker.toLowerCase()} — no filler, no algorithms.
            </p>
          </div>
          <form action="#" className="flex w-full items-center gap-3 border-b border-white/30 pb-3">
            <input
              name="email"
              type="email"
              placeholder="Your email address"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/50"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full border border-white/70 px-5 py-2 text-[12px] font-medium tracking-[0.02em] text-white transition-colors duration-300 hover:bg-white hover:text-[var(--slot4-page-text)]"
            >
              Subscribe <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Main footer body */}
      <div className="mx-auto grid w-full max-w-[var(--editable-container)] gap-14 px-5 py-16 sm:px-6 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:px-10">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white/5">
              <img
                src="/favicon.png?v=20260413"
                alt={SITE_CONFIG.name}
                className="h-11 w-11 object-contain"
              />
            </span>
            <span className="editable-display text-[28px] font-normal leading-none tracking-[-0.01em] text-white">
              {SITE_CONFIG.name}
            </span>
          </Link>
          <p className="mt-5 max-w-md text-[15px] leading-[1.65] text-white/70">
            {globalContent.footer?.description || SITE_CONFIG.description}
          </p>
         
        </div>

        <FooterColumn title="Discover" links={taskLinks.map((task) => ({ label: getTaskTheme(task.key).kicker, href: task.route }))} />

        <FooterColumn
          title="Resources"
          links={[
            { label: 'About', href: '/about' },
            { label: 'Contact', href: '/contact' },
            { label: 'Search', href: '/search' },
          ]}
        />

        <FooterColumn
          title="Account"
          links={
            session
              ? [{ label: 'Submit', href: '/create' }]
              : [
                  { label: 'Sign in', href: '/login' },
                  { label: 'Get started', href: '/signup' },
                ]
          }
          extra={session ? <button type="button" onClick={logout} className="mt-3 text-left text-[14px] text-white/70 transition-colors duration-300 hover:text-white">Logout</button> : null}
        />
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-col items-start justify-between gap-3 px-5 py-6 text-[12px] tracking-[0.16em] text-white/50 sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <span className="uppercase">© {year} {SITE_CONFIG.name}</span>
          <span className="uppercase">All rights reserved</span>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  links,
  extra,
}: {
  title: string
  links: Array<{ label: string; href: string }>
  extra?: React.ReactNode
}) {
  return (
    <div>
      <h3 className="editable-eyebrow text-white/60">{title}</h3>
      <div className="mt-5 grid gap-3">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group inline-flex items-center justify-between gap-2 text-[14px] text-white/85 transition-colors duration-300 hover:text-white"
          >
            <span>{link.label}</span>
            <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
          </Link>
        ))}
        {extra}
      </div>
    </div>
  )
}
