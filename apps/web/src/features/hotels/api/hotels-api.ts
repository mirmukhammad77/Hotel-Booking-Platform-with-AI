import { ApiError, getJson, postJson } from "@/shared/api/http";
import type {
  CreateHotelInput,
  CreateRoomInput,
  Hotel,
  HotelList,
  HotelRecord,
  CreatedRoom,
} from "../model/types";

const baseUrl = import.meta.env.VITE_API_BASE_URL || "/api";
const invalid = () =>
  new ApiError(
    "The server returned an unexpected response. Please try again.",
    502,
  );

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}
function isHotelRecord(value: unknown): value is HotelRecord {
  return (
    isRecord(value) &&
    [
      "id",
      "ownerId",
      "name",
      "description",
      "city",
      "address",
      "currency",
      "timeZone",
      "checkInTime",
      "createdAt",
    ].every((key) => typeof value[key] === "string") &&
    typeof value.stars === "number" &&
    Array.isArray(value.photoUrls) &&
    value.photoUrls.every((item) => typeof item === "string") &&
    Array.isArray(value.amenities) &&
    value.amenities.every((item) => typeof item === "string")
  );
}
function isRoom(value: unknown): value is CreatedRoom {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.hotelId === "string" &&
    typeof value.name === "string" &&
    ["capacity", "nightlyPriceMinor", "totalUnits"].every(
      (key) => typeof value[key] === "number",
    ) &&
    (typeof value.areaSqm === "string" || typeof value.areaSqm === "number")
  );
}
function isHotel(value: unknown): value is Hotel {
  if (!isRecord(value)) return false;
  const { roomTypes, minNightlyPriceMinor } = value;
  return (
    isHotelRecord(value) &&
    Array.isArray(roomTypes) &&
    roomTypes.every(
      (room) =>
        isRecord(room) &&
        typeof room.availableUnits === "number" &&
        isRoom(room),
    ) &&
    (minNightlyPriceMinor === null || typeof minNightlyPriceMinor === "number")
  );
}

export async function listHotels(
  query: string,
  signal: AbortSignal,
): Promise<HotelList> {
  const value = await getJson(
    baseUrl,
    `/hotels${query ? `?${query}` : ""}`,
    signal,
  );
  if (
    !isRecord(value) ||
    !Array.isArray(value.data) ||
    !value.data.every(isHotel) ||
    !isRecord(value.meta) ||
    !["page", "limit", "total", "totalPages"].every(
      (key) => typeof (value.meta as Record<string, unknown>)[key] === "number",
    )
  )
    throw invalid();
  return value as HotelList;
}
export async function getHotel(
  id: string,
  query: string,
  signal: AbortSignal,
): Promise<Hotel> {
  const value = await getJson(
    baseUrl,
    `/hotels/${encodeURIComponent(id)}${query ? `?${query}` : ""}`,
    signal,
  );
  if (!isHotel(value)) throw invalid();
  return value;
}
export async function createHotel(
  input: CreateHotelInput,
  signal: AbortSignal,
): Promise<HotelRecord> {
  const value = await postJson(baseUrl, "/hotels", input, signal);
  if (!isHotelRecord(value)) throw invalid();
  return value;
}
export async function createRoom(
  hotelId: string,
  input: CreateRoomInput,
  signal: AbortSignal,
): Promise<CreatedRoom> {
  const value = await postJson(
    baseUrl,
    `/hotels/${encodeURIComponent(hotelId)}/room-types`,
    input,
    signal,
  );
  if (!isRoom(value)) throw invalid();
  return value;
}
