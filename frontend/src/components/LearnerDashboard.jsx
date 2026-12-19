import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiUrl } from "../config/api";
import { trailCatalog } from "../config/siteContent";
import { useAuth } from "../ui/AuthProvider";

const dates = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export default function LearnerDashboard() {
  const { authToken } = useAuth();
  const [history, setHistory] = useState(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(apiUrl("quiz/trail/attempts"), {
      headers: { Authorization: "Bearer " + authToken },
      signal: controller.signal,
    }).then(response => {
      if (!response.ok) throw new Error("Quiz history unavailable");
      return response.json();
    }).then(records => {
      if (!controller.signal.aborted) setHistory(records);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [authToken, revision]);

  return (
    <div className="botany-width learner-dashboard">
      <header className="learner-progress-header">
        <div>
          <h1>My quiz progress</h1>
          <p>Revisit your recent scores and choose a garden to practice.</p>
        </div>
        <Link to="/profile" className="botany-button quiet">My profile</Link>
      </header>
      {error ? <div role="alert" className="learner-panel">
        <p>Quiz history could not load.</p>
        <button type="button" className="botany-button quiet" onClick={() => { setError(false); setRevision(value => value + 1); }}>Try again</button>
      </div> : !history ? <p role="status">Loading your quiz history…</p> : <>
        <section aria-labelledby="learner-garden-scores">
          <h2 id="learner-garden-scores">Scores by garden</h2>
          <div className="learner-grid">
            {trailCatalog.map(trail => {
              const scores = history.filter(attempt => attempt.garden === trail.slug);
              const best = scores.length ? Math.max(...scores.map(attempt => attempt.score)) : null;
              return <article key={trail.slug} className="learner-panel">
                <img className="learner-trail-photo" src={trail.src} alt="" loading="lazy" width="320" height="112" />
                <div className="learner-trail-body">
                  <h3>{trail.title}</h3>
                  {best === null ? <p>No attempts yet</p> : <p><strong>{best} / 3</strong> best of {scores.length} {scores.length === 1 ? "recent attempt" : "recent attempts"}</p>}
                  <Link className="botany-button quiet" aria-label={(best === null ? "Take quiz for " : "Retake quiz for ") + trail.title} to={"/quiz?garden=" + trail.slug}>
                    {best === null ? "Take quiz" : "Retake quiz"}
                  </Link>
                </div>
              </article>;
            })}
          </div>
        </section>
        <section aria-labelledby="learner-recent">
          <h2 id="learner-recent">Recent attempts</h2>
          {history.length === 0 ? <p className="learner-panel">Complete a quiz to see your result here.</p>
            : <ul className="learner-panel learner-attempts">
              {history.map(attempt => <li key={attempt.attempt_id}>
                <span>{trailCatalog.find(trail => trail.slug === attempt.garden)?.title ?? attempt.garden}</span>
                <strong>{attempt.score} / 3</strong>
                <time dateTime={attempt.submitted_at}>{dates.format(new Date(attempt.submitted_at))}</time>
              </li>)}
            </ul>}
        </section>
      </>}
    </div>
  );
}
