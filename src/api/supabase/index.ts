import { CheckEmailMutation } from "./check-email.mutation";
import { HideSeparationMutation } from "./hide-separation.mutation";
import { MonthlyUsageQuery } from "./monthly-usage.query";
import { ResendConfirmationMutation } from "./resend-confirmation.mutation";
import { SignInMutation } from "./sign-in.mutation";
import { SignOutMutation } from "./sign-out.mutation";
import { SignUpMutation } from "./sign-up.mutation";

const supabase = {
  queries: {
    monthlyUsage: MonthlyUsageQuery,
  },
  mutations: {
    hideSeparation: HideSeparationMutation,
    checkEmail: CheckEmailMutation,
    signIn: SignInMutation,
    signUp: SignUpMutation,
    resendConfirmation: ResendConfirmationMutation,
    signOut: SignOutMutation,
  },
};

export default supabase;
