import { useEffect, useState, type FormEvent } from "react";
import type {
  CreateEventInput,
  DashboardEvent,
  EventsResponse
} from "@geoqr/shared/src/types/api.js";
import { request } from "../../lib/api.js";
import { getBrowserLocation } from "../../lib/geolocation.js";
import { toDateTimeLocalValue } from "../../lib/format.js";
import { EventCard } from "../components/EventCard.js";

interface OrganizerDashboardPageProps {
  onOpenCheckIn: (publicToken: string) => void;
}

interface EventFormState {
  name: string;
  description: string;
  venueName: string;
  latitude: string;
  longitude: string;
  radiusMeters: string;
  startsAt: string;
  endsAt: string;
}

function buildInitialFormState(): EventFormState {
  const startsAt = new Date(Date.now() - 15 * 60 * 1000);
  const endsAt = new Date(Date.now() + 6 * 60 * 60 * 1000);

  return {
    name: "",
    description: "",
    venueName: "",
    latitude: "",
    longitude: "",
    radiusMeters: "150",
    startsAt: toDateTimeLocalValue(startsAt),
    endsAt: toDateTimeLocalValue(endsAt)
  };
}

export function OrganizerDashboardPage({
  onOpenCheckIn
}: OrganizerDashboardPageProps) {
  const [events, setEvents] = useState<DashboardEvent[]>([]);
  const [formState, setFormState] = useState<EventFormState>(buildInitialFormState);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function loadEvents() {
    setLoading(true);
    setError(null);

    try {
      const response = await request<EventsResponse>("/api/events");
      setEvents(response.events);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to load events."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  function updateField(field: keyof EventFormState, value: string) {
    setFormState((currentState) => ({
      ...currentState,
      [field]: value
    }));
  }

  async function handleUseCurrentLocation() {
    setLocating(true);
    setError(null);
    setNotice(null);

    try {
      const location = await getBrowserLocation();
      setFormState((currentState) => ({
        ...currentState,
        latitude: location.latitude.toFixed(6),
        longitude: location.longitude.toFixed(6)
      }));
      setNotice("Current location captured for the event fence.");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to capture your location."
      );
    } finally {
      setLocating(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    const payload: CreateEventInput = {
      name: formState.name,
      description: formState.description,
      venueName: formState.venueName,
      latitude: Number(formState.latitude),
      longitude: Number(formState.longitude),
      radiusMeters: Number(formState.radiusMeters),
      startsAt: new Date(formState.startsAt).toISOString(),
      endsAt: new Date(formState.endsAt).toISOString()
    };

    try {
      const response = await request<{ event: DashboardEvent }>("/api/events", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setEvents((currentEvents) => [response.event, ...currentEvents]);
      setFormState(buildInitialFormState());
      setNotice("Geo-locked QR code created successfully.");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to create the event."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="dashboard-layout">
      <section className="hero-panel">
        <div className="hero-panel__copy">
          <p className="eyebrow">Event admin workspace</p>
          <h1>Issue QR codes that only unlock when the attendee is on-site.</h1>
          <p>
            Every registration request is checked against the venue coordinates,
            radius, and event time window before the backend confirms entry.
          </p>
        </div>

        <div className="hero-panel__stats">
          <div className="metric-card metric-card--large">
            <span>Total events</span>
            <strong>{events.length}</strong>
          </div>
          <div className="metric-card metric-card--large">
            <span>Total registrations</span>
            <strong>
              {events.reduce(
                (runningTotal, currentEvent) =>
                  runningTotal + currentEvent.registrationCount,
                0
              )}
            </strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Create event QR</h2>
          <p>
            Define the event location, radius, and time window. The generated QR
            link will only check attendees in when they are inside that fence.
          </p>
        </div>

        {error ? <div className="alert alert--error">{error}</div> : null}
        {notice ? <div className="alert alert--success">{notice}</div> : null}

        <form
          className="event-form"
          onSubmit={handleSubmit}
        >
          <label>
            Event name
            <input
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Annual leadership summit"
              required
              value={formState.name}
            />
          </label>

          <label>
            Venue name
            <input
              onChange={(event) => updateField("venueName", event.target.value)}
              placeholder="Serena Conference Hall"
              required
              value={formState.venueName}
            />
          </label>

          <label className="field-span-2">
            Event note
            <textarea
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Optional event summary or check-in instructions."
              rows={3}
              value={formState.description}
            />
          </label>

          <label>
            Latitude
            <input
              onChange={(event) => updateField("latitude", event.target.value)}
              placeholder="0.347596"
              required
              type="number"
              value={formState.latitude}
            />
          </label>

          <label>
            Longitude
            <input
              onChange={(event) => updateField("longitude", event.target.value)}
              placeholder="32.582520"
              required
              type="number"
              value={formState.longitude}
            />
          </label>

          <label>
            Radius in meters
            <input
              min={10}
              onChange={(event) => updateField("radiusMeters", event.target.value)}
              required
              type="number"
              value={formState.radiusMeters}
            />
          </label>

          <label>
            Opens at
            <input
              onChange={(event) => updateField("startsAt", event.target.value)}
              required
              type="datetime-local"
              value={formState.startsAt}
            />
          </label>

          <label>
            Closes at
            <input
              onChange={(event) => updateField("endsAt", event.target.value)}
              required
              type="datetime-local"
              value={formState.endsAt}
            />
          </label>

          <div className="field-span-2 button-row">
            <button
              className="primary-button"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Creating..." : "Create geo-locked QR"}
            </button>
            <button
              className="ghost-button"
              disabled={locating}
              onClick={() => void handleUseCurrentLocation()}
              type="button"
            >
              {locating ? "Locating..." : "Use my current location"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Issued QR codes</h2>
          <p>
            Each card shows the geo-lock URL, downloadable QR asset, and the
            latest successful registrations for that event.
          </p>
        </div>

        {loading ? <div className="empty-panel">Loading event dashboard...</div> : null}

        {!loading && events.length === 0 ? (
          <div className="empty-panel">
            No events yet. Create your first geo-locked registration code above.
          </div>
        ) : null}

        {!loading ? (
          <div className="event-grid">
            {events.map((eventItem) => (
              <EventCard
                event={eventItem}
                key={eventItem.id}
                onOpenCheckIn={onOpenCheckIn}
              />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
