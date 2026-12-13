import { useMutation } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import api from "@/api";
import type { Separation } from "@/types/separation";
import { DestructiveConfirmModal } from "@/components/modals/destructive-confirm";
import { StemRow } from "@/components/stem-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { STEMS } from "@/constants/stems";
import { MONTHLY_LIMIT } from "@/constants/usage";
import { cn } from "@/lib/utils";
import { useModalsStore } from "@/hooks/use-modals-store";

const STATUS_LABELS: Record<Separation["status"], string> = {
  queued: "Queued",
  downloading: "Downloading",
  separating: "Separating",
  done: "Done",
  failed: "Failed",
};

type StatusBadgeProps = { status: Separation["status"] };

const StatusBadge = ({ status }: StatusBadgeProps) => {
  if (status === "done") {
    return (
      <Badge className="bg-chart-2/15 text-chart-1">{STATUS_LABELS.done}</Badge>
    );
  }
  if (status === "failed") {
    return <Badge variant="destructive">{STATUS_LABELS.failed}</Badge>;
  }
  return (
    <Badge variant="secondary">
      <Spinner aria-hidden className="motion-reduce:animate-none" />
      {STATUS_LABELS[status]}
    </Badge>
  );
};

type Props = {
  separation: Separation;
};

export const ResultCard = ({ separation }: Props) => {
  const showModal = useModalsStore((s) => s.show);
  const hideMutation = useMutation(api.supabase.mutations.hideSeparation);
  const { id, title, youtube_url, status, error, bpm, stem_keys } = separation;
  const name = title ?? youtube_url.replace(/^https?:\/\//, "");
  const stems = STEMS.filter((stem) => separation.stems.includes(stem.id));

  const confirmRemove = () =>
    void showModal(DestructiveConfirmModal, {
      title: `Remove “${name}”?`,
      description: `It disappears from your list. It still counts toward your ${MONTHLY_LIMIT} separations this month.`,
      confirmLabel: "Remove",
      onConfirm: () => hideMutation.mutate(id),
    });

  return (
    <Card className="gap-0 px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <p
            className={cn(
              "font-semibold wrap-anywhere",
              !title && "truncate font-medium text-muted-foreground",
            )}
          >
            {name}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <StatusBadge status={status} />
            {status === "done" ? (
              bpm !== null && <span>{Math.round(bpm)} BPM</span>
            ) : (
              <span>{stems.map((stem) => stem.label).join(" · ")}</span>
            )}
          </div>
          {status === "failed" && (
            <p className="text-sm text-destructive">
              {error ?? "Something went wrong. Try again."}
            </p>
          )}
          {hideMutation.isError && (
            <p className="text-sm text-destructive">
              Couldn’t remove it. Try again.
            </p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Remove ${name}`}
          className="-mt-1 -mr-2 size-11 shrink-0 text-muted-foreground sm:size-9"
          onClick={confirmRemove}
        >
          <Trash2Icon />
        </Button>
      </div>

      {status === "done" && (
        <ul className="mt-3 divide-y border-t">
          {stems.map((stem) => (
            <StemRow
              key={stem.id}
              separationId={id}
              stem={stem.id}
              label={stem.label}
              songKey={stem_keys?.[stem.id] ?? null}
              fileName={`${title ?? "Separator"} - ${stem.label}.flac`}
            />
          ))}
        </ul>
      )}
    </Card>
  );
};
