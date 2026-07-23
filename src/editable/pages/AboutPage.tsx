import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export default function AboutPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container)] px-5 pt-16 pb-24 sm:px-6 sm:pt-24 lg:px-10">
          <EditableReveal className="mx-auto max-w-4xl text-center">
            <span className="editable-eyebrow">{pagesContent.about.badge}</span>
            <h1 className="editable-display mt-6 text-[clamp(2.75rem,7vw,6rem)] font-light leading-[0.98] tracking-[-0.015em]">
              About {SITE_CONFIG.name}
            </h1>
            <p className="mx-auto mt-8 max-w-2xl editable-serif-italic text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.4] text-[var(--slot4-page-text)]">
              {pagesContent.about.description}
            </p>
          </EditableReveal>

          <EditableReveal index={1} className="mx-auto mt-20 max-w-3xl">
            <div className="grid gap-8 text-[17px] leading-[1.75] text-[var(--slot4-muted-text)]">
              {pagesContent.about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </EditableReveal>

          <div className="mt-24 border-t border-[var(--editable-border)] pt-16">
            <EditableReveal className="max-w-3xl">
              <span className="editable-eyebrow">Editorial principles</span>
              <h2 className="editable-display mt-4 text-[clamp(2rem,3.5vw,3rem)] font-light leading-[1.05] tracking-[-0.01em]">
                What we care about, in practice.
              </h2>
            </EditableReveal>
            <div className="mt-14 grid gap-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20">
              {pagesContent.about.values.map((value, i) => (
                <EditableReveal key={value.title} index={i} className="min-w-0">
                  <span className="editable-mono">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="editable-display mt-5 text-[clamp(1.35rem,2vw,1.75rem)] font-light leading-[1.15] tracking-[-0.005em]">
                    {value.title}
                  </h3>
                  <p className="mt-5 text-[15px] leading-[1.7] text-[var(--slot4-muted-text)]">{value.description}</p>
                </EditableReveal>
              ))}
            </div>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
