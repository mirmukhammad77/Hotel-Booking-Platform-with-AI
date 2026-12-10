import { SearchX } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function ResourceError({
  message,
  retry,
}: {
  message: string;
  retry: () => void;
}) {
  return (
    <Alert variant="destructive" className="my-7 bg-destructive/5">
      <AlertDescription>
        <p>{message}</p>
        <Button variant="outline" className="mt-3" onClick={retry}>
          Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
}

export function HotelSkeleton({ detail = false }: { detail?: boolean }) {
  return (
    <div
      role="status"
      aria-label="Loading hotels"
      className={
        detail ? "space-y-6" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {Array.from({ length: detail ? 1 : 6 }, (_, index) => (
        <div key={index} className="space-y-4">
          <Skeleton
            className={
              detail
                ? "h-80 w-full rounded-xl"
                : "aspect-[4/3] w-full rounded-xl"
            }
          />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function EmptyHotels({ onReset }: { onReset: () => void }) {
  return (
    <div className="rounded-xl border border-dashed bg-card px-6 py-16 text-center">
      <SearchX className="mx-auto mb-5 size-9 text-primary/60" />
      <h2 className="font-serif text-3xl">A little more room to explore.</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        No stays match this search. Try another destination, different dates, or
        a wider budget.
      </p>
      <Button className="mt-6" variant="outline" onClick={onReset}>
        Reset search
      </Button>
    </div>
  );
}
