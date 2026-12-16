import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import { Brand } from "./Navbar";
import { pathsPhoto } from "../config/siteContent";
import Register from "./Register";
import Login from "./Login";

export default function Auth() {
  const [showLogin, setShowLogin] = useState(true);
  const [createdEmail, setCreatedEmail] = useState("");
  const { user, checkingSession } = useAuth();
  const location = useLocation();

  if (checkingSession) return <p className="botany-notice" role="status">Loading your session…</p>;
  if (user) return <Navigate replace to={location.state?.from ?? "/main"} />;

  function finishRegistration(email) {
    setCreatedEmail(email);
    setShowLogin(true);
  }

  return (
    <main className="botany-auth">
      <section className="botany-auth-main">
        <Brand to="/auth" />
        <div className="botany-auth-inner">
          <div className="botany-auth-switch" aria-label="Account options">
            <button type="button" aria-pressed={showLogin} onClick={() => setShowLogin(true)}>Sign in</button>
            <button type="button" aria-pressed={!showLogin} onClick={() => setShowLogin(false)}>Create account</button>
          </div>
          <h1>{showLogin ? "Welcome back." : "Start exploring."}</h1>
          <p className="botany-auth-intro">
            {showLogin ? "Sign in to continue exploring the gardens." : "Create an account to visit the gardens and take the quizzes."}
          </p>
          {showLogin ? <Login initialEmail={createdEmail} /> : <Register onRegistered={finishRegistration} />}
        </div>
      </section>
      <aside className="botany-auth-photo">
        <img src={pathsPhoto} alt="A leafy trail in a tropical garden" fetchPriority="high" />
        <p>Follow the trail.<br /><em>See what grows.</em></p>
      </aside>
    </main>
  );
}
