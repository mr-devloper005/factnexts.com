'use client'

import { Mail, MapPin, Phone } from 'lucide-react'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { SITE_CONFIG } from '@/lib/site-config'

const desk = [
  { icon: Mail, label: 'Editorial desk', value: `hello@${SITE_CONFIG.domain}`.replace('https://', '').replace('http://', '') },
  { icon: Phone, label: 'Studio line', value: 'By appointment' },
  { icon: MapPin, label: 'Studio', value: 'Correspondence welcomed worldwide' },
]

export default function ContactPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container)] px-5 pt-16 pb-24 sm:px-6 sm:pt-24 lg:px-10">
          <EditableReveal className="max-w-4xl">
            <span className="editable-eyebrow">{pagesContent.contact.eyebrow}</span>
            <h1 className="editable-display mt-6 text-[clamp(2.75rem,7vw,5.5rem)] font-light leading-[0.98] tracking-[-0.015em]">
              {pagesContent.contact.title}
            </h1>
            <p className="mt-8 max-w-2xl text-[17px] leading-[1.6] text-[var(--slot4-muted-text)]">
              {pagesContent.contact.description}
            </p>
          </EditableReveal>

          <div className="mt-16 grid gap-16 border-t border-[var(--editable-border)] pt-14 lg:grid-cols-[1fr_1.15fr] lg:gap-24">
            <EditableReveal>
              <span className="editable-eyebrow">Correspondence</span>
              <div className="mt-6 divide-y divide-[var(--editable-border)]">
                {desk.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-4 py-5">
                    <Icon className="mt-1 h-4 w-4 shrink-0 text-[var(--slot4-page-text)]" />
                    <div className="min-w-0 flex-1">
                      <p className="editable-eyebrow">{label}</p>
                      <p className="mt-1 text-[15px] font-medium leading-[1.5] text-[var(--slot4-page-text)]">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-8 max-w-md text-[14px] leading-[1.7] text-[var(--slot4-muted-text)]">
                Every message is read by a human on the editorial desk. We&rsquo;ll route it to the right lane and reply
                in-kind — no autoresponders, no forms disappearing into a black hole.
              </p>
            </EditableReveal>

            <EditableReveal index={1}>
              <span className="editable-eyebrow">Send a message</span>
              <h2 className="editable-display mt-4 text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-[1.1] tracking-[-0.005em]">
                {pagesContent.contact.formTitle}
              </h2>
              <div className="mt-8 border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-7 sm:p-9">
                <EditableContactLeadForm />
              </div>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
