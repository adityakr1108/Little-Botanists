const eventName = "first_plant_discovered";
let sent = false;

export function trackFirstPlantDiscovery() {
  // Password-reset links deliberately bypass the site's Google tag.
  if (sent || window.location.hash.startsWith("#reset=") || !Array.isArray(window.dataLayer)) return;

  try {
    if (window.sessionStorage.getItem(eventName) === "1") return;
    window.sessionStorage.setItem(eventName, "1");
  } catch { /* Fall back to deduplication within the current page. */ }

  sent = true;
  window.dataLayer.push({ event: eventName });
}
