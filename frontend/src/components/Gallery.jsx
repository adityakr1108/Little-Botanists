import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getApiBaseUrl } from "../config/api";
import { readGallery, validGallery } from "../lib/plantGallery";
import { specimenCatalog, specimenCells } from "../config/siteContent";
import plantFieldNotes from "../config/plantFieldNotes.json";
import plantPhotos from "../config/plantPhotos.json";
import GalleryCard, { kinds } from "./gallery/GalleryCard";
import SpecimenArt from "./gallery/SpecimenArt";

const pageSize = 12;
const typeLabels = [["all", "All plants"], ...Object.entries(kinds)];
const clean = (value) => String(value ?? "").trim().toLowerCase();
const key = (value) => clean(value).replace(/[^a-z0-9]+/g, "");
const featured = [...specimenCatalog].sort((a, b) => (specimenCells[a.id] ?? 99) - (specimenCells[b.id] ?? 99));
const aliases = new Map([
  ["fiscusginseng", "ficusginseng"],
  ["moringadrumsticktree", "moringa"],
  ["amalakiindiangooseberry", "amlaindiangooseberry"],
  ["satavari", "shatavari"],
  ["nagarmothanutgrass", "nagarmotha"],
  ["fennelseed", "fennel"],
]);
const plantKey = (value) => aliases.get(key(value)) ?? key(value);
const taxonKey = (name) => clean(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const botanicalReferences = {
  "centella-asiatica": "https://plants.ces.ncsu.edu/plants/centella-asiatica/",
  "coriandrum-sativum": "https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:840760-1/general-information",
  "acorus-calamus": "https://plants.ces.ncsu.edu/plants/acorus-calamus/",
  "convolvulus-pluricaulis": "https://powo.science.kew.org/taxon/266797-1",
};

function categorise(type) {
  const value = clean(type);
  if (/water|aquatic/.test(value)) return "water";
  if (/flower/.test(value)) return "flower";
  if (/tree|shrub/.test(value)) return "tree";
  return "leaves";
}

function mergePlants(records) {
  const plants = new Map(featured.map(plant => [plantKey(plant.id), {
    ...plant,
    photo: plantPhotos[plant.photoKey ?? (plant.id === "dock-brookmint" ? "mentha-cervina" : "")],
    photoLabel: plant.id === "dock-brookmint" ? "Brookmint from the mixed planting" : undefined,
  }]));
  for (const record of records) {
    const name = record.name?.trim().replaceAll("_", " ");
    const identifier = plantKey(record.slug || name);
    if (!identifier || !name) continue;
    const existing = plants.get(identifier);
    const taxon = taxonKey(record.scientific_name);
    const catalogName = record.scientific_name?.trim().replace(/\)$/, "");
    const [fact, prompt] = plantFieldNotes[taxon] ?? [];
    const photo = plantPhotos[taxon];
    if (existing) {
      existing.regions = [...new Set([...(existing.regions ?? []), ...(record.region ?? [])])];
      existing.aliases = [...new Set([...(existing.aliases ?? []), name])];
      continue;
    }
    if (identifier === "triphala") {
      plants.set(identifier, {
        id: "record-" + record.id,
        name,
        kind: "leaves",
        type: "Three-fruit blend",
        fact: "Triphala is a traditional blend of amla, haritaki, and bibhitaki fruits. This photo shows haritaki, one of the three.",
        photo: plantPhotos["terminalia-chebula"],
        photoLabel: "Haritaki, one of the three fruits in Triphala",
        source: "https://mpns.science.kew.org/mpns-portal/drugDetail?drugName=triphala",
        trails: [],
      });
      continue;
    }
    plants.set(identifier, {
      id: "record-" + record.id,
      name,
      scientific: photo?.scientific ?? catalogName,
      aliases: catalogName && photo?.scientific && catalogName !== photo.scientific ? [catalogName] : [],
      kind: categorise(record.plant_type),
      type: record.plant_type,
      regions: record.region ?? [],
      fact,
      prompt,
      photo,
      source: botanicalReferences[taxon],
      trails: [],
    });
  }
  return [...plants.values()];
}

function PlantDetail({ plant, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    if (!element.open) element.showModal();
    return () => {
      if (element.open) element.close();
    };
  }, []);

  return (
    <dialog className="botany-specimen-dialog" ref={dialog} aria-labelledby="specimen-title" onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="botany-dialog-interior">
        <button type="button" className="botany-dialog-close" aria-label="Close plant details"
          onClick={() => dialog.current.close()}>×</button>
        <div className="botany-dialog-art" data-photo={Boolean(plant.photo)}>
          <SpecimenArt plant={plant} detail />
        </div>
        <div className="botany-dialog-body">
          <p className="botany-kicker">{plant.type ?? kinds[plant.kind]}</p>
          <h2 id="specimen-title">{plant.name}</h2>
          {plant.scientific && <p className="botany-species">{plant.scientific}</p>}
          {plant.fact && <p>{plant.fact}</p>}
          {plant.prompt && <p className="botany-detail-prompt"><strong>Look closely</strong>{plant.prompt}</p>}
          {!!plant.regions?.length && <p><strong>Recorded in </strong>{plant.regions.join(", ")}</p>}
          {!!plant.trails.length && (
            <div className="botany-actions">
              {plant.trails.map((trail) => (
                <Link className="botany-button primary" key={trail.slug}
                  to={"/garden/" + trail.slug + "?plant=" + encodeURIComponent(plant.id)}>
                  Visit {trail.topic} <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          )}
          {plant.source && <p className="botany-photo-credit"><a href={plant.source} target="_blank" rel="noreferrer">Botanical reference</a></p>}
          {plant.photo && (
            <p className="botany-photo-credit">
              <a href={plant.photo.source} target="_blank" rel="noreferrer">Photo by {plant.photo.author}</a>
              {" · "}<a href={plant.photo.licenseUrl} target="_blank" rel="noreferrer">{plant.photo.license}</a>
              {" · Resized for the gallery"}
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function Gallery() {
  const [records, setRecords] = useState([]);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [selected, setSelected] = useState(null);
  const [limit, setLimit] = useState(pageSize);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const trigger = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRecords() {
      try {
        const signal = controller.signal;
        const cacheUrl = import.meta.env.VITE_GALLERY_CACHE_URL
          || (import.meta.env.PROD ? "/plant-gallery-data" : "");
        if (cacheUrl) {
          try {
            const response = await fetch(cacheUrl, { signal, credentials: "omit" });
            if (response.ok) {
              const plants = await response.json();
              if (validGallery(plants) && !signal.aborted) {
                setRecords(plants);
                return;
              }
            }
          } catch {
            signal.throwIfAborted();
          }
        }

        const plants = await readGallery(getApiBaseUrl(), signal);
        if (!signal.aborted) setRecords(plants);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadRecords();
    return () => controller.abort();
  }, []);

  const search = clean(query);
  const filtered = mergePlants(records).filter((plant) => (kind === "all" || plant.kind === kind)
    && (!search || [plant.name, plant.scientific, ...(plant.aliases ?? [])].some(value => clean(value).includes(search))));

  function openPlant(plant, button) {
    trigger.current = button;
    setSelected(plant);
  }

  function closePlant() {
    setSelected(null);
    trigger.current?.focus();
  }

  return (
    <div className="botany-width botany-collection">
      <section className="botany-page-intro">
        <p className="botany-kicker"><span /> The field guide</p>
        <h1>Plant gallery</h1>
        <p className="botany-lede">Look closely at leaves, flowers, and trees. Pick a plant to find out where to see it.</p>
      </section>
      <section aria-label="Filter plants" className="botany-filters">
        <label className="botany-search">
          <span aria-hidden="true" className="botany-search-icon" />
          <span className="sr-only">Search by plant name</span>
          <input type="search" value={query} placeholder="Search plants…"
            onChange={(event) => { setQuery(event.target.value); setLimit(pageSize); }} />
        </label>
        <div className="botany-filter-options" aria-label="Plant categories">
          {typeLabels.map(([value, label]) => (
            <button type="button" key={value} aria-pressed={kind === value}
              onClick={() => { setKind(value); setLimit(pageSize); }}>
              {label}
            </button>
          ))}
        </div>
      </section>
      <p className="botany-results" role="status">
        {filtered.length} {filtered.length === 1 ? "plant" : "plants"}{loading ? " · Loading more…" : ""}
      </p>
      {failed && <p className="botany-notice">The extra plant records are temporarily unavailable.</p>}
      {!filtered.length && (
        <div className="botany-notice">
          <p>No plants match your search.</p>
          <button className="botany-button quiet" type="button" onClick={() => { setQuery(""); setKind("all"); }}>
            Clear filters
          </button>
        </div>
      )}
      <div className="botany-specimen-grid">
        {filtered.slice(0, limit).map((plant) => <GalleryCard key={plant.id} plant={plant} onOpen={openPlant} />)}
      </div>
      {filtered.length > limit && (
        <div className="botany-more">
          <button type="button" className="botany-button quiet" onClick={() => setLimit((value) => value + pageSize)}>
            Show more plants ↓
          </button>
        </div>
      )}
      {selected && <PlantDetail plant={selected} onClose={closePlant} />}
    </div>
  );
}
