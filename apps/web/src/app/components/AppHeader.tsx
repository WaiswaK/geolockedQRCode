interface AppHeaderProps {
  isCheckInRoute: boolean;
  onNavigateHome: () => void;
}

export function AppHeader({ isCheckInRoute, onNavigateHome }: AppHeaderProps) {
  return (
    <header className="app-header">
      <button
        className="brand"
        onClick={onNavigateHome}
        type="button"
      >
        <span className="brand-kicker">Geo Locked QR</span>
        <span className="brand-title">Event Registration Control Room</span>
      </button>

      <div className="header-copy">
        <p className="eyebrow">On-site verification</p>
        <p>
          {isCheckInRoute
            ? "Attendees can only complete registration inside the approved location fence."
            : "Generate event QR codes that only convert when the attendee is physically at the venue."}
        </p>
      </div>
    </header>
  );
}
