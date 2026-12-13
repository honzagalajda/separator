import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueries } from "@tanstack/react-query";
import { CircleAlertIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import api from "@/api";
import { SignInModal } from "@/components/modals/sign-in";
import { ServicesStartingButton } from "@/components/services-starting-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SERVICES } from "@/constants/services";
import { STEM_IDS, STEMS, type StemId } from "@/constants/stems";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";
import {
  fromSeparateParams,
  type SeparateInput,
  separateSchema,
  toSeparateParams,
} from "@/schemas/separate";
import { useModalsStore } from "@/hooks/use-modals-store";

// The confirmation email links back with the options picked before sign-up (emailRedirectTo below).
const linkedInput = fromSeparateParams(new URLSearchParams(location.search));
// The hash stays: supabase-js reads the new session from it.
history.replaceState(history.state, "", location.pathname + location.hash);

export const SeparateForm = () => {
  const session = useSession();
  const showModal = useModalsStore((s) => s.show);
  const createMutation = useMutation(api.gateway.mutations.createSeparation);
  const healthQueries = useQueries({
    queries: SERVICES.map(({ url }) => api.services.queries.health(url)),
  });
  // A failed re-ping keeps the last success, so failureCount catches a service that went down again.
  const services = SERVICES.map(({ label }, i) => ({
    label,
    up: healthQueries[i].isSuccess && healthQueries[i].failureCount === 0,
  }));
  const servicesUp = services.every((service) => service.up);
  const form = useForm<SeparateInput>({
    resolver: zodResolver(separateSchema),
    defaultValues: linkedInput ?? { youtube_url: "", stems: [] },
  });

  // The new card arrives through Realtime, so only the link is cleared here.
  // The empty default replaces one that came from the email link.
  const sendSeparation = (input: SeparateInput) =>
    createMutation.mutate(input, {
      onSuccess: () => form.resetField("youtube_url", { defaultValue: "" }),
    });

  const handleValidSubmit = (input: SeparateInput) => {
    // Enter in the link field still submits the form while the services start.
    if (!servicesUp) {
      return;
    }
    if (session) {
      return sendSeparation(input);
    }
    // Signed out: sign in first, then the same request goes on. A new account's
    // confirmation link opens the app with these options filled in.
    void showModal(SignInModal, {
      onSignedIn: () => sendSeparation(input),
      emailRedirectTo: `${location.origin}${location.pathname}?${toSeparateParams(input)}`,
    });
  };

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(handleValidSubmit)}
      className="flex flex-col gap-6"
    >
      <Controller
        name="youtube_url"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="youtube-url">YouTube link</FieldLabel>
            <Input
              {...field}
              id="youtube-url"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://www.youtube.com/watch?v=…"
              aria-invalid={fieldState.invalid}
              className="h-11 text-base sm:text-sm"
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />

      <Controller
        name="stems"
        control={form.control}
        render={({ field, fieldState }) => {
          const handleStemChange = (stem: StemId) => (checked: boolean) =>
            field.onChange(
              checked
                ? STEM_IDS.filter(
                    (id) => id === stem || field.value.includes(id),
                  )
                : field.value.filter((id) => id !== stem),
            );

          return (
            <FieldSet data-invalid={fieldState.invalid} className="gap-0">
              <FieldLegend variant="label" className="mb-2">
                Stems{" "}
                <span className="font-normal text-muted-foreground">
                  · pick at least one
                </span>
              </FieldLegend>
              <div className="grid grid-cols-2 gap-3">
                {STEMS.map((stem) => {
                  const checked = field.value.includes(stem.id);
                  return (
                    <label
                      key={stem.id}
                      className={cn(
                        "flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border bg-card px-4 py-3 font-medium transition-colors select-none hover:border-foreground/25 has-focus-visible:ring-3 has-focus-visible:ring-ring/30 active:translate-y-px",
                        checked &&
                          "border-primary bg-primary/10 hover:border-primary",
                      )}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={handleStemChange(stem.id)}
                        aria-invalid={fieldState.invalid}
                      />
                      {stem.label}
                    </label>
                  );
                })}
              </div>
              <FieldError errors={[fieldState.error]} className="mt-2" />
            </FieldSet>
          );
        }}
      />

      {servicesUp ? (
        <Button
          type="submit"
          disabled={createMutation.isPending}
          className="h-12 w-full text-base font-semibold"
        >
          {createMutation.isPending && <Spinner />}
          Separate
        </Button>
      ) : (
        <ServicesStartingButton services={services} />
      )}

      {createMutation.isError && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{createMutation.error.message}</AlertDescription>
        </Alert>
      )}
    </form>
  );
};
