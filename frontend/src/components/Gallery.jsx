import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../ui/AuthProvider";
import { apiUrl } from "../config/api";
import { specimenCatalog, specimenCells } from "../config/siteContent";
import GalleryCard, { kinds } from "./gallery/GalleryCard";
import SpecimenArt from "./gallery/SpecimenArt";

const pageSize = 12;
const typeLabels = [["all", "All plants"], ...Object.entries(kinds)];
const clean = (value) => String(value ?? "").trim().toLowerCase();
const key = (value) => clean(value).replace(/[^a-z0-9]+/g, "");
const featured = [...specimenCatalog].sort((a, b) => (specimenCells[a.id] ?? 99) - (specimenCells[b.id] ?? 99));

function categorise(type) {
  const value = clean(type);
  if (/water|aquatic/.test(value)) return "water";
  if (/flower/.test(value)) return "flower";
  if (/tree|shrub/.test(value)) return "tree";
  return "leaves";
}

function mergePlants(records) {
  const known = new Set(featured.flatMap((plant) => [key(plant.id), key(plant.name)]));
  const extras = [];
  for (const record of records) {
    const name = clean(record.name);
    const identifier = key(record.slug || name);
    if (!identifier || known.has(identifier) || known.has(key(name))) continue;
    known.add(identifier);
    known.add(key(name));
    extras.push({
      id: "record-" + record.id,
      name: record.name.trim().replaceAll("_", " "),
      scientific: record.scientific_name?.trim(),
      kind: categorise(record.plant_type),
      regions: record.region ?? [],
      trails: [],
    });
  }
  return [...featured, ...extras];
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
        <div className="botany-dialog-art"><SpecimenArt plant={plant} /></div>
        <div className="botany-dialog-body">
          <p className="botany-kicker">{kinds[plant.kind]}</p>
          <h2 id="specimen-title">{plant.name}</h2>
          {plant.scientific && <p className="botany-species">{plant.scientific}</p>}
          {plant.fact && <p>{plant.fact}</p>}
          {plant.prompt && <p className="botany-detail-prompt"><strong>Look closely</strong>{plant.prompt}</p>}
          {!!plant.regions?.length && <p><strong>Found in </strong>{plant.regions.slice(0, 5).join(", ")}</p>}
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
        </div>
      </div>
    </dialog>
  );
}

export default function Gallery() {
  const { authToken } = useAuth();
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
        const all = [];
        const batchSize = 100;
        for (let skip = 0; ; skip += batchSize) {
          const { data } = await axios.get(apiUrl("plants/all"), {
            params: { skip, limit: batchSize },
            headers: { Authorization: "Bearer " + authToken },
            signal: controller.signal,
          });
          all.push(...data);
          if (data.length < batchSize) break;
        }
        if (!controller.signal.aborted) setRecords(all);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadRecords();
    return () => controller.abort();
  }, [authToken]);

  const search = clean(query);
  const filtered = mergePlants(records).filter((plant) => (kind === "all" || plant.kind === kind)
    && (!search || clean(plant.name).includes(search) || clean(plant.scientific).includes(search)));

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
