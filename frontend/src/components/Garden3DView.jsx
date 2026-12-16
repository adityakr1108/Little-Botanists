import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import { getApiBaseUrl } from "../config/api";
import { initGarden } from "../garden3d/initGarden";
import { learningGardens } from "../garden3d/learningGardens";
import LearningGarden from "./LearningGarden";
import "./Garden3DView.css";

export default function Garden3DView() {
  const { slug } = useParams();
  const theme = learningGardens[slug];

  return theme ? <LearningGarden key={slug} slug={slug} theme={theme} /> : <ClassicGarden key={slug} />;
}

function ClassicGarden() {
  const containerRef = useRef(null);
  const { slug } = useParams();
  const { authToken } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!containerRef.current || !slug || !authToken) return;

    const controller = new AbortController();
    let cleanupFn;

    initGarden(containerRef.current, slug, {
      apiBaseUrl: getApiBaseUrl(),
      authToken,
      signal: controller.signal,
    })
      .then(({ cleanup }) => {
        if (controller.signal.aborted) cleanup();
        else cleanupFn = cleanup;
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setError(err.message || "Failed to load garden");
      });

    return () => {
      controller.abort();
      cleanupFn?.();
    };
  }, [slug, authToken]);

  if (!authToken) {
    return (
      <div className="garden3d-fallback">
        <p>Please sign in to view the garden.</p>
        <button type="button" onClick={() => navigate("/auth")}>
          Sign in
        </button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="garden3d-fallback">
        <p>{error}</p>
        <button type="button" onClick={() => navigate("/main")}>
          Back to main
        </button>
      </div>
    );
  }

  return (
    <div className="garden3d-root" ref={containerRef}>
      <button
        type="button"
        className="garden3d-back"
        onClick={() => navigate("/main")}
        aria-label="Back to main"
      >
        ← Back
      </button>
      <div id="loader" className="garden3d-loader">
        <div className="garden3d-loader-circle" />
        <div className="percentage">Loading 0%</div>
      </div>
      <div data-garden-canvas className="garden3d-canvas" />
      <p className="garden3d-controls">Drag to look around. Use WASD or the arrow keys to move.</p>

      <div className="popup garden3d-popup" id="plant-popup" style={{ display: "none" }}>
        <header>
          <h1>NAME</h1>
        </header>
        <div>
          <h2>Scientific Name</h2>
          <p className="description">description.</p>
        </div>
        <section>
          <div>
            <h3>Can treat 🧑‍⚕️</h3>
            <ul className="disease" />
          </div>
          <div>
            <h3>Found in 🌄</h3>
            <ul className="found-in" />
          </div>
        </section>
      </div>

      <div id="tourBanner" className="garden3d-banner" style={{ display: "none" }}>
        <div className="banner-content">
          <p>You&apos;ve completed the tour of all the plants in the garden.</p>
          <button type="button" id="closeBannerButton">
            Start Quiz
          </button>
        </div>
      </div>
    </div>
  );
}
