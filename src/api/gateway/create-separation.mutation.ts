import { mutationOptions } from "@tanstack/react-query";
import { createSeparation } from "@/lib/gateway";

export const CreateSeparationMutation = mutationOptions({
  mutationFn: createSeparation,
});
