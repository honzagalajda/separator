import { mutationOptions } from "@tanstack/react-query";
import type { StemId } from "@/constants/stems";
import { fetchStemFile } from "@/lib/gateway";

type FetchStemFileVariables = {
  separationId: string;
  stem: StemId;
};

export const FetchStemFileMutation = mutationOptions({
  mutationFn: ({ separationId, stem }: FetchStemFileVariables) =>
    fetchStemFile(separationId, stem),
});
