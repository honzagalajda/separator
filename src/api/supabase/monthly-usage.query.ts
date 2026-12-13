import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { createMonthStart, createNextMonthStart } from "@/lib/utils";

export const MonthlyUsageQuery = (userId: string) =>
  queryOptions({
    queryKey: ["supabase", "monthly-usage", userId],
    queryFn: async () => {
      const now = new Date();
      const { count, error } = await supabase
        .from("separations")
        .select("id", { count: "exact", head: true })
        .neq("status", "failed")
        .gte("created_at", createMonthStart(now).toISOString());
      if (error) {
        throw error;
      }
      return { used: count ?? 0, resetsOn: createNextMonthStart(now) };
    },
    // Read only while the account menu is open, so it refetches every time it opens.
    staleTime: 0,
  });
