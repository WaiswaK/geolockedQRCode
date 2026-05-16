import type { EventWindowStatus } from "@geoqr/shared/src/types/api.js";

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function formatDistance(meters: number) {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }

  return `${Math.round(meters)} m`;
}

export function formatCoordinates(latitude: number, longitude: number) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

export function getWindowStatus(
  startsAt: string,
  endsAt: string,
  now = new Date()
): EventWindowStatus {
  const startsDate = new Date(startsAt);
  const endsDate = new Date(endsAt);

  if (now < startsDate) {
    return "upcoming";
  }

  if (now > endsDate) {
    return "closed";
  }

  return "open";
}

export function toDateTimeLocalValue(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hours = `${date.getHours()}`.padStart(2, "0");
  const minutes = `${date.getMinutes()}`.padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
