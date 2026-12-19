export function validGallery(records) {
  return Array.isArray(records) && records.every(
    (record) => Number.isInteger(record?.id) && typeof record.name === "string"
      && typeof record.slug === "string" && typeof record.scientific_name === "string"
      && typeof record.plant_type === "string" && Array.isArray(record.region),
  );
}

export async function readGallery(apiBase, signal) {
  const plants = [];
  const batchSize = 100;
  const base = apiBase.replace(/\/$/, "");

  for (let skip = 0; ; skip += batchSize) {
    const response = await fetch(`${base}/plants/all?skip=${skip}&limit=${batchSize}`, {
      headers: { Accept: "application/json" },
      credentials: "omit",
      redirect: "manual",
      signal,
    });
    if (!response.ok) throw new Error("Plant catalog request failed");
    const page = await response.json();
    if (!validGallery(page) || page.length > batchSize
      || (page.length && plants.at(-1)?.id >= page[0].id)) {
      throw new Error("Unexpected plant catalog page");
    }
    plants.push(...page);
    if (page.length < batchSize) return plants;
  }
}
