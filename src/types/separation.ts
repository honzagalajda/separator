import type { StemId } from "@/constants/stems";

export type Separation = {
  id: string;
  youtube_url: string;
  title: string | null;
  stems: StemId[];
  status: "queued" | "downloading" | "separating" | "done" | "failed";
  error: string | null;
  bpm: number | null;
  stem_keys: Partial<Record<StemId, string>> | null;
  created_at: string;
};
