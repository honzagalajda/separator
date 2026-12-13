import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Separation } from "@/types/separation";

const DAY_MS = 24 * 60 * 60 * 1000;

type SeparationRow = Separation & { hidden_at: string | null };

/** Applies one Realtime change to the list, keeping it newest first. */
export const applyChange = (
  rows: Separation[],
  change: RealtimePostgresChangesPayload<SeparationRow>,
) => {
  if (change.eventType === "DELETE") {
    return rows.filter((row) => row.id !== change.old.id);
  }
  const changed = change.new;
  if (
    changed.hidden_at ||
    Date.parse(changed.created_at) < Date.now() - DAY_MS
  ) {
    return rows.filter((row) => row.id !== changed.id);
  }
  return rows.some((row) => row.id === changed.id)
    ? rows.map((row) => (row.id === changed.id ? changed : row))
    : [changed, ...rows];
};

/** The user's visible separations from the last 24 h, newest first, kept live through Realtime. */
export const useSeparations = (userId: string | undefined) => {
  const [separations, setSeparations] = useState<Separation[]>();
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let active = true;
    // Realtime sends only changes, so the current rows are read once on join.
    const load = async () => {
      const { data, error } = await supabase
        .from("separations")
        .select(
          "id, youtube_url, title, stems, status, error, bpm, stem_keys, created_at",
        )
        .is("hidden_at", null)
        .gt("created_at", new Date(Date.now() - DAY_MS).toISOString())
        .order("created_at", { ascending: false });
      // A read finishing after cleanup belongs to the previous user.
      if (!active) {
        return;
      }
      setIsError(!!error);
      if (!error) {
        setSeparations(data as Separation[]);
      }
    };

    // shortcut: a row that turns 24 h old while the page is open stays until it changes or the page reloads.
    // shortcut: a change that lands while load() is in flight can be lost until that row changes again.
    // A fresh name per mount: channel() hands back an existing channel by name,
    // even one still leaving after a remount (React StrictMode does this in dev).
    const channel = supabase
      .channel(`separations:${userId}:${Math.random()}`, {
        // SUBSCRIBED waits until changes are streaming, so none fall between load() and the stream.
        config: { postgres_changes_options: { wait: true } },
      })
      .on<SeparationRow>(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "separations",
          filter: `user_id=eq.${userId}`,
        },
        (change) => setSeparations((rows) => rows && applyChange(rows, change)),
      )
      // Also fires after a reconnect: Realtime doesn't replay what it missed, so the rows are read again.
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          void load();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          // With wait, load() never runs on a failed join; show the error instead of loading forever.
          setIsError(true);
        }
      });

    return () => {
      active = false;
      // Another account signing in must not see this one's rows.
      setSeparations(undefined);
      setIsError(false);
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  return { separations, isError };
};
