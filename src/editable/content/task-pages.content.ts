import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

export const taskPageVoices = {
  article: {
    eyebrow: 'Journal',
    headline: 'Long-form field notes, essays and slow-reading guides.',
    description: 'The journal is where longer entries live — visits, interviews, guides and reflections filed by our contributors.',
    filterLabel: 'Filter journal category',
    secondaryNote: 'Reading surfaces are given room to breathe.',
    chips: ['Slow reading', 'Filed carefully', 'Editorial pacing'],
  },
  classified: {
    eyebrow: 'Noticeboard',
    headline: 'Timely calls, briefs and things worth acting on this week.',
    description: 'Short-lived notices — commissions, calls and things due within the cycle. Read quickly, respond directly.',
    filterLabel: 'Filter noticeboard category',
    secondaryNote: 'Act while the notice is still fresh.',
    chips: ['Timely', 'Actionable', 'Short-lived'],
  },
  sbm: {
    eyebrow: 'Field Notes',
    headline: 'Bookmarked sources, studios and references worth returning to.',
    description: 'A running set of external links and small studies we cite often — the shelves behind the shelves.',
    filterLabel: 'Filter field notes',
    secondaryNote: 'The desk-side references that shape the rest of the site.',
    chips: ['Sources', 'Studios', 'References'],
  },
  profile: {
    eyebrow: 'Contributors',
    headline: 'The studios, writers and independents behind the entries.',
    description: 'A small directory of the people who file work with us — quiet biographies, contact details and reading lists.',
    filterLabel: 'Filter contributors',
    secondaryNote: 'Every entry starts with a contributor.',
    chips: ['People', 'Practices', 'Small studios'],
  },
  pdf: {
    eyebrow: 'Reference Library',
    headline: 'A slowly growing shelf of downloadable reference material.',
    description: 'Studies, guides, sample chapters and reports gathered onto one shelf. All read before they were filed, all free to download.',
    filterLabel: 'Filter the library',
    secondaryNote: 'Slow reading is welcome — take a copy with you.',
    chips: ['Downloadable', 'Studies', 'Guides & reports'],
  },
  listing: {
    eyebrow: 'Local Directory',
    headline: 'A hand-picked index of studios, shops and independents nearby.',
    description: 'The directory is small on purpose. Every entry has been visited, verified and written up by a contributor before it appears here.',
    filterLabel: 'Filter the directory',
    secondaryNote: 'Small enough to trust; wide enough to be useful.',
    chips: ['Hand-picked', 'Verified entries', 'Local'],
  },
  image: {
    eyebrow: 'Portfolio',
    headline: 'A visual record of interiors, buildings and details worth pausing on.',
    description: 'Sequences and image essays — the way a reader might browse a shelf of prints.',
    filterLabel: 'Filter portfolio category',
    secondaryNote: 'Images set the pace here; text takes a step back.',
    chips: ['Image-led', 'Portfolio', 'Interiors & details'],
  },
} satisfies Record<TaskKey, TaskPageVoice>
