import { useEffect, useRef, useState } from "react";
import { apiUrl } from "../config/api";

const productionClientId = window.location.hostname === "littlegarden.adityakr1108.tech"
  ? "396115621702-timc54v19tl16pt37mak9tapik17qud8.apps.googleusercontent.com"
  : "";
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || productionClientId;
let googleLibrary;

function loadGoogleLibrary() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (!googleLibrary) {
    googleLibrary = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = () => {
        if (window.google?.accounts?.id) resolve(window.google.accounts.id);
        else reject(new Error("Google sign-in is unavailable."));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("Google sign-in is unavailable."));
      };
      document.head.appendChild(script);
    }).catch(error => {
      googleLibrary = undefined;
      throw error;
    });
  }
  return googleLibrary;
}

function toHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

export default function GoogleAccess({ authToken, create = false, onSignedIn }) {
  const buttonRef = useRef(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [linked, setLinked] = useState(false);
  const submitRef = useRef(null);
  const requestRef = useRef(null);
  const activeRequest = useRef(false);

  async function submit(proof) {
    if (activeRequest.current || requestRef.current?.signal.aborted) return;
    activeRequest.current = true;
    setWorking(true);
    setError("");
    const signal = requestRef.current?.signal;
    try {
      const headers = { "Content-Type": "application/json" };
      if (authToken) headers.Authorization = "Bearer " + authToken;
      const response = await fetch(apiUrl(authToken ? "user/google/link" : "user/google"), {
        method: "POST",
        headers,
        body: JSON.stringify(proof),
        signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Google sign-in failed.");
      if (signal?.aborted) return;
      if (authToken) setLinked(true);
      else if (data.access_token) onSignedIn(data.access_token);
      else throw new Error("Google sign-in did not complete.");
    } catch (reason) {
      if (!signal?.aborted) setError(reason.message || "Google sign-in failed. Try again.");
    } finally {
      activeRequest.current = false;
      if (!signal?.aborted) setWorking(false);
    }
  }

  useEffect(() => { submitRef.current = submit; });

  useEffect(() => {
    if (!clientId) return;
    const controller = new AbortController();
    requestRef.current = controller;
    const container = buttonRef.current;
    let verifier;

    async function mountButton() {
      try {
        verifier = toHex(crypto.getRandomValues(new Uint8Array(32)));
        const nonce = toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
        const google = await loadGoogleLibrary();
        if (controller.signal.aborted) return;
        google.initialize({
          client_id: clientId,
          nonce,
          callback: ({ credential }) => {
            if (!controller.signal.aborted && credential) submitRef.current({ credential, verifier });
          },
        });
        google.renderButton(container, { theme: "outline", size: "large", text: authToken ? "continue_with" : create ? "signup_with" : "signin_with" });
      } catch (reason) {
        if (!controller.signal.aborted) setError(reason.message || "Google sign-in is unavailable.");
      }
    }

    mountButton();
    return () => {
      controller.abort();
      container?.replaceChildren();
    };
  }, [authToken, create]);

  if (!clientId) return null;
  return (
    <div className={authToken ? "botany-auth-form" : "botany-auth-form botany-auth-google"}>
      {authToken && <h2>Link Google sign-in</h2>}
      <div ref={buttonRef} hidden={linked} />
      {working && <p role="status">Checking your Google sign-in…</p>}
      {linked && <p className="botany-auth-message" role="status">Google sign-in linked.</p>}
      {error && <p className="botany-auth-message" role="alert">{error}</p>}
      {!authToken && <p className="botany-auth-divider">or use email</p>}
    </div>
  );
}
