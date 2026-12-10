import { useCallback } from "react";
import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  Ruler,
  Star,
  Users,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useResource } from "@/shared/hooks/use-resource";
import { AppLink } from "@/shared/routing/app-link";
import { navigate } from "@/shared/routing/navigation";
import { getHotel } from "../api/hotels-api";
import { HotelImage } from "../components/hotel-image";
import { HotelSkeleton, ResourceError } from "../components/resource-state";
import { SearchForm } from "../components/search-form";
import { filterQuery, readFilters, validateFilters } from "../model/filters";
import { formatMoney } from "../model/money";
import { isUuid } from "../model/validation";

export function HotelPage({ id, search }: { id: string; search: string }) {
  const filters = readFilters(search);
  const query = filterQuery(filters, true);
  const load = useCallback(
    (signal: AbortSignal) => {
      if (!isUuid(id))
        return Promise.reject(
          new Error(
            "This hotel address is invalid. Return to Explore stays to choose a property.",
          ),
        );
      if (Object.keys(validateFilters(readFilters(search), true)).length)
        return Promise.reject(
          new Error(
            "The stay filters are invalid. Update the dates, guest count, or budget below.",
          ),
        );
      return getHotel(id, filterQuery(readFilters(search), true), signal);
    },
    [id, search],
  );
  const { data: hotel, error, loading, retry } = useResource(load);
  const dated = Boolean(filters.checkIn && filters.checkOut);
  const nights = dated
    ? Math.round(
        (Date.parse(filters.checkOut) - Date.parse(filters.checkIn)) / 86400000,
      )
    : 0;
  const params = new URLSearchParams(search);
  return (
    <>
      <AppLink
        className="mb-6 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"
        href={`/hotels${query ? `?${query}` : ""}`}
      >
        <ArrowLeft className="size-4" />
        Back to stays
      </AppLink>
      {params.has("created") && (
        <Alert className="mb-6 bg-secondary">
          <AlertDescription>
            Property created. Add your first room type to make it appear in
            hotel searches.
          </AlertDescription>
        </Alert>
      )}
      {params.has("roomCreated") && (
        <Alert className="mb-6 bg-secondary">
          <AlertDescription>
            Your room type has been added. Its inventory is now included in
            hotel searches.
          </AlertDescription>
        </Alert>
      )}
      {loading ? (
        <HotelSkeleton detail />
      ) : error ? (
        <ResourceError message={error} retry={retry} />
      ) : (
        hotel && (
          <>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p
                  className="mb-3 flex items-center gap-1 text-primary"
                  aria-label={`${hotel.stars}-star hotel`}
                >
                  {Array.from({ length: hotel.stars }, (_, index) => (
                    <Star key={index} className="size-3 fill-current" />
                  ))}
                </p>
                <h1 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
                  {hotel.name}
                </h1>
                <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0" />
                  {hotel.address}, {hotel.city}
                </p>
              </div>
              <Button
                variant="outline"
                render={<AppLink href={`/hotels/${id}/room-types/new`} />}
                nativeButton={false}
              >
                <Plus className="size-4" />
                Add a room type
              </Button>
            </div>
            <div className="mb-9 grid gap-3 sm:h-[400px] sm:grid-cols-[1.6fr_1fr]">
              <HotelImage
                src={hotel.photoUrls[0]}
                alt={hotel.name}
                className="aspect-[4/3] rounded-xl sm:aspect-auto sm:h-full"
              />
              <div className="hidden min-h-0 grid-rows-2 gap-3 sm:grid">
                <HotelImage
                  src={hotel.photoUrls[1] || hotel.photoUrls[0]}
                  alt={`${hotel.name} property view`}
                  className="min-h-0 rounded-xl"
                />
                <HotelImage
                  src={hotel.photoUrls[2] || hotel.photoUrls[0]}
                  alt={`${hotel.name} surroundings`}
                  className="min-h-0 rounded-xl"
                />
              </div>
            </div>
            <div className="mb-9 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
              <div>
                <p className="mb-3 text-[10px] font-semibold tracking-[1.8px] text-primary/70">
                  A LITTLE CLOSER TO YOUR NEXT CHAPTER
                </p>
                <h2 className="font-serif text-3xl">Make yourself at home.</h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                  {hotel.description}
                </p>
                {hotel.amenities.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {hotel.amenities.map((item, index) => (
                      <Badge
                        key={`${item}-${index}`}
                        variant="secondary"
                        className="px-3 py-3 text-xs font-normal"
                      >
                        {item}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <Card className="h-fit shadow-none">
                <CardContent className="space-y-5">
                  <div className="flex items-start gap-3">
                    <Clock className="size-5 text-primary" />
                    <div>
                      <p className="text-xs font-semibold">
                        Check-in from {hotel.checkInTime.slice(11, 16)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Local time · {hotel.timeZone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CalendarDays className="size-5 text-primary" />
                    <div>
                      <p className="text-xs font-semibold">
                        {dated
                          ? `${nights} night${nights === 1 ? "" : "s"} away`
                          : "A stay at your own pace"}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {dated
                          ? `${filters.checkIn} to ${filters.checkOut}`
                          : "Choose dates below to check room availability."}
                      </p>
                    </div>
                  </div>
                  {hotel.minNightlyPriceMinor !== null && (
                    <div className="border-t pt-4">
                      <p className="text-xs text-muted-foreground">
                        Matching rooms from
                      </p>
                      <p className="mt-1 text-xl font-semibold text-primary">
                        {formatMoney(
                          hotel.minNightlyPriceMinor,
                          hotel.currency,
                        )}
                        <span className="ml-1 text-xs font-normal text-muted-foreground">
                          / night
                        </span>
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )
      )}
      <section className="mt-8" aria-label="Room availability">
        <div className="mb-5">
          <h2 className="font-serif text-3xl">Room for a good stay.</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {dated
              ? "Matching rooms and remaining inventory for your selected dates."
              : "Explore room types, then choose dates to check availability."}
          </p>
        </div>
        <SearchForm
          key={`${id}-${search}`}
          initial={filters}
          details
          onSearch={(next) =>
            navigate(`/hotels/${id}?${filterQuery(next, true)}`)
          }
        />
        {hotel && !loading && (
          <div className="mt-6 space-y-4">
            {hotel.roomTypes.length ? (
              hotel.roomTypes.map((room) => (
                <Card key={room.id} className="shadow-none">
                  <CardContent className="flex flex-wrap items-center justify-between gap-6">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-3">
                        <h3 className="font-serif text-2xl">{room.name}</h3>
                        <Badge variant="secondary">
                          {room.availableUnits}{" "}
                          {dated ? "available" : "in inventory"}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Users className="size-3.5" />
                          {room.capacity} guests
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Ruler className="size-3.5" />
                          {room.areaSqm} m²
                        </span>
                        <span className="flex items-center gap-1.5">
                          <BedDouble className="size-3.5" />
                          {room.totalUnits} total rooms
                        </span>
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-lg font-semibold text-primary">
                        {formatMoney(room.nightlyPriceMinor, hotel.currency)}
                        <span className="ml-1 text-xs font-normal text-muted-foreground">
                          / night
                        </span>
                      </p>
                      {nights > 0 && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatMoney(
                            room.nightlyPriceMinor * nights,
                            hotel.currency,
                          )}{" "}
                          · {nights}-night room estimate
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="rounded-xl border border-dashed p-9 text-center">
                <BedDouble className="mx-auto mb-4 size-8 text-primary/50" />
                <h3 className="font-serif text-2xl">
                  No rooms match this stay.
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  Try different dates or fewer guests. A new property may still
                  be adding its rooms.
                </p>
                <Button
                  variant="outline"
                  className="mt-5"
                  onClick={() => navigate(`/hotels/${id}`)}
                >
                  Clear stay filters
                </Button>
              </div>
            )}
            <p className="pt-2 text-xs leading-6 text-muted-foreground">
              This is an availability preview. Reservations and payments are not
              available yet.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
