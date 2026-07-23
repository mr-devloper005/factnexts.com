import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'A quiet local directory & reference library',
      description: 'A hand-picked directory of trusted places, alongside a growing shelf of reference material — searched, read and filed carefully.',
      openGraphTitle: 'A quiet local directory & reference library',
      openGraphDescription: 'Browse a curated local directory and a growing shelf of reference material — slow reading, careful filing.',
      keywords: ['local directory', 'reference library', 'guide', 'field notes', 'archive'],
    },
    hero: {
      badge: 'Field notes',
      title: ['A local directory,', 'and a reference library.'],
      description: 'Two rooms in one house — a hand-picked directory of trusted places, and a slowly growing shelf of downloadable reference material worth keeping.',
      primaryCta: { label: 'Enter the directory', href: '/listings' },
      secondaryCta: { label: 'Open the library', href: '/pdf' },
      searchPlaceholder: 'Search entries, places, references',
      focusLabel: 'Focus',
      featureCardBadge: 'Latest issue',
      featureCardTitle: 'The entries we&rsquo;re thinking about most this week.',
      featureCardDescription: 'A rotating cover story pulled from the freshest field notes, directory entries and reference material.',
    },
    intro: {
      badge: 'About the practice',
      title: 'Slow reading, careful filing, honest recommendations.',
      paragraphs: [
        `${slot4BrandConfig.siteName} is a two-room project: a hand-picked directory of the studios, shops and independents worth knowing, and a shelf of reference material to read slowly.`,
        'Every entry has been visited, every reference filed by hand. Nothing on the site is generated in bulk or auto-imported.',
        'You can start in either room — a directory record, or a reference page — and the site will keep you moving between the two.',
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'Hand-picked directory of trusted places, kept intentionally small.',
        'A growing shelf of downloadable reference material.',
        'A single search that reaches both rooms of the house.',
        'No autoplay, no popups, no algorithm — just filed material.',
      ],
      primaryLink: { label: 'Browse the directory', href: '/listings' },
      secondaryLink: { label: 'Open the library', href: '/pdf' },
    },
    cta: {
      badge: 'Contribute',
      title: 'File a place, add a page, share a source.',
      description: 'Every entry starts with a contributor. Send us the studio, the piece of reference material, or the note worth keeping.',
      primaryCta: { label: 'Submit an entry', href: '/create' },
      secondaryCta: { label: 'Talk to the desk', href: '/contact' },
    },
    taskSection: {
      heading: 'Latest {label}',
      descriptionSuffix: 'The newest entries in this room of the house.',
    },
  },
  about: {
    badge: 'Our practice',
    title: 'A slower way to browse and read.',
    description: `${slot4BrandConfig.siteName} started as a private index — a place to keep the studios worth returning to and the reference material worth re-reading. Everything else grew from that habit.`,
    paragraphs: [
      'We treat the site as a two-room house: on one side, a hand-picked local directory; on the other, a shelf of downloadable reference material. Both are kept intentionally small so the index stays honest.',
      'There is no editorial calendar. Entries are added when they are ready, filed when they are worth filing, and cross-linked so a reader can follow a thread from a place to a page and back.',
      'If you find something worth adding, the door is open.',
    ],
    values: [
      {
        title: 'Hand-picked, not auto-imported',
        description: 'Every directory record is written by a contributor who has actually visited. Every reference is read before it goes on the shelf.',
      },
      {
        title: 'Kept intentionally small',
        description: 'We would rather have a hundred entries worth returning to than ten thousand that no one reads twice.',
      },
      {
        title: 'Cross-linked by hand',
        description: 'The two rooms of the house share a search and a shelf. A place can link to a page; a page can point to a place.',
      },
    ],
  },
  contact: {
    eyebrow: `Correspondence — ${slot4BrandConfig.siteName}`,
    title: 'Write to the editorial desk.',
    description: 'Every message is read by a human. Tell us what you are trying to file, fix or find, and we will route it through the right lane instead of forcing it into a generic form.',
    formTitle: 'Send a message',
  },

  search: {
    metadata: {
      title: 'Search the archive',
      description: 'Search across the directory and the reference library from one place.',
    },
    hero: {
      badge: 'Search the archive',
      title: 'One search across both rooms of the house.',
      description: 'Use a keyword, a category or a filed name — the same search reaches the directory and the reference shelf together.',
      placeholder: 'Search by keyword, place, reference title or category',
    },
    resultsTitle: 'Latest filed entries',
  },
  create: {
    metadata: {
      title: 'Submit an entry',
      description: 'File a new entry into the directory or the reference library.',
    },
    locked: {
      badge: 'Contributor access',
      title: 'Sign in to file an entry.',
      description: 'Contributor access is required to open the workspace and file new entries into either room of the house.',
    },
    hero: {
      badge: 'Contributor workspace',
      title: 'File an entry into either room of the house.',
      description: 'Pick the lane, add the details, and send the entry to the editorial desk. Nothing goes live until it has been read.',
    },
    formTitle: 'Entry details',
    submitLabel: 'Send to the desk',
    successTitle: 'Filed with the desk.',
  },
  auth: {
    login: {
      metadataDescription: 'Sign in to your contributor account.',
      badge: 'Contributor access',
      title: 'Welcome back to the desk.',
      description: 'Sign in to continue browsing behind the scenes, manage your submissions, and file new entries.',
      formTitle: 'Sign in',
      submitLabel: 'Continue',
      noAccount: 'No account matched those details. Create one first, then sign in.',
      success: 'Signed in. Redirecting…',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Create a contributor account.',
      badge: 'Contributor access',
      title: 'Open a contributor account.',
      description: 'A contributor account gives you access to the filing workspace, saved details and the ability to submit entries to the desk.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created. Redirecting…',
      loginCta: 'Sign in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Continue reading',
      fallbackTitle: 'Entry details',
    },
    listing: {
      relatedTitle: 'More from the directory',
      fallbackTitle: 'Directory entry',
    },
    image: {
      relatedTitle: 'Related images',
      fallbackTitle: 'Image entry',
    },
    profile: {
      relatedTitle: 'Suggested reading',
      fallbackDescription: 'Contributor details will appear here once available.',
      visitButton: 'Visit official site',
    },
  },
} as const
