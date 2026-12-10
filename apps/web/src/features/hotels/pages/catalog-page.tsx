import { useCallback, useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useResource } from "@/shared/hooks/use-resource";
import { navigate } from "@/shared/routing/navigation";
import { listHotels } from "../api/hotels-api";
import { HotelCard } from "../components/hotel-card";
import {
  EmptyHotels,
  HotelSkeleton,
  ResourceError,
} from "../components/resource-state";
import { SearchForm } from "../components/search-form";
import { filterQuery, readFilters, validateFilters } from "../model/filters";

export function CatalogPage({ search }: { search: string }) {
  const [resetVersion, setResetVersion] = useState(0);
  const reset = () => {
    setResetVersion((value) => value + 1);
    navigate("/hotels");
  };
  const filters = readFilters(search);
  const query = filterQuery(filters);
  const detailQuery = filterQuery(filters, true);
  const load = useCallback(
    (signal: AbortSignal) => {
      const errors = validateFilters(readFilters(search));
      if (Object.keys(errors).length)
        return Promise.reject(
          new Error(
            "Some search filters are invalid. Update your search or reset it to continue.",
          ),
        );
      return listHotels(query, signal);
    },
    [search, query],
  );
  const { data, error, loading, retry } = useResource(load);
  const goToPage = (page: number) =>
    navigate(`/hotels?${filterQuery({ ...filters, page: String(page) })}`);
  return (
    <>
      <div className="mb-9 flex items-end justify-between gap-8">
        <div>
          <p className="mb-3 text-[10px] font-semibold tracking-[2px] text-primary/70">
            SOMEWHERE THAT FEELS LIKE YOU
          </p>
          <h1 className="max-w-2xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Find your kind
            <br className="sm:hidden" /> of{" "}
            <em className="text-primary">somewhere.</em>
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Thoughtful stays. A change of scenery. A little room to unwind.
          </p>
        </div>
        <Sparkles
          strokeWidth={1}
          className="mb-2 hidden size-16 text-primary/35 sm:block"
        />
      </div>
      <SearchForm
        key={`${search}-${resetVersion}`}
        initial={filters}
        onSearch={(next) => navigate(`/hotels?${filterQuery(next)}`)}
      />
      <section className="mt-10" aria-label="Hotel results" aria-busy={loading}>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl">
              {filters.city || "A world of beautiful stays"}
            </h2>
            <p
              className="mt-1 text-xs text-muted-foreground"
              aria-live="polite"
            >
              {loading
                ? "Finding your next escape…"
                : data
                  ? `${data.meta.total} stay${data.meta.total === 1 ? "" : "s"} to discover${filters.checkIn && filters.checkOut ? ` · ${filters.checkIn} — ${filters.checkOut}` : " · Choose dates to check availability"}`
                  : "Update your search to explore"}
            </p>
          </div>
          <Button variant="ghost" onClick={reset}>
            Reset search
          </Button>
        </div>
        {loading ? (
          <HotelSkeleton />
        ) : error ? (
          <ResourceError message={error} retry={retry} />
        ) : data && data.data.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} query={detailQuery} />
            ))}
          </div>
        ) : (
          <EmptyHotels onReset={reset} />
        )}
        {data && data.meta.totalPages > 1 && (
          <nav
            aria-label="Results pages"
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <Button
              variant="outline"
              disabled={Number(filters.page) <= 1 || loading}
              onClick={() => goToPage(Number(filters.page) - 1)}
            >
              <ArrowLeft className="size-4" />
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {data.meta.page} of {data.meta.totalPages}
            </span>
            <Button
              variant="outline"
              disabled={Number(filters.page) >= data.meta.totalPages || loading}
              onClick={() => goToPage(Number(filters.page) + 1)}
            >
              Next
              <ArrowRight className="size-4" />
            </Button>
          </nav>
        )}
      </section>
    </>
  );
}
