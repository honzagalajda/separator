import { mutationOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export const SignOutMutation = mutationOptions({
  mutationFn: async () => {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) {
      throw error;
    }
  },
});
