import { useEffect, useState, type FormEvent } from "react";
import type {
  LocationValidationResult,
  PublicEventContext,
  RegistrationSuccessResponse
} from "@geoqr/shared/src/types/api.js";
import { request } from "../../lib/api.js";
import { formatDateTime, formatDistance } from "../../lib/format.js";
import { getBrowserLocation } from "../../lib/geolocation.js";
import { StatusPill } from "../components/StatusPill.js";

interface CheckInPageProps {
  publicToken: string;
}

interface RegistrationFormState {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
}

const initialFormState: RegistrationFormState = {
  fullName: "",
  email: "",
  phone: "",
  organization: ""
};

export function CheckInPage({ publicToken }: CheckInPageProps) {
  const [eventContext, setEventContext] = useState<PublicEventContext | null>(null);
  const [validationResult, setValidationResult] =
    useState<LocationValidationResult | null>(null);
  const [registrationForm, setRegistrationForm] =
    useState<RegistrationFormState>(initialFormState);
  const [locationSample, setLocationSample] = useState<{
    latitude: number;
    longitude: number;
    accuracyMeters: number;
  } | null>(null);
  const [success, setSuccess] =
    useState<RegistrationSuccessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadEventContext() {
      setLoading(true);
      setError(null);

      try {
        const response = await request<{ event: PublicEventContext }>(
          `/api/access/${publicToken}`
        );
        setEventContext(response.event);
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Unable to load QR event."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadEventContext();
  }, [publicToken]);

  function updateField(field: keyof RegistrationFormState, value: string) {
    setRegistrationForm((currentState) => ({
      ...currentState,
      [field]: value
    }));
  }

  async function handleValidateLocation() {
    setValidating(true);
    setError(null);

    try {
      const location = await getBrowserLocation();
      setLocationSample(location);
      const result = await request<LocationValidationResult>(
        `/api/access/${publicToken}/validate`,
        {
          method: "POST",
          body: JSON.stringify(location)
        }
      );
      setValidationResult(result);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to validate your location."
      );
    } finally {
      setValidating(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const location = locationSample ?? (await getBrowserLocation());
      setLocationSample(location);

      const result = await request<RegistrationSuccessResponse>(
        `/api/access/${publicToken}/register`,
        {
          method: "POST",
          body: JSON.stringify({
            ...registrationForm,
            ...location
          })
        }
      );

      setSuccess(result);
      setValidationResult(null);
      setRegistrationForm(initialFormState);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to complete registration."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="checkin-layout">
      <section className="panel panel--hero">
        {loading ? <div className="empty-panel">Loading geo-locked event...</div> : null}

        {!loading && eventContext ? (
          <>
            <p className="eyebrow">Attendee check-in</p>
            <h1>{eventContext.eventName}</h1>
            <p>
              {eventContext.description ??
                "Location access is verified before the form is accepted."}
            </p>

            <div className="metric-grid">
              <div className="metric-card">
                <span>Venue</span>
                <strong>{eventContext.venueName}</strong>
              </div>
              <div className="metric-card">
                <span>Allowed radius</span>
                <strong>{formatDistance(eventContext.radiusMeters)}</strong>
              </div>
              <div className="metric-card">
                <span>Opens</span>
                <strong>{formatDateTime(eventContext.startsAt)}</strong>
              </div>
              <div className="metric-card">
                <span>Closes</span>
                <strong>{formatDateTime(eventContext.endsAt)}</strong>
              </div>
            </div>
          </>
        ) : null}
      </section>

      {error ? <div className="alert alert--error">{error}</div> : null}

      {success ? (
        <section className="panel">
          <div className="section-heading">
            <h2>Registration complete</h2>
            <p>Your check-in was accepted after confirming you were inside the event geofence.</p>
          </div>

          <div className="confirmation-card">
            <StatusPill
              label="confirmed"
              tone="success"
            />
            <h3>{success.registration.fullName}</h3>
            <p>{success.registration.email}</p>
            <p>
              Distance from venue at check-in:{" "}
              {formatDistance(success.registration.distanceMeters)}
            </p>
            <p>
              Confirmed at {formatDateTime(success.registration.checkedInAt)}
            </p>
          </div>
        </section>
      ) : null}

      {!success ? (
        <section className="panel">
          <div className="section-heading">
            <h2>1. Verify location</h2>
            <p>
              The event must confirm you are within the allowed radius before the
              registration form can be completed.
            </p>
          </div>

          <div className="button-row">
            <button
              className="primary-button"
              disabled={validating}
              onClick={() => void handleValidateLocation()}
              type="button"
            >
              {validating ? "Checking..." : "Check my location"}
            </button>
          </div>

          {validationResult ? (
            <div className="location-result">
              <div className="button-row">
                <StatusPill
                  label={validationResult.allowed ? "inside fence" : "blocked"}
                  tone={validationResult.allowed ? "success" : "danger"}
                />
                <StatusPill
                  label={validationResult.eventWindowStatus}
                  tone={
                    validationResult.eventWindowStatus === "open"
                      ? "success"
                      : validationResult.eventWindowStatus === "upcoming"
                        ? "warning"
                        : "danger"
                  }
                />
              </div>

              <p>{validationResult.reason}</p>
              <p>
                Distance from event center:{" "}
                {formatDistance(validationResult.distanceMeters)}
              </p>
              {locationSample ? (
                <p>
                  GPS accuracy estimate: {formatDistance(locationSample.accuracyMeters)}
                </p>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {!success && validationResult?.allowed ? (
        <section className="panel">
          <div className="section-heading">
            <h2>2. Complete registration</h2>
            <p>
              Your current location passed the geo-lock check. Submit your details
              while you are still on-site.
            </p>
          </div>

          <form
            className="event-form"
            onSubmit={handleSubmit}
          >
            <label>
              Full name
              <input
                onChange={(event) => updateField("fullName", event.target.value)}
                required
                value={registrationForm.fullName}
              />
            </label>

            <label>
              Email
              <input
                onChange={(event) => updateField("email", event.target.value)}
                required
                type="email"
                value={registrationForm.email}
              />
            </label>

            <label>
              Phone
              <input
                onChange={(event) => updateField("phone", event.target.value)}
                value={registrationForm.phone}
              />
            </label>

            <label>
              Organization
              <input
                onChange={(event) => updateField("organization", event.target.value)}
                value={registrationForm.organization}
              />
            </label>

            <div className="field-span-2 button-row">
              <button
                className="primary-button"
                disabled={submitting}
                type="submit"
              >
                {submitting ? "Submitting..." : "Confirm registration"}
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </div>
  );
}
