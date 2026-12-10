import { ArrowUpRight, MapPin, Star, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AppLink } from "@/shared/routing/app-link";
import { HotelImage } from "./hotel-image";
import { formatMoney } from "../model/money";
import type { Hotel } from "../model/types";

export function HotelCard({ hotel, query }: { hotel: Hotel; query: string }) {
  const capacity = Math.max(0, ...hotel.roomTypes.map((room) => room.capacity));
  return (
    <Card className="group gap-0 py-0 shadow-none transition-shadow hover:shadow-md">
      <AppLink
        href={`/hotels/${hotel.id}${query ? `?${query}` : ""}`}
        className="block h-full rounded-xl focus-visible:outline-2"
        aria-label={`View ${hotel.name}`}
      >
        <HotelImage
          src={hotel.photoUrls[0]}
          alt={hotel.name}
          className="aspect-[4/3] w-full"
        />
        <CardContent className="space-y-3 p-5">
          <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {hotel.city}
            </span>
            <span
              className="flex items-center gap-1 text-primary"
              aria-label={`${hotel.stars}-star hotel`}
            >
              {hotel.stars}
              <Star className="size-3 fill-current" />
            </span>
          </div>
          <h2 className="font-serif text-[25px] leading-tight tracking-tight">
            {hotel.name}
          </h2>
          <p className="line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">
            {hotel.description}
          </p>
          <div className="flex min-h-6 flex-wrap gap-1.5">
            {hotel.amenities.slice(0, 3).map((item, index) => (
              <Badge
                key={`${item}-${index}`}
                variant="secondary"
                className="text-[10px] font-normal"
              >
                {item}
              </Badge>
            ))}
          </div>
          <div className="flex items-end justify-between gap-3 border-t pt-4">
            <div>
              <p className="mb-1 text-[10px] text-muted-foreground">
                From / night
              </p>
              <p className="text-base font-semibold text-primary">
                {hotel.minNightlyPriceMinor === null
                  ? "No matching rooms"
                  : formatMoney(hotel.minNightlyPriceMinor, hotel.currency)}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                <Users className="size-3" />
                Up to {capacity} guests per room
              </p>
            </div>
            <ArrowUpRight className="mb-1 size-5 text-primary" />
          </div>
        </CardContent>
      </AppLink>
    </Card>
  );
}
