import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import titleImage from "../assets/little-botanists-icon.png";

const pages = [
  { path: "/main", name: "Gardens" },
  { path: "/gallery", name: "Plant gallery" },
  { path: "/quiz", name: "Quizzes" },
];

export function Brand({ to = "/main" }) {
  return (
    <Link className="botany-brand" to={to} aria-label="Little Botanists home">
      <img className="botany-mark" src={titleImage} alt="" width="37" height="37" />
      <span>Little Botanists</span>
    </Link>
  );
}

export default function Navbar() {
  const { user, signOut, checkingSession, sessionUnavailable } = useAuth();
  const navigate = useNavigate();
  const name = user?.first_name || "Explorer";
  const [signOutError, setSignOutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      await signOut();
      navigate("/main", { replace: true });
    } catch {
      setSignOutError("Could not sign out. Try again shortly.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="botany-header">
      <div className="botany-width botany-nav-row">
        <Brand />
        <nav aria-label="Main navigation">
          {pages.map(({ path, name: label }) => <NavLink key={path} to={path}>{label}</NavLink>)}
          {user && <NavLink to="/progress">My progress</NavLink>}
        </nav>
        {user ? <details className="botany-account">
          <summary aria-label={name + " account menu"}>
            <span className="botany-avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
            <span>{name}</span>
          </summary>
          <div className="botany-account-menu">
            <NavLink to="/profile" onClick={event => event.currentTarget.closest("details").open = false}>My profile</NavLink>
            <button type="button" disabled={signingOut} onClick={handleSignOut}>{signingOut ? "Signing out…" : "Sign out"}</button>
            {signOutError && <p className="botany-auth-message" role="alert">{signOutError}</p>}
          </div>
        </details> : checkingSession ? <span className="botany-button quiet botany-sign-in" role="status">Checking account…</span>
          : sessionUnavailable ? <Link to="/profile" className="botany-button quiet botany-sign-in">Check account</Link>
          : <Link to="/auth" className="botany-button quiet botany-sign-in">Sign in</Link>}
      </div>
    </header>
  );
}

export function SiteLayout() {
  return (
    <>
      <a className="botany-skip" href="#page-content">Skip to content</a>
      <Navbar />
      <main id="page-content" tabIndex={-1}><Outlet /></main>
      <footer className="botany-footer botany-width">
        <Brand />
        <Link to="/privacy" className="botany-footer-privacy">Privacy policy</Link>
      </footer>
    </>
  );
}
