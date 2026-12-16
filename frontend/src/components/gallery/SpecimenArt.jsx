import { assetUrl } from "../../config/assets.js";
import specimens from "../../assets/botanical-specimens.png";
import { specimenCells } from "../../config/siteContent";

export default function SpecimenArt({ plant }) {
  const index = specimenCells[plant.id];
  if (index == null) {
    return <span aria-hidden="true" data-kind={plant.kind} className="botany-specimen-symbol"><i /><i /><i /></span>;
  }

  const x = index % 4 * 100 / 3;
  const y = Math.floor(index / 4) * 50;
  return <span className="botany-atlas" role="img" aria-label={"Illustration of " + plant.name}
    style={{ backgroundImage: "url(" + assetUrl("media/botanical-specimens.png", specimens) + ")", backgroundPosition: x + "% " + y + "%" }} />;
}
