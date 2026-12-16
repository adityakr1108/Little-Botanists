import Gallery from "./Gallery";
import Garden from "./Garden";
import Quizz from "./Quizz";

function HeroSection({ selectedsection }) {
  return (
    <div className="p-8">
      {selectedsection === "Gallery" && <Gallery />}
      {selectedsection === "Garden" && <Garden />}
      {selectedsection === "Quizz" && <Quizz />}
    </div>
  );
}

export default HeroSection;
