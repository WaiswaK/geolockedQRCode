import { useState } from "react";
import type { DashboardEvent } from "@geoqr/shared/src/types/api.js";
import {
  formatCoordinates,
  formatDateTime,
  formatDistance,
  getWindowStatus
} from "../../lib/format.js";
import { QrPreview } from "./QrPreview.js";
import { StatusPill } from "./StatusPill.js";

interface EventCardProps {
  event: DashboardEvent;
  onOpenCheckIn: (publicToken: string) => void;
}

function getStatusTone(status: "open" | "upcoming" | "closed") {
  if (status === "open") {
    return "success";
  }

  if (status === "upcoming") {
    return "warning";
  }

  return "danger";
}

export function EventCard({ event, onOpenCheckIn }: EventCardProps) {
  const [copyLabel, setCopyLabel] = useState("Copy link");
  const windowStatus = getWindowStatus(event.startsAt, event.endsAt);

  async function handleCopy() {
    await navigator.clipboard.writeText(event.qrCode.accessUrl);
    setCopyLabel("Copied");
    window.setTimeout(() => setCopyLabel("Copy link"), 1600);
  }

  return (
    <article className="event-card">
      <div className="event-card__header">
        <div>
          <p className="eyebrow">Organizer event</p>
          <h3>{event.name}</h3>
          <p className="event-card__description">
            {event.description ?? "No additional event note was added."}
          </p>
        </div>
        <StatusPill
          label={windowStatus}
          tone={getStatusTone(windowStatus)}
        />
      </div>

      <div className="event-card__grid">
        <div className="event-card__meta">
          <div className="metric-grid">
            <div className="metric-card">
              <span>Venue</span>
              <strong>{event.venueName}</strong>
            </div>
            <div className="metric-card">
              <span>Allowed radius</span>
              <strong>{formatDistance(event.radiusMeters)}</strong>
            </div>
            <div className="metric-card">
              <span>Registered</span>
              <strong>{event.registrationCount}</strong>
            </div>
            <div className="metric-card">
              <span>Access checks</span>
              <strong>{event.accessAttemptCount}</strong>
            </div>
          </div>

          <div className="detail-pair">
            <span>Location fence</span>
            <strong>{formatCoordinates(event.latitude, event.longitude)}</strong>
          </div>
          <div className="detail-pair">
            <span>Opens</span>
            <strong>{formatDateTime(event.startsAt)}</strong>
          </div>
          <div className="detail-pair">
            <span>Closes</span>
            <strong>{formatDateTime(event.endsAt)}</strong>
          </div>
          <div className="detail-pair">
            <span>Geo-lock URL</span>
            <a
              href={event.qrCode.accessUrl}
              rel="noreferrer"
              target="_blank"
            >
              {event.qrCode.accessUrl}
            </a>
          </div>

          <div className="button-row">
            <button
              className="primary-button"
              onClick={() => onOpenCheckIn(event.qrCode.publicToken)}
              type="button"
            >
              Open attendee page
            </button>
            <button
              className="ghost-button"
              onClick={() => void handleCopy()}
              type="button"
            >
              {copyLabel}
            </button>
          </div>
        </div>

        <QrPreview
          filename={`${event.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`}
          value={event.qrCode.accessUrl}
        />
      </div>

      <section className="registrations-block">
        <div className="section-heading">
          <h4>Recent registrations</h4>
          <p>Accepted attendees are listed here after server-side geo validation.</p>
        </div>

        {event.latestRegistrations.length === 0 ? (
          <div className="empty-panel">No one has checked in yet.</div>
        ) : (
          <div className="registration-list">
            {event.latestRegistrations.map((registration) => (
              <div
                className="registration-row"
                key={registration.id}
              >
                <div>
                  <strong>{registration.fullName}</strong>
                  <p>{registration.email}</p>
                </div>
                <div>
                  <strong>{formatDistance(registration.distanceMeters)}</strong>
                  <p>{formatDateTime(registration.checkedInAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </article>
  );
}
