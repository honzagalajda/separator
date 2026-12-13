// Order here is the order on the form and on the cards.
export const STEMS = [
  { id: "vocals", label: "Vocals" },
  { id: "instrumental", label: "Instrumental" },
  { id: "drums", label: "Drums" },
  { id: "bass", label: "Bass" },
] as const;

export type StemId = (typeof STEMS)[number]["id"];

export const STEM_IDS = STEMS.map((stem) => stem.id) as [StemId, ...StemId[]];
