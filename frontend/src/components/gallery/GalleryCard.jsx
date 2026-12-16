import SpecimenArt from "./SpecimenArt";

export const kinds = {
  flower: "Flowers",
  tree: "Trees",
  leaves: "Leafy plants",
  water: "Water plants",
};

export default function GalleryCard({ plant, onOpen }) {
  return (
    <article className="botany-specimen" data-kind={plant.kind}>
      <button type="button" className="botany-specimen-button" onClick={(event) => onOpen(plant, event.currentTarget)}>
        <div className="botany-specimen-cover">
          <SpecimenArt plant={plant} />
          <span className="botany-specimen-arrow" aria-hidden="true">↗</span>
        </div>
        <div className="botany-specimen-meta">
          <p>{kinds[plant.kind]}</p>
          <h2>{plant.name}</h2>
          {plant.scientific && <i>{plant.scientific}</i>}
        </div>
      </button>
    </article>
  );
}
