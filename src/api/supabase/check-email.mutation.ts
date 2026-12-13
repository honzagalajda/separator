import { mutationOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export const CheckEmailMutation = mutationOptions({
  mutationKey: ["supabase", "check-email"],
  mutationFn: async (email: string) => {
    const { data, error } = await supabase.rpc("email_exists", { email });
    if (error) {
      throw error;
    }
    return data as boolean;
  },
});
