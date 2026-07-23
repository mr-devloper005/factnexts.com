import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Get started', description: pagesContent.auth.signup.metadataDescription })
}

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container)] px-5 pt-16 pb-24 sm:px-6 sm:pt-24 lg:px-10">
          <div className="grid gap-16 border-t border-[var(--editable-border)] pt-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
            <EditableReveal>
              <span className="editable-eyebrow">{pagesContent.auth.signup.badge}</span>
              <h1 className="editable-display mt-6 text-[clamp(2.5rem,6vw,5rem)] font-light leading-[0.98] tracking-[-0.015em]">
                {pagesContent.auth.signup.title}
              </h1>
              <p className="mt-8 max-w-md text-[16px] leading-[1.65] text-[var(--slot4-muted-text)]">
                {pagesContent.auth.signup.description}
              </p>
              <p className="mt-10 text-[14px] text-[var(--slot4-muted-text)]">
                Already have access?{' '}
                <Link href="/login" className="font-medium text-[var(--slot4-page-text)] underline-offset-4 hover:underline">
                  {pagesContent.auth.signup.loginCta}
                </Link>
              </p>
            </EditableReveal>

            <EditableReveal index={1} className="lg:pl-6">
              <div className="border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7 sm:p-10">
                <span className="editable-eyebrow">Contributor access</span>
                <h2 className="editable-display mt-4 text-[clamp(1.5rem,2.5vw,2.25rem)] font-light tracking-[-0.005em]">
                  {pagesContent.auth.signup.formTitle}
                </h2>
                <EditableLocalSignupForm />
              </div>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
