import { useCallback, useState } from "react";
import type { ChangeEvent } from "react";
import { ArrowLeft, ArrowRight, BedDouble, LoaderCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useResource } from "@/shared/hooks/use-resource";
import { useSubmission } from "@/shared/hooks/use-submission";
import { AppLink } from "@/shared/routing/app-link";
import { navigate } from "@/shared/routing/navigation";
import { FormField } from "@/shared/ui/form-field";
import { createRoom, getHotel } from "../api/hotels-api";
import { HotelSkeleton, ResourceError } from "../components/resource-state";
import { currencyDigits } from "../model/money";
import { isUuid, roomPayload, validateRoom } from "../model/validation";
import type { RoomValues } from "../model/types";

export function CreateRoomPage({ hotelId }: { hotelId: string }) {
  const load = useCallback(
    (signal: AbortSignal) =>
      isUuid(hotelId)
        ? getHotel(hotelId, "", signal)
        : Promise.reject(new Error("This hotel address is invalid.")),
    [hotelId],
  );
  const { data: hotel, error, loading, retry } = useResource(load);
  const [values, setValues] = useState<RoomValues>({
    name: "",
    capacity: "2",
    areaSqm: "",
    nightlyRate: "",
    totalUnits: "1",
  });
  const currency = hotel?.currency || "UZS";
  const {
    errors: formErrors,
    error: submitError,
    pending,
    alert: errorRef,
    submit,
    clearError,
  } = useSubmission(
    () => validateRoom(values, currency),
    async (signal) => {
      if (!hotel) return;
      await createRoom(hotelId, roomPayload(values, currency), signal);
      if (!signal.aborted) navigate(`/hotels/${hotelId}?roomCreated=1`);
    },
  );
  function change(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as keyof RoomValues;
    setValues((previous) => ({ ...previous, [name]: event.target.value }));
    clearError(name);
  }
  const field = (
    name: keyof RoomValues,
    label: string,
    placeholder: string,
    options: { min?: number; max?: number; step?: string; hint?: string } = {},
  ) => (
    <FormField
      id={name}
      name={name}
      label={label}
      type={name === "name" ? "text" : "number"}
      placeholder={placeholder}
      value={values[name]}
      onChange={change}
      error={formErrors[name]}
      required
      {...options}
    />
  );
  return (
    <div className="mx-auto max-w-2xl">
      <AppLink
        href={`/hotels/${hotelId}`}
        className="mb-7 inline-flex items-center gap-2 text-xs text-muted-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to property
      </AppLink>
      {loading ? (
        <HotelSkeleton detail />
      ) : error ? (
        <ResourceError message={error} retry={retry} />
      ) : (
        hotel && (
          <>
            <div className="mb-8">
              <BedDouble className="mb-4 size-7 text-primary/70" />
              <p className="mb-3 text-[10px] font-semibold tracking-[1.8px] text-primary/70">
                {hotel.name}
              </p>
              <h1 className="font-serif text-4xl tracking-tight">
                A room worth checking into.
              </h1>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Create a room type and set its nightly rate, guest capacity, and
                inventory.
              </p>
            </div>
            <Card className="shadow-none">
              <CardContent>
                <form onSubmit={submit} noValidate aria-busy={pending}>
                  {submitError && (
                    <Alert
                      variant="destructive"
                      className="mb-6"
                      ref={errorRef}
                      tabIndex={-1}
                    >
                      <AlertDescription>{submitError}</AlertDescription>
                    </Alert>
                  )}
                  <fieldset
                    disabled={pending}
                    className="m-0 min-w-0 border-0 p-0 disabled:opacity-60"
                  >
                    {field("name", "Room-type name", "Deluxe Double", {
                      hint: "Each room type needs a unique name within this property.",
                    })}
                    <div className="grid gap-x-5 sm:grid-cols-2">
                      {field("capacity", "Maximum guests per room", "2", {
                        min: 1,
                        max: 2147483647,
                        step: "1",
                      })}
                      {field("areaSqm", "Room area (m²)", "24.50", {
                        min: 0.01,
                        max: 9999.99,
                        step: "0.01",
                      })}
                    </div>
                    {field(
                      "nightlyRate",
                      `Nightly rate (${currency})`,
                      "500000",
                      {
                        min: 1 / 10 ** currencyDigits(currency),
                        step: String(1 / 10 ** currencyDigits(currency)),
                        hint: `Enter the nightly price in ${currency}, with up to ${currencyDigits(currency)} decimal places.`,
                      },
                    )}
                    {field("totalUnits", "Number of rooms of this type", "10", {
                      min: 1,
                      max: 2147483647,
                      step: "1",
                      hint: "Your total inventory, not the number of guests.",
                    })}
                    <Button
                      type="submit"
                      disabled={pending}
                      className="mt-3 h-12 w-full justify-between"
                    >
                      {pending ? (
                        <>
                          <span>Adding your room type…</span>
                          <LoaderCircle className="size-4 animate-spin" />
                        </>
                      ) : (
                        <>
                          Add room type
                          <ArrowRight className="size-4" />
                        </>
                      )}
                    </Button>
                  </fieldset>
                </form>
              </CardContent>
            </Card>
          </>
        )
      )}
    </div>
  );
}
