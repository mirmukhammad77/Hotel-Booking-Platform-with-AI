import { useState } from "react";
import type { ChangeEvent } from "react";
import { ArrowLeft, ArrowRight, Building2, LoaderCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useSubmission } from "@/shared/hooks/use-submission";
import { AppLink } from "@/shared/routing/app-link";
import { navigate } from "@/shared/routing/navigation";
import { FormField } from "@/shared/ui/form-field";
import { createHotel } from "../api/hotels-api";
import { EditorField } from "../components/editor-field";
import { hotelPayload, validateHotel } from "../model/validation";
import type { HotelValues } from "../model/types";

export function CreateHotelPage({ ownerId = "" }: { ownerId?: string }) {
  const [values, setValues] = useState<HotelValues>({
    ownerId,
    name: "",
    description: "",
    city: "",
    address: "",
    stars: "3",
    photoUrls: "",
    amenities: "",
    currency: "UZS",
    timeZone: "Asia/Tashkent",
    checkInTime: "14:00",
  });
  const {
    errors: formErrors,
    error: submitError,
    pending,
    alert: errorRef,
    submit,
    clearError,
  } = useSubmission(
    () => validateHotel(values),
    async (signal) => {
      const hotel = await createHotel(hotelPayload(values), signal);
      if (!signal.aborted) navigate(`/hotels/${hotel.id}?created=1`);
    },
  );
  function change(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const key = event.target.name as keyof HotelValues;
    setValues((previous) => ({ ...previous, [key]: event.target.value }));
    clearError(key);
  }
  const field = (
    name: keyof HotelValues,
    label: string,
    placeholder: string,
    hint?: string,
    type = "text",
  ) => (
    <FormField
      id={name}
      name={name}
      label={label}
      placeholder={placeholder}
      type={type}
      value={values[name]}
      onChange={change}
      error={formErrors[name]}
      hint={hint}
      required
    />
  );
  return (
    <div className="mx-auto max-w-3xl">
      <AppLink
        href="/hotels"
        className="mb-7 inline-flex items-center gap-2 text-xs text-muted-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to stays
      </AppLink>
      <div className="mb-8">
        <Building2 className="mb-4 size-7 text-primary/70" />
        <p className="mb-3 text-[10px] font-semibold tracking-[2px] text-primary/70">
          A GOOD PLACE DESERVES TO BE FOUND
        </p>
        <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">
          Share your somewhere.
        </h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Introduce your property. Once it’s created, add room types to welcome
          it into the catalogue.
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
              <h2 className="mb-5 font-serif text-2xl">The essentials</h2>
              {field("name", "Property name", "The Garden House")}
              <EditorField
                id="description"
                label="Tell your property's story"
                error={formErrors.description}
              >
                <Textarea
                  id="description"
                  name="description"
                  value={values.description}
                  onChange={change}
                  placeholder="What makes a stay here special?"
                  className="min-h-28"
                  aria-invalid={Boolean(formErrors.description)}
                  aria-describedby="description-description"
                  required
                />
              </EditorField>
              <div className="grid gap-x-5 sm:grid-cols-2">
                {field("city", "City", "Tashkent")}
                {field("address", "Street address", "10 Amir Temur Avenue")}
              </div>
              <div className="grid gap-x-5 sm:grid-cols-2">
                <EditorField
                  id="stars"
                  label="Hotel star rating"
                  error={formErrors.stars}
                >
                  <NativeSelect
                    id="stars"
                    name="stars"
                    value={values.stars}
                    onChange={change}
                    className="w-full [&>select]:h-12"
                    aria-invalid={Boolean(formErrors.stars)}
                  >
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <option key={stars} value={stars}>
                        {stars} star{stars === 1 ? "" : "s"}
                      </option>
                    ))}
                  </NativeSelect>
                </EditorField>
                <EditorField
                  id="currency"
                  label="Room pricing currency"
                  error={formErrors.currency}
                >
                  <NativeSelect
                    id="currency"
                    name="currency"
                    value={values.currency}
                    onChange={change}
                    className="w-full [&>select]:h-12"
                    aria-invalid={Boolean(formErrors.currency)}
                  >
                    {Intl.supportedValuesOf("currency").map((currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ))}
                  </NativeSelect>
                </EditorField>
              </div>
              <h2 className="mt-4 mb-5 border-t pt-6 font-serif text-2xl">
                The little details
              </h2>
              <div className="grid gap-x-5 sm:grid-cols-2">
                {field(
                  "timeZone",
                  "Property timezone",
                  "Asia/Tashkent",
                  "Use the timezone where your property is located.",
                )}
                {field(
                  "checkInTime",
                  "Check-in from (local time)",
                  "14:00",
                  undefined,
                  "time",
                )}
              </div>
              <EditorField
                id="photoUrls"
                label="Property photos"
                hint="One full image URL per line. Optional."
                error={formErrors.photoUrls}
              >
                <Textarea
                  id="photoUrls"
                  name="photoUrls"
                  value={values.photoUrls}
                  onChange={change}
                  placeholder="https://example.com/your-property.jpg"
                  rows={3}
                  aria-invalid={Boolean(formErrors.photoUrls)}
                  aria-describedby="photoUrls-description"
                />
              </EditorField>
              <EditorField
                id="amenities"
                label="Amenities"
                hint="One amenity per line. Optional."
              >
                <Textarea
                  id="amenities"
                  name="amenities"
                  value={values.amenities}
                  onChange={change}
                  placeholder={"Wi-Fi\nBreakfast\nParking"}
                  rows={3}
                  aria-describedby="amenities-description"
                />
              </EditorField>
              <h2 className="mt-4 mb-5 border-t pt-6 font-serif text-2xl">
                Who’s behind the welcome?
              </h2>
              {field(
                "ownerId",
                "Owner account ID",
                "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
                ownerId
                  ? "Filled from the account you signed in with."
                  : "Use the ID of an existing account, or sign in first to fill it automatically.",
              )}
              {!ownerId && (
                <AppLink
                  href="/login"
                  className="mb-5 inline-block text-xs font-medium text-primary underline underline-offset-4"
                >
                  Sign in to use your account
                </AppLink>
              )}
              <Button
                type="submit"
                className="mt-3 h-12 w-full justify-between"
                disabled={pending}
              >
                {pending ? (
                  <>
                    <span>Creating your property…</span>
                    <LoaderCircle className="size-4 animate-spin" />
                  </>
                ) : (
                  <>
                    Create property
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </fieldset>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
