import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";
import { apiUrl } from "../config/api";

const UserContext = createContext();

function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [retry, setRetry] = useState(0);
  const [authToken, setAuthToken] = useState(() =>
    localStorage.getItem("token"),
  );
  const user = authToken && session?.token === authToken ? session.user : null;
  const checkingSession = Boolean(authToken && (session?.token !== authToken || session?.retry !== retry));
  const sessionUnavailable = !checkingSession && Boolean(authToken && session?.unavailable);

  function retrySession() {
    setRetry(value => value + 1);
  }

  useEffect(() => {
    if (!authToken) return;

    const controller = new AbortController();
    let retryTimer;
    function restore(attempt) {
      axios.get(apiUrl("user/me"), {
        headers: { Authorization: `Bearer ${authToken}` },
        signal: controller.signal,
        timeout: 25_000,
      }).then(({ data }) => {
        if (!controller.signal.aborted) setSession({ token: authToken, user: data, retry });
      }).catch(error => {
        if (controller.signal.aborted) return;
        if (error.response?.status === 401) {
          if (localStorage.getItem("token") === authToken) localStorage.removeItem("token");
          setAuthToken(current => current === authToken ? null : current);
          return;
        }
        if (attempt < 2) {
          retryTimer = setTimeout(() => restore(attempt + 1), 1000 * (attempt + 1));
          return;
        }
        setSession(current => ({
          token: authToken,
          user: current?.token === authToken ? current.user : null,
          unavailable: true,
          retry,
        }));
      });
    }

    restore(0);
    return () => {
      controller.abort();
      clearTimeout(retryTimer);
    };
  }, [authToken, retry]);

  useEffect(() => {
    function syncToken(event) {
      if (event.key === "token" || event.key === null) setAuthToken(localStorage.getItem("token"));
    }
    window.addEventListener("storage", syncToken);
    return () => window.removeEventListener("storage", syncToken);
  }, []);

  async function signOut() {
    if (authToken) {
      try {
        await axios.post(apiUrl("user/logout"), null, {
          headers: { Authorization: `Bearer ${authToken}` },
          timeout: 25_000,
        });
      } catch (error) {
        if (error.response?.status !== 401) throw error;
      }
    }
    if (localStorage.getItem("token") === authToken) localStorage.removeItem("token");
    setAuthToken(current => current === authToken ? null : current);
    setSession(current => current?.token === authToken ? null : current);
  }

  function markGoogleLinked() {
    setSession(current => current?.token === authToken && current.user
      ? { ...current, user: { ...current.user, google_linked: true } }
      : current);
  }

  return (
    <UserContext.Provider value={{ user, checkingSession, sessionUnavailable, retrySession, setAuthToken, authToken, signOut, markGoogleLinked }}>
      {children}
    </UserContext.Provider>
  );
}

function useAuth() {
  const context = useContext(UserContext);
  if (context === undefined)
    throw new Error("AuthContext was usd outside the provider");
  return context;
}

export { AuthProvider, useAuth };
