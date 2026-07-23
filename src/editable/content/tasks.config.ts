import type { TaskKey } from "@/lib/site-config";

export const slot4TaskSupport = {
  article: false,
  classified: false,
  sbm: false,
  profile: false,
  pdf: true,
  listing: true,
  image: false,
} satisfies Record<TaskKey, boolean>;

export const slot4TaskNotes = {
  article: "Journal — long-form entries",
  classified: "Noticeboard — timely calls",
  sbm: "Field notes — bookmarked references",
  profile: "Contributors — small directory of people",
  pdf: "Reference library — filed reference material",
  listing: "Local directory — hand-picked entries",
  image: "Portfolio — image-led entries",
} satisfies Record<TaskKey, string>;
