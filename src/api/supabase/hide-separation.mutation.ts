import { mutationOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

/** Hides a row from the list; it still counts toward the monthly limit. */
export const HideSeparationMutation = mutationOptions({
  mutationFn: async (id: string) => {
    const { error } = await supabase
      .from("separations")
      .update({ hidden_at: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      throw error;
    }
  },
});
