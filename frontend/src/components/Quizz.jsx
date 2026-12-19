import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { trailCatalog } from "../config/siteContent";
import { useAuth } from "../ui/AuthProvider";
import { apiUrl } from "../config/api";
import SpecimenArt from "./gallery/SpecimenArt";

const question = (prompt, choices, answer, explanation, picture) => ({
  question: prompt, choices, answer, explanation, picture,
});

const followups = {
  "antioxidant-garden": [
    question("What do we call the leafy top of a tree?", ["The roots", "The canopy", "The petals"], 1,
      "The canopy is the leafy top of a tree.", ["ficus_bonsai", "Bonsai"]),
    question("Which flower has a raised, cone-shaped center?", ["Coneflower", "Jasmine", "Lotus"], 0,
      "A coneflower gets its name from its cone-shaped center.", ["echinacea", "Coneflower"]),
  ],
  "aromatic-garden": [
    question("Which plant has small purple flowers along tall stems?", ["Rhubarb", "Lavender", "Lotus"], 1,
      "Lavender flowers grow in spikes along tall stems.", ["lavender", "Lavender"]),
    question("Which plant has narrow, needle-like leaves?", ["Orchid", "Lotus", "Rosemary"], 2,
      "Rosemary’s leaves are narrow. Compare them with the lotus’s round leaves.", ["rosemary", "Rosemary"]),
  ],
  "ancient-garden": [
    question("What is one small part of a divided leaf called?", ["A cone", "A leaflet", "A trunk"], 1,
      "A leaflet is one small part of a larger, divided leaf."),
    question("Which tree’s branches often hang down?", ["Willow", "Pine", "Neem"], 0,
      "Many willows have branches that bend or hang down."),
  ],
  "therapeutic-herbs": [
    question("What can you spot along a tulsi stem?", ["A row of cones", "Pairs of leaves", "Floating pads"], 1,
      "Look for pairs of tulsi leaves on opposite sides of the stem."),
    question("Which pair has the most different leaf shapes?", ["Aloe and ginger", "Two ginger leaves", "Two aloe leaves"], 0,
      "Aloe has thick leaves, while ginger has long, thin leaves along its stems.", ["aloe-vera", "Aloe"]),
  ],
};

function QuizRound({ trail, changeTrail }) {
  const { authToken } = useAuth();
  const [attemptId, setAttemptId] = useState(() => crypto.randomUUID());
  const [saveStatus, setSaveStatus] = useState("");
  const [savedScore, setSavedScore] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [index, setIndex] = useState(0);
  const questions = [trail.quiz, ...followups[trail.slug]];
  const total = questions.length;
  const complete = index === total;
  const current = questions[index];
  const answer = answers[index];
  const score = answers.reduce((sum, value, i) => sum + Number(value === questions[i].answer), 0);

  async function saveResult() {
    setSaveStatus("saving");
    try {
      const response = await fetch(apiUrl("quiz/trail/attempts"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + authToken },
        body: JSON.stringify({ attempt_id: attemptId, garden: trail.slug, answers }),
      });
      if (!response.ok) throw new Error("Unable to save quiz result");
      const result = await response.json();
      setSavedScore(result.score);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("failed");
    }
  }

  function restart() {
    setAttemptId(crypto.randomUUID());
    setSaveStatus("");
    setSavedScore(null);
    setAnswers([]);
    setIndex(0);
  }

  if (complete) {
    return (
      <section className="botany-quiz-panel botany-quiz-finish" aria-live="polite">
        <p className="botany-kicker">Trail complete</p>
        <strong className="botany-score">{savedScore ?? score}<span> / {total}</span></strong>
        <h1>Good exploring!</h1>
        <p>You got {savedScore ?? score} out of {total} correct on {trail.topic}.</p>
        <p role="status">{saveStatus === "saved" ? "Result saved to your account."
          : saveStatus === "failed" ? "Your result could not be saved. Try saving again." : "Saving your result…"}</p>
        {saveStatus === "failed" && <button type="button" className="botany-button quiet" onClick={saveResult}>Retry saving</button>}
        <div className="botany-actions">
          <button type="button" className="botany-button primary" onClick={restart} disabled={saveStatus === "saving"}>Try again</button>
          <button type="button" className="botany-button quiet" onClick={changeTrail}>Choose another quiz</button>
          {saveStatus === "saved" && <Link className="botany-button quiet" to="/progress">My progress</Link>}
          <Link className="botany-button quiet" to={"/garden/" + trail.slug}>Visit the trail ↗</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="botany-quiz-panel">
      <button type="button" className="botany-quiz-back" onClick={changeTrail}>← All quizzes</button>
      <div className="botany-progress-label"><span>{trail.topic}</span><span>Question {index + 1} of {total}</span></div>
      <progress aria-label="Quiz progress" max={total} value={index + Number(answer !== undefined)} />
      <h1>{current.question}</h1>
      {current.picture && answer !== undefined && (
        <div className="botany-quiz-picture">
          <SpecimenArt plant={{ id: current.picture[0], name: current.picture[1] }} />
        </div>
      )}
      <div className="botany-answers" aria-label="Possible answers">
        {current.choices.map((choice, position) => (
          <button key={choice} type="button" disabled={answer !== undefined}
            data-result={answer === undefined ? undefined : position === current.answer ? "correct" : position === answer ? "incorrect" : undefined}
            onClick={() => setAnswers((previous) => previous.length === index ? [...previous, position] : previous)}>
            <span className="botany-letter" aria-hidden="true">{["A", "B", "C"][position]}</span>{choice}
          </button>
        ))}
      </div>
      {answer !== undefined && (
        <div className="botany-quiz-feedback">
          <p role="status"><strong>{answer === current.answer ? "That’s right!" : "Good try."}</strong> {current.explanation}</p>
          <button type="button" className="botany-button primary" onClick={() => {
            setIndex(index + 1);
            if (index + 1 === total) void saveResult();
          }}>
            {index + 1 === total ? "See your result" : "Next question"} →
          </button>
        </div>
      )}
    </section>
  );
}

export default function Quizz() {
  const [params, setParams] = useSearchParams();
  const chosen = trailCatalog.find((trail) => trail.slug === params.get("garden"));

  return (
    <div className="botany-width botany-quizzes">
      {chosen ? <QuizRound key={chosen.slug} trail={chosen} changeTrail={() => setParams({})} /> : (
        <>
          <section className="botany-page-intro">
            <p className="botany-kicker"><span /> After the trail</p>
            <h1>Garden quizzes</h1>
            <p className="botany-lede">Choose a trail and answer three questions about what you saw.</p>
          </section>
          <div className="botany-trails botany-quiz-choices">
            {trailCatalog.map((trail) => (
              <Link className="botany-trail" key={trail.slug} data-tone={trail.tone}
                to={"/quiz?garden=" + trail.slug}>
                <div className="botany-trail-photo"><img src={trail.src} alt="" loading="lazy" /><span aria-hidden="true">→</span></div>
                <div className="botany-trail-copy"><p>{trail.title}</p><h2>{trail.topic}</h2><div>Start quiz →</div></div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
