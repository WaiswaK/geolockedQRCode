import type { EventWindowStatus } from "@geoqr/shared/src/types/api.js";

const EARTH_RADIUS_METERS = 6_371_000;

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

export function calculateDistanceMeters(
  originLatitude: number,
  originLongitude: number,
  targetLatitude: number,
  targetLongitude: number
) {
  const deltaLatitude = toRadians(targetLatitude - originLatitude);
  const deltaLongitude = toRadians(targetLongitude - originLongitude);
  const originLatitudeRadians = toRadians(originLatitude);
  const targetLatitudeRadians = toRadians(targetLatitude);

  const haversine =
    Math.sin(deltaLatitude / 2) * Math.sin(deltaLatitude / 2) +
    Math.cos(originLatitudeRadians) *
      Math.cos(targetLatitudeRadians) *
      Math.sin(deltaLongitude / 2) *
      Math.sin(deltaLongitude / 2);

  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function getEventWindowStatus(
  startsAt: Date,
  endsAt: Date,
  now = new Date()
): EventWindowStatus {
  if (now < startsAt) {
    return "upcoming";
  }

  if (now > endsAt) {
    return "closed";
  }

  return "open";
}

interface EvaluateGeoLockedAccessArgs {
  eventLatitude: number;
  eventLongitude: number;
  guestLatitude: number;
  guestLongitude: number;
  radiusMeters: number;
  startsAt: Date;
  endsAt: Date;
  now?: Date;
}

export function evaluateGeoLockedAccess({
  eventLatitude,
  eventLongitude,
  guestLatitude,
  guestLongitude,
  radiusMeters,
  startsAt,
  endsAt,
  now = new Date()
}: EvaluateGeoLockedAccessArgs) {
  const distanceMeters = calculateDistanceMeters(
    eventLatitude,
    eventLongitude,
    guestLatitude,
    guestLongitude
  );
  const eventWindowStatus = getEventWindowStatus(startsAt, endsAt, now);

  if (eventWindowStatus === "upcoming") {
    return {
      allowed: false,
      distanceMeters,
      eventWindowStatus,
      reason: "This QR code is valid only after the event opens."
    };
  }

  if (eventWindowStatus === "closed") {
    return {
      allowed: false,
      distanceMeters,
      eventWindowStatus,
      reason: "This QR code is no longer active because the event window has ended."
    };
  }

  if (distanceMeters > radiusMeters) {
    return {
      allowed: false,
      distanceMeters,
      eventWindowStatus,
      reason: "You are outside the permitted event radius for this QR code."
    };
  }

  return {
    allowed: true,
    distanceMeters,
    eventWindowStatus,
    reason: "You are within the allowed event location."
  };
}
