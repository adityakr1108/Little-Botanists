import { Link } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import { useGardens } from "../hooks/useGardens";
import { gardenImages, pathsPhoto } from "../config/siteContent";
import { learningGardens } from "../garden3d/learningGardens";

export default function Garden() {
  const { authToken } = useAuth();
  const { gardens, loading, error } = useGardens(authToken);

  return (
    <section id="gardens" className="botany-gardens" aria-labelledby="garden-heading">
      <div className="botany-section-heading">
        <h2 id="garden-heading">Choose a garden</h2>
        <p>Pick a trail and see what grows there.</p>
      </div>
      {loading && <p className="botany-notice" role="status">Loading gardens…</p>}
      {error && <p className="botany-notice" role="alert">Could not load the gardens. Try refreshing the page.</p>}
      {!loading && !error && !gardens?.length && <p className="botany-notice">No gardens are available yet.</p>}
      <div className="botany-trails">
        {gardens?.map(({ slug, title, description }) => {
          const lesson = learningGardens[slug];
          const visual = gardenImages[slug];
          return (
            <Link className="botany-trail" data-tone={visual?.tone ?? "sage"} key={slug} to={"/garden/" + slug}>
              <div className="botany-trail-photo">
                <img src={visual?.src ?? pathsPhoto} alt="" loading="lazy" width="400" height="230" />
                <span aria-hidden="true">↗</span>
              </div>
              <div className="botany-trail-copy">
                <p>{title}</p>
                <h3>{lesson?.topic ?? title}</h3>
                <div>{lesson?.introduction ?? description}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
