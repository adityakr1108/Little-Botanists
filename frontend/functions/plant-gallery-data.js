import { serveSnapshot } from "./_shared/publicSnapshot.js";
import { readGallery, validGallery } from "../src/lib/plantGallery.js";

export function onRequestGet(context) {
  return serveSnapshot(context, {
    key: "little-botanists:public:v1:gallery",
    headers: { "Access-Control-Allow-Origin": "*" },
    valid: validGallery,
    load(signal) {
      const backend = new URL(context.env.VITE_API_BASE_URL);
      if (backend.protocol !== "https:" || backend.href !== backend.origin + "/") {
        throw new Error("Expected a Little Botanists API origin");
      }
      return readGallery(backend.origin, signal);
    },
  });
}
