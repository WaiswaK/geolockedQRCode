import type {
  CreateEventInput,
  DashboardEvent,
  RegistrationRecord
} from "@geoqr/shared/src/types/api.js";
import { HttpError } from "@geoqr/shared/src/utils/http-error.js";
import { env } from "@geoqr/infrastructure/src/config/env.js";
import { prisma } from "@geoqr/infrastructure/src/database/prisma.js";

function buildAccessUrl(publicToken: string) {
  return `${env.WEB_APP_URL.replace(/\/$/, "")}/check-in/${publicToken}`;
}

function serializeRegistration(registration: {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  organization: string | null;
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  distanceMeters: number;
  checkedInAt: Date;
}): RegistrationRecord {
  return {
    ...registration,
    checkedInAt: registration.checkedInAt.toISOString()
  };
}

function serializeEvent(event: {
  id: string;
  name: string;
  description: string | null;
  venueName: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  startsAt: Date;
  endsAt: Date;
  createdAt: Date;
  qrCode: {
    publicToken: string;
    accessUrl: string;
  } | null;
  registrations: Array<{
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    organization: string | null;
    latitude: number;
    longitude: number;
    accuracyMeters: number | null;
    distanceMeters: number;
    checkedInAt: Date;
  }>;
  _count: {
    registrations: number;
    accessAttempts: number;
  };
}): DashboardEvent {
  if (!event.qrCode) {
    throw new HttpError(500, "Event is missing its QR code metadata.");
  }

  return {
    id: event.id,
    name: event.name,
    description: event.description,
    venueName: event.venueName,
    latitude: event.latitude,
    longitude: event.longitude,
    radiusMeters: event.radiusMeters,
    startsAt: event.startsAt.toISOString(),
    endsAt: event.endsAt.toISOString(),
    createdAt: event.createdAt.toISOString(),
    qrCode: event.qrCode,
    registrationCount: event._count.registrations,
    accessAttemptCount: event._count.accessAttempts,
    latestRegistrations: event.registrations.map(serializeRegistration)
  };
}

export async function listEvents() {
  const events = await prisma.event.findMany({
    orderBy: [{ startsAt: "desc" }, { createdAt: "desc" }],
    include: {
      qrCode: true,
      registrations: {
        orderBy: { checkedInAt: "desc" },
        take: 5
      },
      _count: {
        select: {
          registrations: true,
          accessAttempts: true
        }
      }
    }
  });

  return events.map(serializeEvent);
}

export async function createEvent(input: CreateEventInput) {
  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(input.endsAt);

  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    throw new HttpError(400, "Event dates must be valid ISO date strings.");
  }

  if (endsAt <= startsAt) {
    throw new HttpError(400, "The event end time must be later than the start time.");
  }

  const publicToken = crypto.randomUUID().replaceAll("-", "");

  const event = await prisma.event.create({
    data: {
      name: input.name.trim(),
      description: input.description?.trim() ?? null,
      venueName: input.venueName.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      radiusMeters: input.radiusMeters,
      startsAt,
      endsAt,
      qrCode: {
        create: {
          publicToken,
          accessUrl: buildAccessUrl(publicToken)
        }
      }
    },
    include: {
      qrCode: true,
      registrations: {
        orderBy: { checkedInAt: "desc" },
        take: 5
      },
      _count: {
        select: {
          registrations: true,
          accessAttempts: true
        }
      }
    }
  });

  return serializeEvent(event);
}

export async function listEventRegistrations(eventId: string) {
  const registrations = await prisma.registration.findMany({
    where: { eventId },
    orderBy: { checkedInAt: "desc" }
  });

  return registrations.map(serializeRegistration);
}
