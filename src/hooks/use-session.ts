import type { Session } from "@supabase/supabase-js";
import { create } from "zustand";
import { supabase } from "@/lib/supabase";

const useSessionStore = create<{ session?: Session | null }>(() => ({}));

// One listener for the whole app; it fires right away with the stored session (INITIAL_SESSION).
supabase.auth.onAuthStateChange((_event, session) =>
  useSessionStore.setState({ session }),
);

/** The signed-in session, null when signed out, undefined until it's known. */
export const useSession = () => useSessionStore((s) => s.session);
