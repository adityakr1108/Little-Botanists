import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";

export function SessionUnavailable() {
  const { retrySession } = useAuth();
  return <div className="botany-notice">
    <p role="alert">Your session could not be checked. Try again shortly.</p>
    <button type="button" className="botany-button quiet" onClick={retrySession}>Retry session check</button>
  </div>;
}

function Protected({ children }) {
  const { user, checkingSession, sessionUnavailable } = useAuth();
  const location = useLocation();

  if (checkingSession) return <p role="status">Loading your session…</p>;
  if (sessionUnavailable && !user) return <SessionUnavailable />;
  if (!user) {
    return <Navigate replace to="/auth" state={{ from: location }} />;
  }

  return children; // Render the children components if authenticated
}

export default Protected;
