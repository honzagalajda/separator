import { mutationOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { SignInInput } from "@/schemas/sign-in";

export const SignInMutation = mutationOptions({
  mutationFn: async (input: SignInInput) => {
    const { data, error } = await supabase.auth.signInWithPassword(input);
    if (error) {
      throw error;
    }
    return data;
  },
});
