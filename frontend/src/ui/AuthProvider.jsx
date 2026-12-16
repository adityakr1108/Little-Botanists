import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";
import { apiUrl } from "../config/api";

const UserContext = createContext();

function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authToken, setAuthToken] = useState(() =>
    localStorage.getItem("token"),
  );
  const user = authToken && session?.token === authToken ? session.user : null;
  const checkingSession = Boolean(authToken && session?.token !== authToken);

  useEffect(() => {
    if (!authToken) return;

    const controller = new AbortController();
    axios.get(apiUrl("user/me"), {
      headers: { Authorization: `Bearer ${authToken}` },
      signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) {
        setSession({ token: authToken, user: data });
      }
    }).catch((error) => {
      if (controller.signal.aborted) return;

      if ([401, 403].includes(error.response?.status)) {
        localStorage.removeItem("token");
        setAuthToken(null);
      }
      setSession({ token: authToken, user: null });
    });

    return () => controller.abort();
  }, [authToken]);

  return (
    <UserContext.Provider value={{ user, checkingSession, setAuthToken, authToken }}>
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
