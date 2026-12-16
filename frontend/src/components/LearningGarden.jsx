import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import { getApiBaseUrl } from "../config/api";
import { fetchGardenData } from "../garden3d/initGarden";
import { initializeLearningGarden } from "../garden3d/modules/learningScene";
import { useGardenNarration } from "../hooks/useGardenNarration";
import { observationSources } from "../garden3d/learningGardens";
import "./LearningGarden.css";

const movement = [
  ["forward", "↑", "Move forward"],
  ["left", "←", "Move left"],
  ["back", "↓", "Move back"],
  ["right", "→", "Move right"],
];

function Activity({ quiz, close, returnToTrail }) {
  const [answer, setAnswer] = useState(null);
  const correct = answer === quiz.answer;

  return (
    <>
      <div className="learning-card-heading">
        <span>Quick quiz</span>
        <button type="button" onClick={close} aria-label="Close quiz">×</button>
      </div>
      <h2>{quiz.question}</h2>
      <div className="learning-options">
        {quiz.choices.map((choice, index) => (
          <button
            type="button"
            key={choice}
            aria-pressed={answer === index}
            disabled={correct}
            onClick={() => setAnswer(index)}
          >
            {choice}
          </button>
        ))}
      </div>
      {answer !== null && (
        <p className="learning-feedback" role="status">
          {correct ? "You got it! " + quiz.explanation : "Try another answer. You can open your field notes for a clue."}
        </p>
      )}
      {correct && (
        <button type="button" className="learning-primary" onClick={returnToTrail}>
          Back to the trail
        </button>
      )}
    </>
  );
}

export default function LearningGarden({ slug, theme }) {
  const { authToken } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialStop = params.get("plant");
  const { announce, enabled, play, speaking, stop, supported, toggleNarration } = useGardenNarration();
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const [panel, setPanel] = useState("welcome");
  const [stops, setStops] = useState(theme.stops);
  const [discovered, setDiscovered] = useState(() => new Set());
  const [activeId, setActiveId] = useState(null);
  const [ready, setReady] = useState(false);
  const [modelStatus, setModelStatus] = useState({});
  const [error, setError] = useState(null);
  const active = stops.find((stop) => stop.id === activeId);
  const nextStop = stops.find((stop) => !discovered.has(stop.id));

  useEffect(() => {
    const controller = new AbortController();
    const container = containerRef.current;
    let world;

    function findPlant(id) {
      if (controller.signal.aborted) return;
      const stop = world?.stops.find((item) => item.id === id);
      announce(stop ?? null);
      if (!stop) return;
      setDiscovered((previous) => previous.has(id) ? previous : new Set([...previous, id]));
      setActiveId(id);
      setPanel((previous) => previous === "quiz" || previous === "notes" ? previous : "plant");
    }

    async function start() {
      try {
        const data = await fetchGardenData(slug, getApiBaseUrl(), authToken, controller.signal);
        controller.signal.throwIfAborted();
        world = initializeLearningGarden(container, data, theme, {
          signal: controller.signal,
          onNearby: findPlant,
          onModelStatus: (id, status) => setModelStatus((current) => ({ ...current, [id]: status })),
        });
        sceneRef.current = world;
        setStops(world.stops);
        setReady(true);
        if (initialStop) world.visit(initialStop);
      } catch (reason) {
        if (controller.signal.aborted) return;
        console.error(reason);
        setError("This garden could not open. Go back and try again.");
      }
    }

    start();

    return () => {
      controller.abort();
      announce(null);
      stop();
      world?.cleanup();
      sceneRef.current = null;
    };
  }, [announce, authToken, initialStop, slug, stop, theme]);

  function visit(id) {
    sceneRef.current?.visit(id);
    setPanel("plant");
  }

  function togglePanel(name) {
    setPanel((previous) => previous === name ? null : name);
  }

  return (
    <main className="learning-garden" style={{ "--trail-accent": theme.accent }}>
      <div ref={containerRef} className="learning-stage">
        <div data-garden-canvas className="learning-canvas" />
      </div>

      <header className="learning-header">
        <button type="button" className="learning-back" onClick={() => navigate("/main")}>
          ← <span>All gardens</span>
        </button>
        <div className="learning-title">
          <p>{theme.title}</p>
          <h1>{theme.topic}</h1>
        </div>
        <div className="learning-tools">
          {supported && (
            <button type="button" className="learning-narration" aria-label="Automatic narration"
              aria-pressed={enabled} onClick={toggleNarration}>
              {enabled ? "Sound on" : "Sound off"}
            </button>
          )}
          <button type="button" aria-expanded={panel === "notes"} onClick={() => togglePanel("notes")}>
            Field notes
          </button>
          <button type="button" aria-expanded={panel === "quiz"} onClick={() => togglePanel("quiz")}>
            Quick quiz
          </button>
        </div>
      </header>

      {!ready && (
        <div className="learning-loading" role={error ? "alert" : "status"}>
          {error ?? "Opening the garden…"}
        </div>
      )}

      <div className="learning-bottom">
        <div className="learning-status" aria-live="polite">
          <strong>{discovered.size} / {stops.length}</strong> plants found
        </div>
        <p>Drag to look. Use the arrow keys or tap the controls to move.</p>
      </div>

      <div className="learning-movement" aria-label="Movement controls">
        {movement.map(([direction, arrow, name]) => (
          <button type="button" key={direction} data-direction={direction} aria-label={name}
            disabled={!ready}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              sceneRef.current?.beginMovement(direction);
            }}
            onLostPointerCapture={() => sceneRef.current?.endMovement(direction)}
            onClick={(event) => {
              if (event.detail === 0) sceneRef.current?.step(direction);
            }}>
            {arrow}
          </button>
        ))}
      </div>

      {panel && (
        <aside className="learning-card" data-panel={panel} aria-label="Garden study guide">
          {panel === "welcome" && (
            <>
              <div className="learning-card-heading">
                <span>Explore the trail</span>
                <button type="button" onClick={() => setPanel(null)} aria-label="Close trail guide">×</button>
              </div>
              <h2>{theme.introduction}</h2>
              <p>Walk up to a plant to discover it. With sound on, you’ll hear its story automatically.</p>
              <button type="button" className="learning-primary" disabled={!ready}
                onClick={() => visit(stops[0].id)}>
                Find the first plant →
              </button>
            </>
          )}

          {panel === "plant" && active && (
            <>
              <div className="learning-card-heading">
                <span>Stop {active.number} of {stops.length}</span>
                <button type="button" onClick={() => {
                  stop();
                  setPanel(null);
                }} aria-label="Close plant details">×</button>
              </div>
              <div aria-live="polite">
                <h2>{active.name}</h2>
                {active.scientific && <p className="learning-scientific">{active.scientific}</p>}
                {modelStatus[active.id] !== "ready" && (
                  <p className="learning-model-status" role="status">
                    {modelStatus[active.id] === "error" ? "3D model unavailable" : "Loading 3D plant…"}
                  </p>
                )}
                <p>{active.fact}</p>
                <p className="learning-prompt"><strong>Look closely</strong>{active.prompt}</p>
              </div>
              <div className="learning-card-actions">
                {supported && (
                  <button type="button" onClick={() => play(active, true)}>
                    {speaking === active.id ? "Reading…" : "Read aloud"}
                  </button>
                )}
                <button type="button" className="learning-primary"
                  onClick={() => nextStop ? visit(nextStop.id) : setPanel("quiz")}>
                  {nextStop ? "Next plant →" : "Try the quiz →"}
                </button>
              </div>
            </>
          )}

          {panel === "notes" && (
            <>
              <div className="learning-card-heading">
                <span>Field notes</span>
                <button type="button" onClick={() => setPanel(null)} aria-label="Close field notes">×</button>
              </div>
              <h2>Choose a plant to visit</h2>
              <ol className="learning-stops">
                {stops.map((stop) => (
                  <li key={stop.id}>
                    <button type="button" disabled={!ready} onClick={() => visit(stop.id)}>
                      <span className="learning-stop-number">{stop.number}</span>
                      <span>{stop.name}</span>
                      {discovered.has(stop.id) && <span className="learning-found">Found</span>}
                    </button>
                  </li>
                ))}
              </ol>
              <details className="learning-sources">
                <summary>Sources for teachers</summary>
                <ul>
                  {observationSources.map(([label, url]) => (
                    <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>
                  ))}
                </ul>
              </details>
            </>
          )}

          {panel === "quiz" && <Activity quiz={theme.quiz} close={() => setPanel(null)}
            returnToTrail={() => setPanel(null)} />}
        </aside>
      )}
    </main>
  );
}
