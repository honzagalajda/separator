import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { describe, expect, test } from "vitest";
import type { Separation } from "@/types/separation";
import { applyChange } from "./use-separations";

type Row = Separation & { hidden_at: string | null };
type Change = RealtimePostgresChangesPayload<Row>;

const base = {
  schema: "public",
  table: "separations",
  commit_timestamp: "",
  errors: [],
};

const row = (id: string, status: Separation["status"] = "queued"): Row => ({
  id,
  youtube_url: "https://youtu.be/x",
  title: null,
  stems: [],
  status,
  error: null,
  bpm: null,
  stem_keys: null,
  created_at: new Date().toISOString(),
  hidden_at: null,
});

const change = (eventType: "INSERT" | "UPDATE", changed: Row) =>
  ({ ...base, eventType, new: changed, old: {} }) as Change;

describe("applyChange", () => {
  test("puts an inserted row first", () => {
    expect(
      applyChange([row("a")], change("INSERT", row("b"))).map((r) => r.id),
    ).toEqual(["b", "a"]);
  });

  test("replaces an updated row in place", () => {
    const rows = applyChange(
      [row("a"), row("b")],
      change("UPDATE", row("b", "done")),
    );
    expect(rows.map((r) => [r.id, r.status])).toEqual([
      ["a", "queued"],
      ["b", "done"],
    ]);
  });

  test("drops a row once it's hidden", () => {
    const hidden = { ...row("a"), hidden_at: new Date().toISOString() };
    expect(applyChange([row("a")], change("UPDATE", hidden))).toEqual([]);
  });

  test("drops a row older than 24 h instead of adding it", () => {
    const old = { ...row("a"), created_at: "2020-01-01T00:00:00Z" };
    expect(applyChange([], change("UPDATE", old))).toEqual([]);
  });

  test("drops a deleted row", () => {
    const deleted: Change = {
      ...base,
      eventType: "DELETE",
      new: {},
      old: { id: "a" },
    };
    expect(applyChange([row("a")], deleted)).toEqual([]);
  });
});
