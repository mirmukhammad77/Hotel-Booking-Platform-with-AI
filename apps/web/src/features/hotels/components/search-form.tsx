import { useState } from "react";
import type { SubmitEvent } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { validateFilters } from "../model/filters";
import { hotelSorts } from "../model/types";
import type { Errors, HotelFilters } from "../model/types";

export function SearchForm({
  initial,
  onSearch,
  details = false,
}: {
  initial: HotelFilters;
  onSearch: (filters: HotelFilters) => void;
  details?: boolean;
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors<HotelFilters>>({});
  const update = (key: keyof HotelFilters, value: string) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };
  const input = (
    key: keyof HotelFilters,
    label: string,
    type = "text",
    placeholder?: string,
    min?: number,
  ) => (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={`search-${key}`} className="text-xs">
        {label}
      </Label>
      <Input
        id={`search-${key}`}
        name={key}
        type={type}
        placeholder={placeholder}
        min={min}
        max={type === "number" ? 2147483647 : undefined}
        step={type === "number" ? 1 : undefined}
        value={values[key]}
        onChange={(event) => update(key, event.target.value)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `error-${key}` : undefined}
        className="h-11 bg-card"
      />
      {errors[key] && (
        <p id={`error-${key}`} className="text-xs text-destructive">
          {errors[key]}
        </p>
      )}
    </div>
  );
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextValues = { ...values, city: values.city.trim(), page: "1" };
    const nextErrors = validateFilters(nextValues, details);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      (
        document.getElementById(
          `search-${Object.keys(nextErrors)[0]}`,
        ) as HTMLElement | null
      )?.focus();
      return;
    }
    onSearch(nextValues);
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-xl border bg-card p-5 shadow-sm sm:p-6"
      aria-label={details ? "Check room availability" : "Search hotels"}
    >
      <div
        className={`grid items-start gap-4 sm:grid-cols-2 ${details ? "xl:grid-cols-[1fr_1fr_1fr_auto]" : "lg:grid-cols-[1.3fr_1fr_1fr_.7fr_auto]"}`}
      >
        {!details && input("city", "Where to?", "text", "Any destination")}
        {input("checkIn", "Check-in", "date")}
        {input("checkOut", "Check-out", "date")}
        {input("guests", "Guests per room", "number", "Any", 1)}
        <Button type="submit" className="h-11 self-start sm:mt-6">
          <Search className="size-4" />
          {details ? "Check availability" : "Find a stay"}
        </Button>
      </div>
      <details
        className="group mt-5 border-t pt-4"
        open={Boolean(
          initial.stars ||
          initial.minPriceMinor ||
          initial.maxPriceMinor ||
          Object.keys(errors).some((key) =>
            [
              "sort",
              "limit",
              "stars",
              "minPriceMinor",
              "maxPriceMinor",
            ].includes(key),
          ),
        )}
      >
        <summary className="flex w-fit cursor-pointer list-none items-center gap-2 text-xs font-medium text-muted-foreground">
          <SlidersHorizontal className="size-3.5" />
          Fine-tune your stay
          <span className="text-primary group-open:hidden">+</span>
        </summary>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {!details && (
            <div className="space-y-2">
              <Label htmlFor="search-stars" className="text-xs">
                Hotel star rating
              </Label>
              <NativeSelect
                id="search-stars"
                name="stars"
                value={values.stars}
                onChange={(event) => update("stars", event.target.value)}
                className="w-full [&>select]:h-11"
              >
                <option value="">Any rating</option>
                {[5, 4, 3, 2, 1].map((stars) => (
                  <option key={stars} value={stars}>
                    {stars} star{stars !== 1 ? "s" : ""}
                  </option>
                ))}
              </NativeSelect>
            </div>
          )}
          {input(
            "minPriceMinor",
            "Minimum nightly price (minor units)",
            "number",
            "No minimum",
            0,
          )}
          {input(
            "maxPriceMinor",
            "Maximum nightly price (minor units)",
            "number",
            "No maximum",
            0,
          )}
          {!details && (
            <>
              <div className="space-y-2">
                <Label htmlFor="search-sort" className="text-xs">
                  Sort stays
                </Label>
                <NativeSelect
                  id="search-sort"
                  name="sort"
                  value={values.sort}
                  onChange={(event) => update("sort", event.target.value)}
                  className="w-full [&>select]:h-11"
                >
                  {hotelSorts.map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor="search-limit" className="text-xs">
                  Stays per page
                </Label>
                <NativeSelect
                  id="search-limit"
                  name="limit"
                  value={values.limit}
                  onChange={(event) => update("limit", event.target.value)}
                  className="w-full [&>select]:h-11"
                >
                  {[
                    ...new Set(
                      [9, 18, 36, 100, Number(values.limit)].filter(
                        (limit) =>
                          Number.isInteger(limit) && limit >= 1 && limit <= 100,
                      ),
                    ),
                  ]
                    .sort((a, b) => a - b)
                    .map((limit) => (
                      <option key={limit} value={limit}>
                        {limit}
                      </option>
                    ))}
                </NativeSelect>
              </div>
            </>
          )}
        </div>
        <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
          Budget filters use each property's currency in minor units. For UZS
          and USD, 100 minor units = 1 currency unit. Prices across different
          currencies are not converted.
        </p>
        {Object.entries(errors)
          .filter(([key]) => ["sort", "stars", "limit", "page"].includes(key))
          .map(([key, error]) => (
            <p key={key} role="alert" className="mt-2 text-xs text-destructive">
              {error}
            </p>
          ))}
      </details>
    </form>
  );
}
