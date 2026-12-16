const assetBase = (import.meta.env.VITE_ASSET_BASE_URL ?? "").trim().replace(/\/+$/, "");

export function assetUrl(key, localUrl) {
  const path = key.replace(/^\/+/, "");
  if (assetBase) return assetBase + "/" + path;
  return localUrl ?? import.meta.env.BASE_URL + path;
}
