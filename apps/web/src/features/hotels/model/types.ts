export type HotelRecord = {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  city: string;
  address: string;
  stars: number;
  photoUrls: string[];
  amenities: string[];
  currency: string;
  timeZone: string;
  checkInTime: string;
  createdAt: string;
};

export type RoomType = {
  id: string;
  hotelId: string;
  name: string;
  capacity: number;
  areaSqm: string | number;
  nightlyPriceMinor: number;
  totalUnits: number;
  availableUnits: number;
};

export type Hotel = HotelRecord & {
  roomTypes: RoomType[];
  minNightlyPriceMinor: number | null;
};
export type CreatedRoom = Omit<RoomType, "availableUnits">;
export type HotelList = {
  data: Hotel[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};
export type CreateHotelInput = Omit<HotelRecord, "id" | "createdAt">;
export type CreateRoomInput = Pick<
  RoomType,
  "name" | "capacity" | "areaSqm" | "nightlyPriceMinor" | "totalUnits"
> & { areaSqm: number };

export const hotelSorts = [
  ["newest", "Newest first"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
  ["stars_desc", "Stars: high to low"],
  ["stars_asc", "Stars: low to high"],
  ["name_asc", "Name: A–Z"],
  ["name_desc", "Name: Z–A"],
] as const;

export type HotelFilters = {
  city: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  stars: string;
  minPriceMinor: string;
  maxPriceMinor: string;
  sort: string;
  page: string;
  limit: string;
};
export type Errors<T> = Partial<Record<keyof T, string>>;

export const emptyFilters: HotelFilters = {
  city: "",
  checkIn: "",
  checkOut: "",
  guests: "",
  stars: "",
  minPriceMinor: "",
  maxPriceMinor: "",
  sort: "newest",
  page: "1",
  limit: "9",
};

export type HotelValues = {
  ownerId: string;
  name: string;
  description: string;
  city: string;
  address: string;
  stars: string;
  photoUrls: string;
  amenities: string;
  currency: string;
  timeZone: string;
  checkInTime: string;
};
export type RoomValues = {
  name: string;
  capacity: string;
  areaSqm: string;
  nightlyRate: string;
  totalUnits: string;
};
