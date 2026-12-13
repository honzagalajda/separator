import { mutationOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export const ResendConfirmationMutation = mutationOptions({
  mutationFn: async ({
    email,
    emailRedirectTo,
  }: {
    email: string;
    emailRedirectTo?: string;
  }) => {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo },
    });
    if (error) {
      throw error;
    }
  },
});
