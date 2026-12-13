import { useMutation, useQuery } from "@tanstack/react-query";
import { ChevronDownIcon, LogOutIcon } from "lucide-react";
import api from "@/api";
import { SignInModal } from "@/components/modals/sign-in";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { MONTHLY_LIMIT } from "@/constants/usage";
import { useSession } from "@/hooks/use-session";
import { useModalsStore } from "@/hooks/use-modals-store";

type MonthlyUsageProps = { userId: string };

// Mounted only while the menu is open, so the count is fresh every time it opens.
const MonthlyUsage = ({ userId }: MonthlyUsageProps) => {
  const usageQuery = useQuery(api.supabase.queries.monthlyUsage(userId));

  return (
    <div className="flex flex-col gap-2 px-2 pt-2 pb-3">
      <p className="text-xs text-muted-foreground">This month</p>
      {usageQuery.isPending && <Skeleton className="h-5 w-40" />}
      {usageQuery.isError && (
        <p className="text-sm text-destructive">
          Couldn’t load this month’s count.
        </p>
      )}
      {usageQuery.isSuccess && (
        <p className="text-sm">
          <span className="font-semibold">{usageQuery.data.used}</span> of{" "}
          {MONTHLY_LIMIT} separations used
        </p>
      )}
      <Progress
        value={usageQuery.data?.used ?? 0}
        max={MONTHLY_LIMIT}
        aria-label="Separations used this month"
      />
      {usageQuery.isSuccess && (
        <p className="text-xs text-muted-foreground">
          Resets on{" "}
          {usageQuery.data.resetsOn.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            timeZone: "UTC",
          })}
        </p>
      )}
    </div>
  );
};

type AccountMenuProps = { email: string; userId: string };

const AccountMenu = ({ email, userId }: AccountMenuProps) => {
  const signOutMutation = useMutation(api.supabase.mutations.signOut);

  const handleSignOut = () => signOutMutation.mutate();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" className="h-9 max-w-[60vw] sm:max-w-72" />
        }
      >
        <span className="truncate">{email}</span>
        <ChevronDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <MonthlyUsage userId={userId} />
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const Header = () => {
  const session = useSession();
  const showModal = useModalsStore((s) => s.show);

  const handleSignIn = () => void showModal(SignInModal);

  return (
    <header className="sticky top-0 z-40 -mx-4 border-b border-border bg-background px-4">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4">
        <h1 className="text-lg font-semibold tracking-tight">Separator</h1>
        {session === undefined && <Skeleton className="h-9 w-24 rounded-2xl" />}
        {session === null && (
          <Button variant="ghost" className="h-9" onClick={handleSignIn}>
            Sign in
          </Button>
        )}
        {session && (
          <AccountMenu
            email={session.user.email ?? ""}
            userId={session.user.id}
          />
        )}
      </div>
    </header>
  );
};
