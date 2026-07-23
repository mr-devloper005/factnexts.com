import type { CSSProperties } from 'react'

/*
  Design contract — reference: homemag-architecture-magazine.webflow.io.

  Every downstream component consumes tokens from here so the whole site
  moves as one when the tokens shift. Palette is monochrome cool grey-green,
  fonts are Fraunces + Satoshi, buttons are pill outline, surfaces are sharp.
*/

export const editableRootStyle = {
  // Coastal-dusk palette: cool cream page, deep midnight-navy ink,
  // burnt-coral CTA, muted sage for borders/secondary. 4 colors total.
  //   #EEE7D5 cream · #1A2D3F navy · #D25742 coral · #8FA68E sage
  '--slot4-page-bg': '#EEE7D5',
  '--slot4-page-text': '#1A2D3F',
  '--slot4-panel-bg': '#F5EFDF',
  '--slot4-surface-bg': '#ffffff',
  '--slot4-muted-text': '#3D5163',
  '--slot4-soft-muted-text': '#6B7E8F',
  '--slot4-accent': '#D25742',
  '--slot4-accent-fill': '#D25742',
  '--slot4-accent-soft': '#F4DED4',
  '--slot4-on-accent': '#EEE7D5',
  '--slot4-dark-bg': '#1A2D3F',
  '--slot4-dark-text': '#EEE7D5',
  '--slot4-media-bg': '#DCD3BE',
  '--slot4-cream': '#EEE7D5',
  '--slot4-warm': '#E4DAC1',
  '--slot4-sage': '#8FA68E',
  '--slot4-tan': '#C4B79E',
  '--slot4-rust': '#D25742',
  '--slot4-lavender': '#EEE7D5',
  '--slot4-gray': '#DCD3BE',
  '--slot4-body-gradient': 'none',
  '--editable-page-bg': '#EEE7D5',
  '--editable-page-text': '#1A2D3F',
  '--editable-container': '1452px',
  '--editable-border': '#8FA68E',
  '--editable-nav-bg': '#EEE7D5',
  '--editable-nav-text': '#1A2D3F',
  '--editable-nav-active': '#D25742',
  '--editable-nav-active-text': '#EEE7D5',
  '--editable-cta-bg': '#D25742',
  '--editable-cta-text': '#EEE7D5',
  '--editable-search-bg': '#F5EFDF',
  '--editable-footer-bg': '#1A2D3F',
  '--editable-footer-text': '#EEE7D5',
} as CSSProperties

export const editablePalette = {
  pageBg: 'bg-[var(--slot4-page-bg)]',
  pageText: 'text-[var(--slot4-page-text)]',
  panelBg: 'bg-[var(--slot4-panel-bg)]',
  panelText: 'text-[var(--slot4-page-text)]',
  surfaceBg: 'bg-[var(--slot4-surface-bg)]',
  surfaceText: 'text-[var(--slot4-page-text)]',
  mutedText: 'text-[var(--slot4-muted-text)]',
  softMutedText: 'text-[var(--slot4-soft-muted-text)]',
  accentText: 'text-[var(--slot4-accent)]',
  accentBg: 'bg-[var(--slot4-accent-fill)]',
  accentSoftBg: 'bg-[var(--slot4-accent-soft)]',
  accentSoftText: 'text-[var(--slot4-accent-soft)]',
  onAccentText: 'text-[var(--slot4-on-accent)]',
  darkBg: 'bg-[var(--slot4-dark-bg)]',
  darkText: 'text-[var(--slot4-dark-text)]',
  mediaBg: 'bg-[var(--slot4-media-bg)]',
  creamBg: 'bg-[var(--slot4-cream)]',
  warmBg: 'bg-[var(--slot4-warm)]',
  lavenderBg: 'bg-[var(--slot4-lavender)]',
  grayBg: 'bg-[var(--slot4-gray)]',
  border: 'border-[var(--editable-border)]',
  darkBorder: 'border-white/15',
  shadow: 'shadow-none',
  shadowStrong: 'shadow-none',
  overlay: 'bg-[linear-gradient(180deg,rgba(38,44,41,0),rgba(38,44,41,0.55))]',
} as const

export const editableDesignContract = {
  shell: {
    page: `min-h-screen ${editablePalette.pageBg} ${editablePalette.pageText}`,
    section: 'mx-auto w-full max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-10',
    sectionY: 'py-14 sm:py-20 lg:py-24',
    sectionYTight: 'py-10 sm:py-14 lg:py-16',
    divider: 'h-px w-full bg-[var(--editable-border)]',
  },
  layout: {
    safeGrid: 'grid gap-8 md:grid-cols-2 xl:grid-cols-3',
    featureGrid: 'grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-start',
    magazineGrid: 'grid gap-10 md:grid-cols-6',
    rail: 'flex snap-x gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    minRailCard: 'w-[220px] shrink-0 snap-start sm:w-[260px]',
  },
  type: {
    eyebrow:
      "text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--slot4-muted-text)] [font-family:var(--editable-font-body)]",
    kicker:
      "text-[13px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-page-text)] [font-family:var(--editable-font-body)]",
    heroTitle:
      "editable-display text-[clamp(2.75rem,7vw,6rem)] font-light leading-[0.98] tracking-[-0.015em] text-[var(--slot4-page-text)]",
    sectionTitle:
      "editable-display text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.05] tracking-[-0.01em] text-[var(--slot4-page-text)]",
    subTitle:
      "editable-display text-[clamp(1.5rem,2.5vw,2rem)] font-light leading-[1.15] tracking-[-0.005em] text-[var(--slot4-page-text)]",
    body: 'text-[16px] sm:text-[17px] leading-[1.65] text-[var(--slot4-page-text)]',
    lead:
      "editable-serif-italic text-[clamp(1.15rem,1.6vw,1.5rem)] leading-[1.4] text-[var(--slot4-page-text)]",
    emphasis:
      "editable-serif-italic text-[var(--slot4-page-text)]",
    muted: 'text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]',
    micro: 'text-[13px] leading-[1.5] text-[var(--slot4-soft-muted-text)]',
    mono: 'editable-mono text-[12px] uppercase tracking-[0.2em] text-[var(--slot4-muted-text)]',
  },
  surface: {
    card: `${editablePalette.surfaceBg} ${editablePalette.pageText}`,
    soft: `${editablePalette.panelBg} border border-[var(--editable-border)]`,
    dark: `${editablePalette.darkBg} ${editablePalette.darkText}`,
    hairline: 'border-y border-[var(--editable-border)]',
    hairlineTop: 'border-t border-[var(--editable-border)]',
  },
  badge: {
    pill:
      "inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-muted-text)] [font-family:var(--editable-font-body)]",
    accentPill:
      "inline-flex items-center gap-2 rounded-full border border-[var(--slot4-page-text)] bg-transparent px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-page-text)] [font-family:var(--editable-font-body)]",
    darkPill:
      "inline-flex items-center gap-2 rounded-full border border-white/40 bg-transparent px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white [font-family:var(--editable-font-body)]",
    tag:
      "inline-flex items-center gap-1.5 rounded-full border border-[var(--editable-border)] bg-transparent px-3 py-1 text-[12px] font-medium text-[var(--slot4-muted-text)] [font-family:var(--editable-font-body)]",
  },
  button: {
    primary:
      "inline-flex items-center justify-center gap-2 rounded-full border border-[var(--slot4-page-text)] bg-transparent px-9 py-2.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-page-bg)]",
    secondary:
      "inline-flex items-center justify-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-9 py-2.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:border-[var(--slot4-page-text)]",
    accent:
      "inline-flex items-center justify-center gap-2 rounded-full border border-[var(--slot4-accent)] bg-[var(--slot4-accent)] px-9 py-2.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-on-accent)] transition-colors duration-300 hover:bg-transparent hover:text-[var(--slot4-accent)]",
    ghost:
      "inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:opacity-70",
    onDark:
      "inline-flex items-center justify-center gap-2 rounded-full border border-white/70 bg-transparent px-9 py-2.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors duration-300 hover:bg-white hover:text-[var(--slot4-page-text)]",
  },
  media: {
    frame: 'relative overflow-hidden bg-[var(--slot4-media-bg)]',
    frameFull: 'relative overflow-hidden bg-[var(--slot4-media-bg)]',
    ratio: 'aspect-[4/3]',
    ratioPortrait: 'aspect-[3/4]',
    ratioWide: 'aspect-[16/9]',
    ratioMag: 'aspect-[5/6]',
    ratioHero: 'aspect-[21/9]',
  },
  motion: {
    lift: 'transition-transform duration-500 [&_img]:transition-transform [&_img]:duration-700 hover:[&_img]:scale-[1.035]',
    fade: 'transition-opacity duration-300 hover:opacity-80',
    zoom: 'transition-transform duration-700 hover:scale-[1.02]',
    underline:
      "relative before:absolute before:-bottom-1 before:left-0 before:h-px before:w-0 before:bg-[var(--slot4-page-text)] before:transition-all before:duration-500 hover:before:w-full",
  },
} as const

export const aiLayoutRules = [
  'The visual system is monochrome cool-grey (Fraunces + Satoshi). Do not add saturated brand colours.',
  'Buttons are pill-shaped outline with a hover invert. Surfaces are borderless / sharp-cornered.',
  'Wrap section headers and grid items with EditableReveal for the site-wide scroll reveal.',
  'Never introduce hard-coded font-family strings inside JSX — read via CSS vars.',
  'Keep dynamic post fetching intact; do not replace posts with mock arrays.',
  'Use postHref() for all post links so task-specific routes keep working.',
] as const
