import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import GardenSlide from "./GardenSlide";
import { learningGardens } from "../../garden3d/learningGardens";

function GardenCarousel({ gardens, slideImages, isLoading }) {
  const [idx, setIdx] = useState(0);

  const safeIdx = Math.min(Math.max(0, idx), (gardens?.length ?? 1) - 1);
  const currentGarden = gardens?.[safeIdx];
  const lesson = learningGardens[currentGarden?.slug];
  const currentImage = slideImages[safeIdx % slideImages.length];

  const goNext = useCallback(() => {
    setIdx((i) => (i + 1) % Math.max(1, gardens?.length ?? 1));
  }, [gardens?.length]);

  const goPrev = useCallback(() => {
    setIdx((i) => {
      const n = Math.max(1, gardens?.length ?? 1);
      return (i - 1 + n) % n;
    });
  }, [gardens?.length]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-400 border-t-transparent" />
        <span className="ml-3 text-lg text-emerald-100">Loading gardens…</span>
      </div>
    );
  }

  if (!gardens?.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-emerald-100">
        <p className="text-lg">No gardens yet.</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <GardenSlide
        imageSrc={currentImage}
        imageAlt={currentGarden?.title ?? "Garden"}
        title={currentGarden?.title ?? ""}
        description={lesson?.introduction ?? currentGarden?.description ?? ""}
      />

      <button
        type="button"
        aria-label="Previous garden"
        onClick={goPrev}
        className="absolute left-6 top-1/2 z-20 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-800/90 text-2xl text-white shadow-lg transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-400"
      >
        ←
      </button>
      <button
        type="button"
        aria-label="Next garden"
        onClick={goNext}
        className="absolute right-6 top-1/2 z-20 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-800/90 text-2xl text-white shadow-lg transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-400"
      >
        →
      </button>

      <Link
        to={`/garden/${currentGarden?.slug ?? ""}`}
        className="absolute bottom-24 left-1/2 z-20 -translate-x-1/2 rounded-xl bg-emerald-700 px-8 py-4 text-xl font-semibold text-white shadow-lg transition hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
      >
        Explore in 3D →
      </Link>

      <div className="absolute bottom-12 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {(gardens ?? []).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to garden ${i + 1}`}
            onClick={() => setIdx(i)}
            className={`h-2 rounded-full transition-all ${
              i === safeIdx ? "w-8 bg-emerald-400" : "w-2 bg-white/50 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default GardenCarousel;
