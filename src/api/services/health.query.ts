import { queryOptions } from "@tanstack/react-query";

/** Pings a service, which also wakes a free Render service that spun down. */
export const HealthQuery = (url: string) =>
  queryOptions({
    queryKey: ["services", "health", url],
    queryFn: async ({ signal }) => {
      await fetch(url, {
        mode: "no-cors",
        cache: "no-store",
        signal,
      });
      return true;
    },
    // A ping every minute, in background tabs too, keeps the services from spinning down.
    refetchInterval: 60 * 1000,
    refetchIntervalInBackground: true,
    retry: true,
  });
