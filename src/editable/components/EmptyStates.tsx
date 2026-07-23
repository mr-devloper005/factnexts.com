import Link from 'next/link'
import { ArrowUpRight, SearchX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

type EmptyStateProps = {
  title?: string
  description?: string
  actionLabel?: string
  actionHref?: string
  className?: string
}

export function EmptyState({
  title = 'Nothing filed here yet',
  description = 'New entries appear here as soon as our contributors file them.',
  actionLabel = 'Back to the front',
  actionHref = '/',
  className,
}: EmptyStateProps) {
  return (
    <section className={cn('mx-auto max-w-2xl border-y border-[var(--editable-border)] py-20 text-center', className)}>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--editable-border)]">
        <SearchX className="h-5 w-5" />
      </div>
      <h2 className="editable-display mt-8 text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-[1.05] tracking-[-0.005em]">{title}</h2>
      <p className="mx-auto mt-4 max-w-md text-[15px] leading-[1.65] text-[var(--slot4-muted-text)]">{description}</p>
      <Link href={actionHref} className={`${dc.button.primary} mt-8`}>
        {actionLabel}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  )
}

export function TaskEmptyState({ taskLabel = 'entries', className }: { taskLabel?: string; className?: string }) {
  return (
    <EmptyState
      className={className}
      title={`No ${taskLabel} available yet`}
      description={`Fresh ${taskLabel} appear here the moment a contributor files them — the shelf is ready and waiting.`}
      actionLabel="Explore the site"
      actionHref="/"
    />
  )
}

export function ContactSuccessState({ className }: { className?: string }) {
  return (
    <EmptyState
      className={className}
      title="Message received"
      description="Thanks for reaching out. Your note is on the editorial desk — we&rsquo;ll reply in-kind."
      actionLabel="Return home"
      actionHref="/"
    />
  )
}
