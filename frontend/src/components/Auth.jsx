import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import { Brand } from "./Navbar";
import { warmAccountApi } from "../config/api";
import { pathsPhoto } from "../config/siteContent";
import Register from "./Register";
import Login from "./Login";
import PasswordRecovery from "./PasswordRecovery";
import GoogleAccess from "./GoogleAccess";

export default function Auth() {
  const [showLogin, setShowLogin] = useState(true);
  const [createdEmail, setCreatedEmail] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [resetNotice, setResetNotice] = useState("");
  const { user, checkingSession, setAuthToken } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const token = location.hash.startsWith("#reset=") ? location.hash.slice(7) : "";
  const recoveryForm = Boolean(token) || recovering;

  useEffect(() => {
    if (token || (!checkingSession && !user)) warmAccountApi();
  }, [checkingSession, token, user]);

  if (!token && checkingSession) return <p className="botany-notice" role="status">Loading your session…</p>;
  if (!token && user) return <Navigate replace to={location.state?.from ?? "/main"} />;

  function returnToSignIn() {
    setRecovering(false);
    setShowLogin(true);
    if (token) navigate("/auth", { replace: true });
  }

  function finishReset(message) {
    localStorage.removeItem("token");
    setAuthToken(null);
    setResetNotice(message);
    returnToSignIn();
  }

  function finishRegistration(email) {
    setCreatedEmail(email);
    setShowLogin(true);
  }

  return (
    <main className="botany-auth">
      <section className="botany-auth-main">
        <Brand />
        <div className="botany-auth-inner">
          {!recoveryForm && <div className="botany-auth-switch" aria-label="Account options">
            <button type="button" aria-pressed={showLogin} onClick={() => setShowLogin(true)}>Sign in</button>
            <button type="button" aria-pressed={!showLogin} onClick={() => setShowLogin(false)}>Create account</button>
          </div>}
          {!recoveryForm && (
            <GoogleAccess key={String(showLogin)} create={!showLogin} onSignedIn={(accessToken) => {
              localStorage.setItem("token", accessToken);
              setAuthToken(accessToken);
            }} />
          )}
          <h1>{recoveryForm ? "Reset your password" : showLogin ? "Sign in to your account" : "Create your account"}</h1>
          <p className="botany-auth-intro">
            {recoveryForm ? (token ? "Use 8 to 16 characters and choose a moderate or strong password." : "Enter the email on your account.")
              : showLogin ? "Sign in to take quizzes and save your results." : "Create an account to take quizzes and keep your results."}
          </p>
          {recoveryForm ? (
            <PasswordRecovery key={token ? "complete" : "request"} token={token} onBack={returnToSignIn} onComplete={finishReset} />
          ) : showLogin ? (
            <>
              {resetNotice && <p className="botany-auth-message" role="status">{resetNotice}</p>}
              <Login initialEmail={createdEmail} />
              <button type="button" className="botany-button quiet" onClick={() => setRecovering(true)}>Forgot password?</button>
            </>
          ) : <Register onRegistered={finishRegistration} />}
        </div>
      </section>
      <aside className="botany-auth-photo">
        <img src={pathsPhoto} alt="A leafy trail in a tropical garden" fetchPriority="high" />
        <p>Follow the trail.<br /><em>See what grows.</em></p>
      </aside>
    </main>
  );
}
