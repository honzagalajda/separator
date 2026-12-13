import { ResultCard } from "@/components/result-card";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSeparations } from "@/hooks/use-separations";
import { useSession } from "@/hooks/use-session";

export const ResultList = () => {
  const session = useSession();
  const { separations, isError } = useSeparations(session?.user.id);

  if (!session) {
    return null;
  }

  return (
    <section aria-labelledby="results-heading" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4 text-xs text-muted-foreground">
        <h2 id="results-heading" className="font-medium">
          Your separations
        </h2>
        <span>Kept for 24 hours</span>
      </div>

      {isError && (
        <p className="text-sm text-destructive">
          Couldn’t load your separations. Reload the page to try again.
        </p>
      )}
      {!separations && !isError && (
        <Card
          aria-busy="true"
          aria-label="Loading your separations"
          className="gap-3 px-5"
        >
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-4 w-1/3" />
        </Card>
      )}
      {separations?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nothing here yet. Paste a link above to start your first separation.
        </p>
      )}
      {separations?.map((row) => (
        <ResultCard key={row.id} separation={row} />
      ))}
    </section>
  );
};
