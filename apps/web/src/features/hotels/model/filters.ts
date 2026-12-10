import { emptyFilters, hotelSorts } from "./types.ts";
import type { Errors, HotelFilters } from "./types.ts";

const roomKeys = [
  "checkIn",
  "checkOut",
  "guests",
  "minPriceMinor",
  "maxPriceMinor",
] as const;

export function readFilters(search: string): HotelFilters {
  const params = new URLSearchParams(search);
  return Object.fromEntries(
    Object.entries(emptyFilters).map(([key, value]) => [
      key,
      params.get(key) ?? value,
    ]),
  ) as HotelFilters;
}

export function filterQuery(filters: HotelFilters, details = false) {
  const keys = details
    ? roomKeys
    : (Object.keys(emptyFilters) as (keyof HotelFilters)[]);
  const params = new URLSearchParams();
  for (const key of keys)
    if (filters[key].trim()) params.set(key, filters[key].trim());
  return params.toString();
}

export function validateFilters(
  values: HotelFilters,
  details = false,
): Errors<HotelFilters> {
  const errors: Errors<HotelFilters> = {};
  for (const key of ["checkIn", "checkOut"] as const) {
    const value = values[key];
    if (
      value &&
      (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(Date.parse(value)) ||
        new Date(value).toISOString().slice(0, 10) !== value)
    )
      errors[key] = "Choose a valid date.";
  }
  if (values.checkIn && !values.checkOut)
    errors.checkOut = "Choose a checkout date.";
  if (values.checkOut && !values.checkIn)
    errors.checkIn = "Choose a check-in date.";
  if (values.checkIn && values.checkOut && values.checkOut <= values.checkIn)
    errors.checkOut = "Checkout must be after check-in.";
  const integer = (key: keyof HotelFilters, min: number, max: number) => {
    if (
      values[key] &&
      (!/^\d+$/.test(values[key]) ||
        Number(values[key]) < min ||
        Number(values[key]) > max)
    )
      errors[key] =
        `Enter a whole number from ${min} to ${max.toLocaleString("en")}.`;
  };
  integer("guests", 1, 2147483647);
  integer("minPriceMinor", 0, 2147483647);
  integer("maxPriceMinor", 0, 2147483647);
  if (
    values.minPriceMinor &&
    values.maxPriceMinor &&
    Number(values.minPriceMinor) > Number(values.maxPriceMinor)
  )
    errors.maxPriceMinor = "Maximum price must be at least the minimum.";
  if (!details) {
    integer("stars", 1, 5);
    integer("page", 1, 2147483647);
    integer("limit", 1, 100);
    if (!values.page) errors.page = "Choose a page.";
    if (!values.limit) errors.limit = "Choose a page size.";
    if (!hotelSorts.some(([sort]) => sort === values.sort))
      errors.sort = "Choose a valid sort order.";
  }
  return errors;
}
