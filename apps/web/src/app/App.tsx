import { usePathname } from "../hooks/usePathname.js";
import { AppHeader } from "./components/AppHeader.js";
import { CheckInPage } from "./pages/CheckInPage.js";
import { OrganizerDashboardPage } from "./pages/OrganizerDashboardPage.js";

export function App() {
  const { pathname, navigate } = usePathname();
  const checkInMatch = pathname.match(/^\/check-in\/([a-zA-Z0-9]+)$/);
  const publicToken = checkInMatch?.[1] ?? null;
  const isCheckInRoute = publicToken !== null;

  return (
    <div className="app-shell">
      <div className="backdrop-orb backdrop-orb--one" />
      <div className="backdrop-orb backdrop-orb--two" />

      <div className="page-wrap">
        <AppHeader
          isCheckInRoute={isCheckInRoute}
          onNavigateHome={() => navigate("/")}
        />

        <main>
          {publicToken ? (
            <CheckInPage publicToken={publicToken} />
          ) : pathname === "/" ? (
            <OrganizerDashboardPage
              onOpenCheckIn={(publicToken) => navigate(`/check-in/${publicToken}`)}
            />
          ) : (
            <section className="panel">
              <p className="eyebrow">Route not found</p>
              <h1>That page does not exist.</h1>
              <button
                className="primary-button"
                onClick={() => navigate("/")}
                type="button"
              >
                Back to dashboard
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
