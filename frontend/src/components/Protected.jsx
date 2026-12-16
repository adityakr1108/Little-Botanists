import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";

function Protected({ children }) {
  const { user, checkingSession } = useAuth();
  const location = useLocation();

  if (checkingSession) return <p role="status">Loading your session…</p>;
  if (!user) {
    return <Navigate replace to="/auth" state={{ from: location }} />;
  }

  return children; // Render the children components if authenticated
}

export default Protected;
