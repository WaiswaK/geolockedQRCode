import { z } from "zod";

function emptyStringToUndefined(value: unknown) {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }

  return value;
}

export const createEventSchema = z.object({
  name: z.string().trim().min(3, "Event name must be at least 3 characters long."),
  description: z.preprocess(
    emptyStringToUndefined,
    z.string().trim().max(280).optional()
  ),
  venueName: z.string().trim().min(3, "Venue name must be at least 3 characters long."),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  radiusMeters: z.coerce.number().int().min(10).max(10_000),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime()
});

export const locationValidationSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  accuracyMeters: z.coerce.number().min(0).max(10_000).optional()
});

export const registrationSchema = locationValidationSchema.extend({
  fullName: z.string().trim().min(3, "Full name must be at least 3 characters long."),
  email: z.string().trim().email(),
  phone: z.preprocess(emptyStringToUndefined, z.string().trim().min(7).max(30).optional()),
  organization: z.preprocess(
    emptyStringToUndefined,
    z.string().trim().min(2).max(80).optional()
  )
});
