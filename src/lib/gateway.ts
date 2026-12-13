import type { StemId } from "@/constants/stems";
import { supabase } from "@/lib/supabase";
import type { SeparateInput } from "@/schemas/separate";

const GATEWAY_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

// getSession refreshes an expired access token before handing it out.
const createAuthHeader = async () => {
  const { data } = await supabase.auth.getSession();
  return { Authorization: `Bearer ${data.session?.access_token}` };
};

const fetchGateway = async (path: string, init: RequestInit) => {
  const res = await fetch(`${GATEWAY_URL}${path}`, init).catch(() => {
    throw new Error(
      "Can't reach Separator. Check your connection and try again.",
    );
  });
  if (res.ok) {
    return res;
  }
  // The gateway answers errors as { error: "<text>" }, shown to the user as is.
  const body = await res.json().catch(() => null);
  throw new Error(body?.error ?? "Something went wrong. Try again.");
};

export const createSeparation = async (input: SeparateInput) => {
  const res = await fetchGateway("/api/separations", {
    method: "POST",
    headers: {
      ...(await createAuthHeader()),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const { id } = (await res.json()) as { id: string };
  return id;
};

export const fetchStemFile = async (separationId: string, stem: StemId) => {
  const res = await fetchGateway(
    `/api/separations/${separationId}/stems/${stem}`,
    { headers: await createAuthHeader() },
  );
  return res.blob();
};
