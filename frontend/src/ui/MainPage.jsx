import { Link } from "react-router-dom";
import Garden from "../components/Garden";
import { pathsPhoto, trailCatalog } from "../config/siteContent";

export default function MainPage() {
  const firstTrail = trailCatalog[0];

  return (
    <div className="botany-width botany-home">
      <section className="botany-hero">
        <div className="botany-hero-copy">
          <p className="botany-kicker"><span /> The virtual garden</p>
          <h1>Small explorers.<br /><em>Big discoveries.</em></h1>
          <p className="botany-lede">
            Step into four 3D gardens, get close to plants, and listen to what makes each one special.
          </p>
          <div className="botany-actions">
            <Link className="botany-button primary" to={"/garden/" + firstTrail.slug}>
              Start exploring <span aria-hidden="true">↗</span>
            </Link>
            <Link className="botany-button quiet" to="/gallery">Browse plants</Link>
          </div>
        </div>
        <figure className="botany-hero-photo">
          <img src={pathsPhoto} alt="A path winding through lush tropical plants" fetchPriority="high" />
          <figcaption><span aria-hidden="true">✿</span> Find a plant. Hear its story.</figcaption>
        </figure>
      </section>
      <Garden />
      <section className="botany-home-quiz">
        <div><p className="botany-kicker">After the trail</p><h2>What did you notice?</h2></div>
        <Link className="botany-button dark" to="/quiz">Try a quick quiz <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
