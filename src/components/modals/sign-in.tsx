import { zodResolver } from "@hookform/resolvers/zod";
import { isAuthError } from "@supabase/supabase-js";
import {
  type MutationState,
  useMutation,
  useMutationState,
} from "@tanstack/react-query";
import { Circle, CircleCheck } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import api from "@/api";
import { TermsModal } from "@/components/modals/terms";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { MONTHLY_LIMIT } from "@/constants/usage";
import { cn } from "@/lib/utils";
import {
  emailSchema,
  PASSWORD_RULES,
  type SignInInput,
  signInSchema,
  signUpSchema,
} from "@/schemas/sign-in";
import { type ModalProps, useModalsStore } from "@/hooks/use-modals-store";

const PASSWORD_CHECKLIST = [
  // Same minimum as signInSchema's min(6).
  { label: "At least 6 characters", pattern: /.{6}/ },
  ...PASSWORD_RULES,
];

type Props = ModalProps & {
  /** Runs once the user is signed in, e.g. to send the request that opened the modal. */
  onSignedIn?: () => void;
  /** Where the link in the confirmation email leads; without it, the Site URL. */
  emailRedirectTo?: string;
};

type Step = "email" | "log-in" | "create-account" | "check-email";

const SUBMIT_TEXT = {
  email: "Continue",
  "log-in": "Log in",
  "create-account": "Create account",
};

export const SignInModal = ({
  onClose,
  onSignedIn,
  emailRedirectTo,
}: Props) => {
  const [openedAt] = useState(Date.now);
  const checkEmailMutation = useMutation(api.supabase.mutations.checkEmail);
  const checkedEmails = useMutationState<MutationState<boolean, Error, string>>(
    {
      filters: {
        mutationKey: api.supabase.mutations.checkEmail.mutationKey,
        status: "success",
        // The cache outlives the modal, and a check from before a sign-up is stale.
        predicate: (mutation) => mutation.state.submittedAt >= openedAt,
      },
      select: (mutation) => mutation.state,
    },
  );
  const signInMutation = useMutation(api.supabase.mutations.signIn);
  const signUpMutation = useMutation(api.supabase.mutations.signUp);
  const resendConfirmationMutation = useMutation(
    api.supabase.mutations.resendConfirmation,
  );
  const busy =
    checkEmailMutation.isPending ||
    signInMutation.isPending ||
    signUpMutation.isPending ||
    resendConfirmationMutation.isPending;
  const showModal = useModalsStore((s) => s.show);
  const form = useForm<SignInInput>({
    // Reads step at validation time, after this render has set it below.
    resolver: (...args) =>
      zodResolver(
        step === "email"
          ? emailSchema
          : step === "create-account"
            ? signUpSchema
            : signInSchema,
      )(...args),
    defaultValues: { email: "", password: "", agreeToTerms: false },
  });
  const email = useWatch({ control: form.control, name: "email" });
  // Typing an already checked email back skips Continue; a new one must be checked.
  const checked = checkedEmails.findLast(
    ({ variables }) => variables === email,
  );
  // Annotated because the resolver above reads step, which TS can't infer through.
  const step: Step =
    // A session only comes back when the project doesn't ask for email confirmation.
    (signUpMutation.data && !signUpMutation.data.session) ||
    resendConfirmationMutation.isSuccess
      ? "check-email"
      : checked
        ? checked.data
          ? "log-in"
          : "create-account"
        : "email";
  const onPasswordStep = step === "log-in" || step === "create-account";

  const finishSignIn = () => {
    onClose(undefined, true);
    onSignedIn?.();
  };

  const handleTermsClick = () => void showModal(TermsModal);

  const handleResendClick = () =>
    // Once sent, step derives to "check-email".
    resendConfirmationMutation.mutate(
      { email, emailRedirectTo },
      {
        // The pressed button is gone with the old error, so focus moves to the field.
        onError: (error) =>
          form.setError(
            "email",
            { message: error.message },
            { shouldFocus: true },
          ),
      },
    );

  const onSubmit = (input: SignInInput) => {
    if (step === "log-in") {
      signInMutation.mutate(input, {
        onSuccess: finishSignIn,
        onError: (error) => {
          const code = isAuthError(error) ? error.code : undefined;
          let message = error.message;
          if (code === "invalid_credentials") {
            message = "Wrong password";
          }
          if (code === "email_not_confirmed") {
            message = "Confirm your email first: open the link we sent you.";
          }
          // The type shows the "Send a new link" button under the email.
          form.setError(
            code === "email_not_confirmed" ? "email" : "password",
            { type: code, message },
            { shouldFocus: true },
          );
        },
      });
    } else if (step === "create-account") {
      signUpMutation.mutate(
        { ...input, emailRedirectTo },
        {
          // Without a session, step derives to "check-email".
          onSuccess: (data) => {
            if (data.session) {
              finishSignIn();
            }
          },
          onError: (error) =>
            form.setError(
              "password",
              { message: error.message },
              { shouldFocus: true },
            ),
        },
      );
    } else {
      checkEmailMutation.mutate(input.email, {
        // The result lands in checkedEmails, which moves step to the password step.
        onSuccess: () => {
          // Continue already submitted the form, so without a reset every keystroke on
          // the next step would revalidate and flag the password before its own submit.
          form.reset(undefined, { keepValues: true });
          form.setFocus("password");
        },
        onError: () =>
          form.setError(
            "email",
            { message: "Can't check this email. Try again." },
            { shouldFocus: true },
          ),
      });
    }
  };

  if (step === "check-email") {
    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Check your email
          </DialogTitle>
          <DialogDescription>
            We sent a link to {email}. Open it to confirm your account and sign
            in.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            className="h-10"
            autoFocus
            onClick={onClose}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    );
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle className="text-xl font-semibold">
          Sign In To Separate
        </DialogTitle>
        <DialogDescription>
          You get {MONTHLY_LIMIT} separations a month.
        </DialogDescription>
      </DialogHeader>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        {/* The password field stays in the form at every step and is only
            hidden with CSS, so password managers fill both fields together. */}
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="sign-in-email">Email</FieldLabel>
              <Input
                {...field}
                id="sign-in-email"
                type="email"
                autoComplete="username"
                placeholder="you@example.com"
                readOnly={busy}
                aria-invalid={fieldState.invalid}
                className="h-11 text-base sm:text-sm"
              />
              <FieldError errors={[fieldState.error]} />
              {fieldState.error?.type === "email_not_confirmed" && (
                <div>
                  <Button
                    type="button"
                    variant="link"
                    disabled={busy}
                    className="h-auto p-0 text-sm font-medium text-foreground underline cursor-pointer"
                    onClick={handleResendClick}
                  >
                    Send a new link
                  </Button>
                </div>
              )}
            </Field>
          )}
        />
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              className={cn(!onPasswordStep && "sr-only")}
              aria-hidden={!onPasswordStep}
            >
              <FieldLabel htmlFor="sign-in-password">Password</FieldLabel>
              <Input
                {...field}
                id="sign-in-password"
                type="password"
                autoComplete={
                  step === "create-account"
                    ? "new-password"
                    : "current-password"
                }
                placeholder={
                  step === "create-account"
                    ? "Choose a password"
                    : "Your password"
                }
                tabIndex={onPasswordStep ? undefined : -1}
                readOnly={busy}
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  step === "create-account"
                    ? "sign-in-password-rules"
                    : undefined
                }
                className="h-11 text-base sm:text-sm"
              />
              {step === "create-account" && (
                <ul
                  id="sign-in-password-rules"
                  className="flex flex-col gap-1.5 text-sm"
                >
                  {PASSWORD_CHECKLIST.map(({ label, pattern }) => {
                    const met = pattern.test(field.value);
                    const Icon = met ? CircleCheck : Circle;
                    return (
                      <li
                        key={label}
                        className={cn(
                          "flex items-center gap-2 text-muted-foreground transition-colors",
                          met && "text-chart-1",
                          !met && fieldState.invalid && "text-destructive",
                        )}
                      >
                        <Icon aria-hidden className="size-4 shrink-0" />
                        {label}
                        <span className="sr-only">
                          {met ? ", done" : ", missing"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {step === "create-account" && (
          <Controller
            name="agreeToTerms"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="sign-in-terms"
                    name={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    inputRef={field.ref}
                    disabled={busy}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldLabel
                    htmlFor="sign-in-terms"
                    className="gap-1 font-normal"
                  >
                    I agree to the
                    <Button
                      type="button"
                      variant="link"
                      disabled={busy}
                      className="h-auto p-0 text-sm font-medium text-foreground underline cursor-pointer"
                      onClick={handleTermsClick}
                    >
                      Terms of Service
                    </Button>
                  </FieldLabel>
                </div>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        )}

        <Button type="submit" disabled={busy} className="h-11 w-full text-base">
          {busy && !resendConfirmationMutation.isPending && <Spinner />}
          {SUBMIT_TEXT[step]}
        </Button>
      </form>
    </DialogContent>
  );
};
