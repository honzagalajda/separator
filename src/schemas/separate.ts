import { z } from "zod";
import { STEM_IDS } from "@/constants/stems";

// The hosts the gateway accepts (isYoutubeUrl in the gateway's separations.ts).
const YOUTUBE_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
];

export const isValidYoutubeUrl = (value: string) => {
  try {
    const url = new URL(value);
    return (
      ["https:", "http:"].includes(url.protocol) &&
      YOUTUBE_HOSTS.includes(url.hostname)
    );
  } catch {
    return false;
  }
};

export const separateSchema = z.object({
  youtube_url: z
    .string()
    .trim()
    .refine(isValidYoutubeUrl, "Paste a YouTube link."),
  stems: z.array(z.enum(STEM_IDS)).min(1, "Pick at least one stem."),
});

export type SeparateInput = z.infer<typeof separateSchema>;

/** The options as URL params, for the link in the confirmation email. */
export const toSeparateParams = ({ youtube_url, stems }: SeparateInput) =>
  new URLSearchParams({ youtube_url, stems: stems.join(",") });

/** The options back from URL params; undefined when they're missing or invalid. */
export const fromSeparateParams = (params: URLSearchParams) =>
  separateSchema.safeParse({
    youtube_url: params.get("youtube_url"),
    stems: params.get("stems")?.split(","),
  }).data;
