import type {
  LocationValidationInput,
  LocationValidationResult,
  PublicEventContext,
  RegistrationInput,
  RegistrationSuccessResponse
} from "@geoqr/shared/src/types/api.js";
import { evaluateGeoLockedAccess } from "@geoqr/domain/src/geo.js";
import { prisma } from "@geoqr/infrastructure/src/database/prisma.js";
import { HttpError } from "@geoqr/shared/src/utils/http-error.js";

function serializePublicEventContext(event: {
  name: string;
  description: string | null;
  venueName: string;
  startsAt: Date;
  endsAt: Date;
  radiusMeters: number;
  qrCode: {
    publicToken: string;
  } | null;
}): PublicEventContext {
  if (!event.qrCode) {
    throw new HttpError(500, "Event is missing a QR code token.");
  }

  return {
    publicToken: event.qrCode.publicToken,
    eventName: event.name,
    description: event.description,
    venueName: event.venueName,
    startsAt: event.startsAt.toISOString(),
    endsAt: event.endsAt.toISOString(),
    radiusMeters: event.radiusMeters
  };
}

async function getEventByToken(publicToken: string) {
  const qrCode = await prisma.geoQrCode.findUnique({
    where: { publicToken },
    include: {
      event: {
        include: {
          qrCode: true
        }
      }
    }
  });

  if (!qrCode) {
    throw new HttpError(404, "This geo-locked QR code does not exist.");
  }

  return qrCode.event;
}

async function assessLocation(
  publicToken: string,
  input: LocationValidationInput
) {
  const event = await getEventByToken(publicToken);
  const decision = evaluateGeoLockedAccess({
    eventLatitude: event.latitude,
    eventLongitude: event.longitude,
    guestLatitude: input.latitude,
    guestLongitude: input.longitude,
    radiusMeters: event.radiusMeters,
    startsAt: event.startsAt,
    endsAt: event.endsAt
  });

  await prisma.accessAttempt.create({
    data: {
      eventId: event.id,
      publicToken,
      latitude: input.latitude,
      longitude: input.longitude,
      accuracyMeters: input.accuracyMeters ?? null,
      distanceMeters: decision.distanceMeters,
      allowed: decision.allowed,
      reason: decision.reason
    }
  });

  return {
    event,
    decision
  };
}

export async function getPublicEventContext(publicToken: string) {
  const event = await getEventByToken(publicToken);
  return serializePublicEventContext(event);
}

export async function validateLocation(
  publicToken: string,
  input: LocationValidationInput
): Promise<LocationValidationResult> {
  const { event, decision } = await assessLocation(publicToken, input);

  return {
    allowed: decision.allowed,
    reason: decision.reason,
    distanceMeters: decision.distanceMeters,
    radiusMeters: event.radiusMeters,
    accuracyMeters: input.accuracyMeters ?? null,
    eventWindowStatus: decision.eventWindowStatus,
    event: serializePublicEventContext(event)
  };
}

export async function registerForEvent(
  publicToken: string,
  input: RegistrationInput
): Promise<RegistrationSuccessResponse> {
  const { event, decision } = await assessLocation(publicToken, input);

  if (!decision.allowed) {
    throw new HttpError(403, decision.reason, {
      distanceMeters: decision.distanceMeters,
      radiusMeters: event.radiusMeters,
      eventWindowStatus: decision.eventWindowStatus
    });
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const existingRegistration = await prisma.registration.findFirst({
    where: {
      eventId: event.id,
      email: normalizedEmail
    }
  });

  if (existingRegistration) {
    throw new HttpError(409, "This attendee has already checked in for the event.");
  }

  const registration = await prisma.registration.create({
    data: {
      eventId: event.id,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      phone: input.phone?.trim() ?? null,
      organization: input.organization?.trim() ?? null,
      latitude: input.latitude,
      longitude: input.longitude,
      accuracyMeters: input.accuracyMeters ?? null,
      distanceMeters: decision.distanceMeters
    }
  });

  return {
    message: "Registration confirmed within the allowed event location.",
    event: serializePublicEventContext(event),
    registration: {
      ...registration,
      checkedInAt: registration.checkedInAt.toISOString()
    }
  };
}
