import type {
  CreateHotelInput,
  CreateRoomInput,
  Errors,
  HotelValues,
  RoomValues,
} from "./types.ts";
import { currencyDigits, toMinorUnits } from "./money.ts";

export const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
export const lines = (value: string) =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
const currencies = new Set(Intl.supportedValuesOf("currency"));

export function validateHotel(values: HotelValues): Errors<HotelValues> {
  const errors: Errors<HotelValues> = {};
  for (const key of ["name", "description", "city", "address"] as const)
    if (!values[key].trim()) errors[key] = "This field is required.";
  if (!isUuid(values.ownerId.trim()))
    errors.ownerId = "Enter an existing user's UUID.";
  if (!/^[1-5]$/.test(values.stars))
    errors.stars = "Choose a rating from 1 to 5 stars.";
  if (!currencies.has(values.currency))
    errors.currency = "Choose a valid three-letter currency code.";
  try {
    new Intl.DateTimeFormat("en", {
      timeZone: values.timeZone.trim(),
    }).format();
  } catch {
    errors.timeZone = "Enter a valid timezone, such as Asia/Tashkent.";
  }
  if (!values.timeZone.trim()) errors.timeZone = "Timezone is required.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.checkInTime))
    errors.checkInTime = "Enter a time in HH:mm format.";
  if (
    lines(values.photoUrls).some((value) => {
      try {
        const url = new URL(value);
        return (
          !["http:", "https:"].includes(url.protocol) ||
          !url.hostname.includes(".")
        );
      } catch {
        return true;
      }
    })
  )
    errors.photoUrls = "Enter one complete http or https image URL per line.";
  return errors;
}

export function hotelPayload(values: HotelValues): CreateHotelInput {
  return {
    ownerId: values.ownerId.trim(),
    name: values.name.trim(),
    description: values.description.trim(),
    city: values.city.trim(),
    address: values.address.trim(),
    stars: Number(values.stars),
    photoUrls: lines(values.photoUrls),
    amenities: lines(values.amenities),
    currency: values.currency,
    timeZone: values.timeZone.trim(),
    checkInTime: values.checkInTime,
  };
}

export function validateRoom(
  values: RoomValues,
  currency: string,
): Errors<RoomValues> {
  const errors: Errors<RoomValues> = {};
  if (!values.name.trim()) errors.name = "Enter a room-type name.";
  for (const key of ["capacity", "totalUnits"] as const)
    if (
      !/^\d+$/.test(values[key]) ||
      Number(values[key]) < 1 ||
      Number(values[key]) > 2147483647
    )
      errors[key] = "Enter a positive whole number, up to 2,147,483,647.";
  if (
    !/^\d+(\.\d{1,2})?$/.test(values.areaSqm) ||
    Number(values.areaSqm) < 0.01 ||
    Number(values.areaSqm) > 9999.99
  )
    errors.areaSqm = "Enter 0.01–9,999.99 m², with up to 2 decimal places.";
  if (toMinorUnits(values.nightlyRate, currency) === null)
    errors.nightlyRate = `Enter a positive rate with up to ${currencyDigits(currency)} decimal places, within the supported price range.`;
  return errors;
}

export function roomPayload(
  values: RoomValues,
  currency: string,
): CreateRoomInput {
  const price = toMinorUnits(values.nightlyRate, currency);
  if (price === null) throw new Error("Invalid nightly rate.");
  return {
    name: values.name.trim(),
    capacity: Number(values.capacity),
    areaSqm: Number(values.areaSqm),
    totalUnits: Number(values.totalUnits),
    nightlyPriceMinor: price,
  };
}
