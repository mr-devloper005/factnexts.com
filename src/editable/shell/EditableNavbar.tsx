'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, X, PlusCircle } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

type NavItem = { label: string; href: string }

const STATIC_LINKS: NavItem[] = [
  { label: 'About', href: '/about' },
  { label: 'Collection', href: '/listing' },
  { label: 'Contact', href: '/contact' },
]

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header
      className={`sticky top-0 z-50 [font-family:var(--editable-font-body)] transition-colors duration-300 ${
        scrolled
          ? 'bg-[var(--slot4-page-bg)]/95 backdrop-blur-md'
          : 'bg-[var(--slot4-page-bg)]'
      }`}
    >
      <nav className="mx-auto flex min-h-[74px] w-full max-w-[var(--editable-container)] items-center gap-6 px-5 sm:px-6 lg:px-10">
        <div className="flex flex-1 basis-0 items-center">
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] transition-colors duration-300 group-hover:border-[var(--slot4-accent)]">
              <img
                src="/favicon.png?v=20260413"
                alt={SITE_CONFIG.name}
                className="h-9 w-9 object-contain"
              />
            </span>
            <span className="editable-display block text-[22px] font-normal leading-none tracking-[-0.01em] text-[var(--slot4-page-text)]">
              {SITE_CONFIG.name}
            </span>
          </Link>
        </div>

        <div className="hidden items-center justify-center gap-8 md:flex">
          {STATIC_LINKS.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative text-[13px] font-medium tracking-[0.02em] transition-colors duration-300 ${
                  active
                    ? 'text-[var(--slot4-page-text)]'
                    : 'text-[var(--slot4-muted-text)] hover:text-[var(--slot4-page-text)]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute -bottom-1.5 left-0 h-px w-full origin-left bg-[var(--slot4-page-text)] transition-transform duration-500 ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </Link>
            )
          })}
        </div>

        <div className="flex flex-1 basis-0 shrink-0 items-center justify-end gap-2 sm:gap-3">
          <Link
            href="/search"
            aria-label="Search"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-page-bg)] sm:inline-flex"
          >
            <Search className="h-4 w-4" />
          </Link>

          {session ? (
            <>
              <Link
                href="/create"
                className="hidden items-center gap-2 rounded-full border border-[var(--slot4-page-text)] px-5 py-2 text-[12px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-page-bg)] sm:inline-flex"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Submit
              </Link>
              <button
                type="button"
                onClick={logout}
                className="hidden text-[12px] font-medium tracking-[0.02em] text-[var(--slot4-muted-text)] transition-colors duration-300 hover:text-[var(--slot4-page-text)] sm:inline-flex"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-[12px] font-medium tracking-[0.02em] text-[var(--slot4-muted-text)] transition-colors duration-300 hover:text-[var(--slot4-page-text)] sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="hidden items-center gap-2 rounded-full bg-[var(--slot4-page-text)] px-5 py-2 text-[12px] font-medium tracking-[0.02em] text-[var(--slot4-page-bg)] transition-colors duration-300 hover:bg-transparent hover:text-[var(--slot4-page-text)] hover:ring-1 hover:ring-inset hover:ring-[var(--slot4-page-text)] sm:inline-flex"
              >
                Get started
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-page-bg)] md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <div className="mx-auto h-px w-full max-w-[var(--editable-container)] bg-[var(--editable-border)]" />

      {open ? (
        <div className="border-b border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5 py-6 md:hidden">
          <form action="/search" className="mb-6 flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-4 py-2">
            <Search className="h-4 w-4 text-[var(--slot4-muted-text)]" />
            <input
              name="q"
              type="search"
              placeholder="Search the site"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--slot4-muted-text)]"
            />
          </form>
          <div className="grid gap-1">
            {[
              { label: 'Home', href: '/' },
              ...STATIC_LINKS,
              ...(session
                ? [{ label: 'Submit', href: '/create' }]
                : [
                    { label: 'Sign in', href: '/login' },
                    { label: 'Get started', href: '/signup' },
                  ]),
            ].map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between border-b border-[var(--editable-border)] py-3 text-[15px] font-medium transition-colors duration-300 ${
                    active
                      ? 'text-[var(--slot4-page-text)]'
                      : 'text-[var(--slot4-muted-text)] hover:text-[var(--slot4-page-text)]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[var(--slot4-muted-text)]">→</span>
                </Link>
              )
            })}
            {session ? (
              <button
                type="button"
                onClick={logout}
                className="flex items-center justify-between border-b border-[var(--editable-border)] py-3 text-left text-[15px] font-medium text-[var(--slot4-muted-text)] transition-colors duration-300 hover:text-[var(--slot4-page-text)]"
              >
                <span>Logout</span>
                <span>→</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  )
}
