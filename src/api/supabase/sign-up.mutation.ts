import { mutationOptions } from "@tanstack/react-query";
import { TERMS_VERSION } from "@/constants/terms";
import { supabase } from "@/lib/supabase";
import type { SignInInput } from "@/schemas/sign-in";

export const SignUpMutation = mutationOptions({
  mutationFn: async ({
    email,
    password,
    emailRedirectTo,
  }: SignInInput & { emailRedirectTo?: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo, data: { terms_version: TERMS_VERSION } },
    });
    if (error) {
      throw error;
    }
    return data;
  },
});
