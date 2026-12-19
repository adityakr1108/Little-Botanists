import { Link } from "react-router-dom";
import Garden from "../components/Garden";
import { pathsPhoto, trailCatalog } from "../config/siteContent";

export default function MainPage() {
  const firstTrail = trailCatalog[0];

  return (
    <div className="botany-width botany-home">
      <section className="botany-hero">
        <div className="botany-hero-copy">
          <p className="botany-kicker"><span /> Interactive 3D gardens</p>
          <h1>Explore a garden.<br /><em>Meet its plants.</em></h1>
          <p className="botany-lede">
            Choose from four garden trails. Walk up to a plant and hear what makes it special.
          </p>
          <div className="botany-actions">
            <Link className="botany-button primary" to={"/garden/" + firstTrail.slug}>
              Enter a 3D garden <span aria-hidden="true">↗</span>
            </Link>
            <Link className="botany-button quiet" to="/gallery">Browse plants</Link>
          </div>
        </div>
        <figure className="botany-hero-photo">
          <img src={pathsPhoto} alt="A path winding through lush tropical plants" fetchPriority="high" />
        </figure>
      </section>
      <Garden />
      <section className="botany-home-quiz">
        <div><h2>Try a trail quiz</h2><p>Sign in to save your score.</p></div>
        <Link className="botany-button dark" to="/quiz">Choose a quiz <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
