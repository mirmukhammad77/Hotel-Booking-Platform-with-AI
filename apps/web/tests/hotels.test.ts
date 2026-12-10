import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyFilters } from "../src/features/hotels/model/types.ts";
import {
  filterQuery,
  readFilters,
  validateFilters,
} from "../src/features/hotels/model/filters.ts";
import {
  currencyDigits,
  formatMoney,
  toMinorUnits,
} from "../src/features/hotels/model/money.ts";
import {
  hotelPayload,
  roomPayload,
  validateHotel,
  validateRoom,
} from "../src/features/hotels/model/validation.ts";
import { ApiError, getJson } from "../src/shared/api/http.ts";

test("search filters round trip without forwarding unknown or management parameters", () => {
  const filters = readFilters(
    "?city=New+York&guests=4&page=2&limit=18&sort=price_asc&created=1&ownerId=secret",
  );
  const query = new URLSearchParams(filterQuery(filters));
  assert.equal(query.get("city"), "New York");
  assert.equal(query.get("page"), "2");
  assert.equal(query.get("limit"), "18");
  assert.equal(query.has("created"), false);
  assert.equal(query.has("ownerId"), false);
  assert.deepEqual(validateFilters(filters), {});
  assert.deepEqual(readFilters(""), emptyFilters);
});

test("hotel detail queries forward only filters accepted by the detail endpoint", () => {
  const query = new URLSearchParams(
    filterQuery(
      {
        ...emptyFilters,
        city: "Tashkent",
        stars: "5",
        page: "3",
        guests: "2",
        checkIn: "2035-01-10",
        checkOut: "2035-01-13",
        minPriceMinor: "0",
      },
      true,
    ),
  );
  assert.deepEqual([...query.keys()].sort(), [
    "checkIn",
    "checkOut",
    "guests",
    "minPriceMinor",
  ]);
  assert.equal(query.get("minPriceMinor"), "0");
});

test("availability requires paired calendar dates and strictly later checkout", () => {
  assert.ok(
    validateFilters({ ...emptyFilters, checkIn: "2035-01-10" }).checkOut,
  );
  assert.ok(
    validateFilters({ ...emptyFilters, checkOut: "2035-01-13" }).checkIn,
  );
  assert.ok(
    validateFilters({
      ...emptyFilters,
      checkIn: "2035-01-10",
      checkOut: "2035-01-10",
    }).checkOut,
  );
  assert.ok(
    validateFilters({
      ...emptyFilters,
      checkIn: "2035-02-30",
      checkOut: "2035-03-05",
    }).checkIn,
  );
  assert.deepEqual(
    validateFilters({
      ...emptyFilters,
      checkIn: "2036-02-29",
      checkOut: "2036-03-01",
    }),
    {},
  );
});

test("query validation enforces API integer limits, budgets, and sort values", () => {
  assert.ok(validateFilters({ ...emptyFilters, guests: "0" }).guests);
  assert.ok(validateFilters({ ...emptyFilters, stars: "6" }).stars);
  assert.ok(
    validateFilters({ ...emptyFilters, minPriceMinor: "0.1" }).minPriceMinor,
  );
  assert.ok(
    validateFilters({
      ...emptyFilters,
      minPriceMinor: "200",
      maxPriceMinor: "100",
    }).maxPriceMinor,
  );
  assert.ok(
    validateFilters({ ...emptyFilters, maxPriceMinor: "2147483648" })
      .maxPriceMinor,
  );
  assert.ok(
    validateFilters({
      ...emptyFilters,
      page: "0",
      limit: "101",
      sort: "unknown",
    }).sort,
  );
  assert.deepEqual(
    validateFilters({
      ...emptyFilters,
      minPriceMinor: "0",
      maxPriceMinor: "2147483647",
    }),
    {},
  );
});

test("currency conversion is exact for two, zero, and three decimal currencies", () => {
  assert.equal(currencyDigits("UZS"), 2);
  assert.equal(toMinorUnits("500000.25", "UZS"), 50000025);
  assert.equal(toMinorUnits("0.29", "USD"), 29);
  assert.equal(toMinorUnits("2500", "JPY"), 2500);
  assert.equal(toMinorUnits("12.345", "KWD"), 12345);
  assert.equal(toMinorUnits("12.34", "KWD"), 12340);
  assert.equal(toMinorUnits("12.1", "JPY"), null);
  assert.equal(toMinorUnits("0", "USD"), null);
  assert.equal(toMinorUnits("0.001", "USD"), null);
  assert.equal(toMinorUnits("21474836.47", "USD"), 2147483647);
  assert.equal(toMinorUnits("21474836.48", "USD"), null);
  assert.match(formatMoney(50000000, "UZS"), /500,000/);
});

const hotel = {
  ownerId: "a1000000-0000-4000-8000-000000000001",
  name: " Garden House ",
  description: " A peaceful stay. ",
  city: " Tashkent ",
  address: " 10 Garden Street ",
  stars: "4",
  photoUrls: "https://example.com/hotel.jpg\n\nhttps://example.com/pool.jpg",
  amenities: " Wi-Fi\nPool ",
  currency: "UZS",
  timeZone: "Asia/Tashkent",
  checkInTime: "14:00",
};

test("hotel creation matches DTO types, trims text, and serializes lists", () => {
  assert.deepEqual(validateHotel(hotel), {});
  const payload = hotelPayload(hotel);
  assert.equal(payload.name, "Garden House");
  assert.equal(payload.city, "Tashkent");
  assert.equal(payload.stars, 4);
  assert.deepEqual(payload.amenities, ["Wi-Fi", "Pool"]);
  assert.equal(payload.photoUrls.length, 2);
  assert.equal(payload.checkInTime, "14:00");
  assert.ok(validateHotel({ ...hotel, ownerId: "not-an-id" }).ownerId);
  assert.ok(validateHotel({ ...hotel, timeZone: "Not/AZone" }).timeZone);
  assert.ok(validateHotel({ ...hotel, currency: "usd" }).currency);
  assert.ok(
    validateHotel({ ...hotel, photoUrls: "javascript:alert(1)" }).photoUrls,
  );
  assert.ok(
    validateHotel({ ...hotel, checkInTime: "24:00", name: " " }).checkInTime,
  );
});

test("room creation converts major currency amounts and rejects fractional inventory", () => {
  const values = {
    name: " Deluxe ",
    capacity: "2",
    areaSqm: "24.50",
    nightlyRate: "500000",
    totalUnits: "10",
  };
  assert.deepEqual(validateRoom(values, "UZS"), {});
  assert.deepEqual(roomPayload(values, "UZS"), {
    name: "Deluxe",
    capacity: 2,
    areaSqm: 24.5,
    nightlyPriceMinor: 50000000,
    totalUnits: 10,
  });
  const errors = validateRoom(
    {
      ...values,
      capacity: "1.5",
      areaSqm: "24.555",
      totalUnits: "0",
      nightlyRate: "0",
    },
    "UZS",
  );
  assert.ok(errors.capacity);
  assert.ok(errors.areaSqm);
  assert.ok(errors.totalUnits);
  assert.ok(errors.nightlyRate);
});

test("GET transport preserves query encoding and reports missing hotels", async (context) => {
  const mock = context.mock.method(globalThis, "fetch");
  mock.mock.mockImplementationOnce(async (url, options) => {
    assert.equal(url, "/api/hotels?city=New+York&page=2");
    assert.equal(options?.method, "GET");
    assert.equal(options?.body, undefined);
    assert.equal(new Headers(options?.headers).has("Content-Type"), false);
    return Response.json({
      data: [],
      meta: { page: 2, total: 0, limit: 9, totalPages: 0 },
    });
  });
  await getJson("/api", "/hotels?city=New+York&page=2");
  mock.mock.mockImplementationOnce(async () =>
    Response.json({ message: "Hotel not found" }, { status: 404 }),
  );
  await assert.rejects(
    getJson("/api", "/hotels/missing"),
    (error) =>
      error instanceof ApiError &&
      error.status === 404 &&
      error.message === "Hotel not found",
  );
});
