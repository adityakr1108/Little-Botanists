import { assetUrl } from "../../config/assets.js";
import specimens from "../../assets/botanical-specimens.png";
import additionalSpecimens from "../../assets/botanical-specimens-trails.webp";
import { specimenCells } from "../../config/siteContent";

const additionalCells = new Map([
  ["moringa", 0], ["ficus_ginseng", 1], ["pothos", 2],
  ["rhubarb", 3], ["tulsi", 4], ["neem", 5],
  ["willow", 6], ["hawthorn", 7], ["african_olive", 8],
]);

export default function SpecimenArt({ plant, detail = false }) {
  if (plant.photo) {
    return <img className="botany-specimen-photo" src={import.meta.env.BASE_URL + plant.photo.path}
      alt={plant.photoLabel ?? plant.name}
      loading={detail ? "eager" : "lazy"} decoding="async" />;
  }
  const localIndex = additionalCells.get(plant.id);
  const extra = localIndex !== undefined;
  const index = localIndex ?? specimenCells[plant.id];
  if (index == null) {
    return <span aria-hidden="true" data-kind={plant.kind} className="botany-specimen-symbol"><i /><i /><i /></span>;
  }

  const columns = extra ? 3 : 4;
  const x = index % columns * 100 / (columns - 1);
  const y = Math.floor(index / columns) * 50;
  const source = extra ? additionalSpecimens : assetUrl("media/botanical-specimens.png", specimens);
  return <span className="botany-atlas" role="img" aria-label={"Illustration of " + plant.name}
    style={{ backgroundImage: "url(" + source + ")", backgroundPosition: x + "% " + y + "%",
      ...(extra && { backgroundSize: "300% 300%", maskImage: "none" }),
    }} />;
}
