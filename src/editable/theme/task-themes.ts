import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

/*
  Task themes.

  Every task shares the same monochrome architectural-magazine visual language
  (Fraunces + Satoshi, cool-grey palette). Only the kicker + note copy differ
  per task so each surface keeps a small editorial voice.
*/

export type TaskTheme = {
  kicker: string
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const DISPLAY_FONT = "'Fraunces', ui-serif, Georgia, 'Times New Roman', serif"
const BODY_FONT = "'Satoshi', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

const base = {
  dark: false,
  fontDisplay: DISPLAY_FONT,
  fontBody: BODY_FONT,
  bg: '#EEE7D5',
  surface: '#ffffff',
  raised: '#F5EFDF',
  text: '#1A2D3F',
  muted: '#3D5163',
  line: '#8FA68E',
  accent: '#D25742',
  accentSoft: '#F4DED4',
  onAccent: '#EEE7D5',
  glow: 'rgba(210,87,66,0.10)',
  radius: '0px',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: {
    ...base,
    kicker: 'Journal',
    note: 'Slow reading — essays, guides and long-form field notes.',
  },
  listing: {
    ...base,
    kicker: 'Local Directory',
    note: 'A curated index of trusted places, studios and independents nearby.',
  },
  classified: {
    ...base,
    kicker: 'Noticeboard',
    note: 'Timely calls, briefs and offers worth acting on this week.',
  },
  image: {
    ...base,
    kicker: 'Portfolio',
    note: 'A visual record of interiors, buildings and details worth pausing on.',
  },
  sbm: {
    ...base,
    kicker: 'Field Notes',
    note: 'Bookmarked sources, studios and references we keep coming back to.',
  },
  pdf: {
    ...base,
    kicker: 'Reference Library',
    note: 'Downloadable studies, guides and reports for slower reading.',
  },
  profile: {
    ...base,
    kicker: 'Contributors',
    note: 'The studios, writers and independents behind the work.',
  },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.article
}

export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
