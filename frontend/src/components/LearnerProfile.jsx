import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import { pathsPhoto } from "../config/siteContent";
import GoogleAccess from "./GoogleAccess";

const memberDate = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });

export default function LearnerProfile() {
  const { authToken, user, signOut, markGoogleLinked } = useAuth();
  const navigate = useNavigate();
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
      setSigningOut(false);
    }
  }
  const names = [user.first_name, user.last_name].filter(Boolean);
  const name = names.join(" ") || "Learner";
  const initials = names.map(part => Array.from(part.trim())[0]).filter(Boolean).join("").toUpperCase() || "L";
  const joined = user.created_at ? new Date(user.created_at) : null;

  return (
    <div className="botany-width learner-profile">
      <header className="learner-profile-header">
        <img src={pathsPhoto} alt="" fetchPriority="high" />
        <div className="learner-profile-identity">
          <span className="learner-profile-avatar" aria-hidden="true">{initials}</span>
          <div>
            <h1>My profile</h1>
            <p>{name}</p>
          </div>
        </div>
      </header>
      <div className="learner-profile-grid">
        <section className="learner-panel learner-profile-card" aria-labelledby="learner-account-details">
          <h2 id="learner-account-details">Account details</h2>
          <dl className="learner-profile-details">
            <div><dt>Name</dt><dd>{name}</dd></div>
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            {joined && !Number.isNaN(joined.valueOf()) && <div><dt>Member since</dt><dd><time dateTime={user.created_at}>{memberDate.format(joined)}</time></dd></div>}
          </dl>
        </section>
        <section className="learner-panel learner-profile-card" aria-labelledby="learner-sign-in-heading">
          <h2 id="learner-sign-in-heading">Sign-in methods</h2>
          <div className="learner-google-row">
            <h3>Google sign-in</h3>
            <span className="learner-connection" data-connected={Boolean(user.google_linked)} role="status">
              {user.google_linked ? "Connected" : "Not connected"}
            </span>
          </div>
          {user.google_linked ? <p>Use your connected Google account the next time you sign in.</p> : <>
            <p>Choose the Google account that uses <strong>{user.email}</strong> to connect it.</p>
            <GoogleAccess authToken={authToken} onLinked={markGoogleLinked} />
          </>}
        </section>
      </div>
      <div className="learner-profile-actions">
        <Link to="/progress" className="botany-button primary">View quiz progress</Link>
        <button type="button" className="botany-button quiet" disabled={signingOut} onClick={handleSignOut}>
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
        {signOutError && <p className="botany-auth-message" role="alert">{signOutError}</p>}
      </div>
    </div>
  );
}
