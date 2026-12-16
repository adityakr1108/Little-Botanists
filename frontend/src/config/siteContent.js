import fieldPath from "../assets/coro_1.webp";
import woodland from "../assets/coro_2.webp";
import floral from "../assets/c1.jpg";
import plantShapes from "../assets/c2.jpg";
import herbBench from "../assets/c3.jpg";
import { assetUrl } from "./assets.js";
import { learningGardens } from "../garden3d/learningGardens";

export const pathsPhoto = assetUrl("media/coro_1.webp", fieldPath);
export const gardenImages = {
  "antioxidant-garden": { src: assetUrl("media/c2.jpg", plantShapes), tone: "peach" },
  "aromatic-garden": { src: assetUrl("media/c1.jpg", floral), tone: "lilac" },
  "ancient-garden": { src: assetUrl("media/coro_2.webp", woodland), tone: "sage" },
  "therapeutic-herbs": { src: assetUrl("media/c3.jpg", herbBench), tone: "honey" },
};

export const trailCatalog = Object.entries(learningGardens).map(([slug, lesson]) => ({
  slug,
  ...lesson,
  ...gardenImages[slug],
}));

const plantsById = new Map();
for (const trail of trailCatalog) {
  for (const stop of trail.stops) {
    if (plantsById.has(stop.id)) {
      plantsById.get(stop.id).trails.push({ slug: trail.slug, topic: trail.topic });
    } else {
      plantsById.set(stop.id, { ...stop, trails: [{ slug: trail.slug, topic: trail.topic }] });
    }
  }
}
export const specimenCatalog = [...plantsById.values()];

export const specimenCells = {
  hibiscus: 0, ficus_bonsai: 1, dandelion: 2, cactus: 3,
  jasmine: 4, lavender: 5, orchid: 6, lotus: 7,
  rosemary: 8, echinacea: 9, pine: 10, "aloe-vera": 11,
};
