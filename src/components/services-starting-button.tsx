import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type Props = { services: { label: string; up: boolean }[] };

export const ServicesStartingButton = ({ services }: Props) => (
  <Popover>
    <PopoverTrigger
      openOnHover
      render={
        // aria-disabled, not disabled: a disabled button gets no hover or tap, so the card couldn't open.
        <Button
          type="button"
          aria-disabled
          className="h-12 w-full text-base font-semibold opacity-50"
        />
      }
    >
      <Spinner aria-hidden />
      Starting up
    </PopoverTrigger>
    <PopoverContent side="top">
      <PopoverHeader>
        <PopoverTitle>Starting up</PopoverTitle>
        <PopoverDescription>
          Servers are asleep. They will wake up in a minute 🥱
        </PopoverDescription>
      </PopoverHeader>
      <ul className="flex flex-col gap-1.5 text-sm">
        {services.map(({ label, up }) => {
          const Icon = up ? CircleCheck : Spinner;
          return (
            <li
              key={label}
              className={cn(
                "flex items-center gap-2 text-muted-foreground transition-colors",
                up && "text-chart-1",
              )}
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              {label}
              <span className="sr-only">{up ? ", ready" : ", starting"}</span>
            </li>
          );
        })}
      </ul>
    </PopoverContent>
  </Popover>
);
