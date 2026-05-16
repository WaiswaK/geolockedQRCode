export type EventWindowStatus = "upcoming" | "open" | "closed";

export interface CreateEventInput {
  name: string;
  description?: string;
  venueName: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  startsAt: string;
  endsAt: string;
}

export interface QrCodeDetails {
  publicToken: string;
  accessUrl: string;
}

export interface PublicEventContext {
  publicToken: string;
  eventName: string;
  description: string | null;
  venueName: string;
  startsAt: string;
  endsAt: string;
  radiusMeters: number;
}

export interface RegistrationRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  organization: string | null;
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  distanceMeters: number;
  checkedInAt: string;
}

export interface DashboardEvent {
  id: string;
  name: string;
  description: string | null;
  venueName: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  startsAt: string;
  endsAt: string;
  createdAt: string;
  qrCode: QrCodeDetails;
  registrationCount: number;
  accessAttemptCount: number;
  latestRegistrations: RegistrationRecord[];
}

export interface EventsResponse {
  events: DashboardEvent[];
}

export interface LocationValidationInput {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
}

export interface LocationValidationResult {
  allowed: boolean;
  reason: string;
  distanceMeters: number;
  radiusMeters: number;
  accuracyMeters: number | null;
  eventWindowStatus: EventWindowStatus;
  event: PublicEventContext;
}

export interface RegistrationInput extends LocationValidationInput {
  fullName: string;
  email: string;
  phone?: string;
  organization?: string;
}

export interface RegistrationSuccessResponse {
  message: string;
  event: PublicEventContext;
  registration: RegistrationRecord;
}
