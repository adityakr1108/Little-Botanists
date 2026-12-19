import { Link } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import { useGardens } from "../hooks/useGardens";
import { pathsPhoto, trailCatalog } from "../config/siteContent";

const builtInSlugs = new Set(trailCatalog.map((trail) => trail.slug));

export default function Garden() {
  const { authToken } = useAuth();
  const { gardens } = useGardens(authToken);
  const extraGardens = (gardens ?? []).filter(({ slug }) => !builtInSlugs.has(slug));

  return (
    <section id="gardens" className="botany-gardens" aria-labelledby="garden-heading">
      <div className="botany-section-heading">
        <h2 id="garden-heading">Choose a garden</h2>
        <p>Anyone can explore the 3D gardens. Sign in when you’re ready for a quiz.</p>
      </div>
      <div className="botany-trails">
        {[...trailCatalog, ...extraGardens].map(({ slug, title, topic, introduction, description, src, tone }) => (
          <Link className="botany-trail" data-tone={tone ?? "sage"} key={slug} to={"/garden/" + slug}>
            <div className="botany-trail-photo">
              <img src={src ?? pathsPhoto} alt="" loading="lazy" width="400" height="230" />
              <span aria-hidden="true">↗</span>
            </div>
            <div className="botany-trail-copy">
              {topic && <p>{title}</p>}
              <h3>{topic ?? title}</h3>
              <div>{introduction ?? description}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
