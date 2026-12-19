import * as THREE from "three";

const stride = 1;
const extent = 21;
const routePadding = .12;

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

export function makeGardenNavigation({ trail, trailWidth, stations, scenery, ground }) {
  const obstacles = [];
  for (const group of scenery) {
    group.updateMatrixWorld(true);
    group.traverse((object) => {
      if (!object.isMesh) return;
      const bounds = new THREE.Box3().setFromObject(object);
      if (bounds.max.y > ground + .18 && bounds.min.y < ground + 1.7) {
        obstacles.push(bounds.expandByScalar(.33));
      }
    });
  }
  const plants = stations.map(({ x, z, kind, marker }) => ({
    x, z, signX: marker.position.x, signZ: marker.position.z,
    width: kind === "water" ? 4.95 : kind === "tree" ? 2.85 : 2.35,
    depth: kind === "water" ? 5.8 : kind === "tree" ? 2.95 : 2.45,
    seats: [], occupant: null,
  }));
  const trailPoints = trail.getSpacedPoints(100);

  function clear(x, z, padding = 0) {
    return Math.hypot(x, z) <= extent + .5 && !plants.some((plant) =>
      ((plant.x - x) / plant.width) ** 2 + ((plant.z - z) / plant.depth) ** 2 <
        (1 + padding / Math.min(plant.width, plant.depth)) ** 2 ||
      (plant.signX - x) ** 2 + (plant.signZ - z) ** 2 < (.72 + padding) ** 2) &&
      !obstacles.some(({ min, max }) => x > min.x - padding && x < max.x + padding && z > min.z - padding && z < max.z + padding);
  }

  function canWalk(a, b) {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .2);
    for (let step = 1; step < steps; step++) {
      const t = step / steps;
      if (!clear(THREE.MathUtils.lerp(a.x, b.x, t), THREE.MathUtils.lerp(a.z, b.z, t), routePadding)) return false;
    }
    return true;
  }

  const grid = new Map();
  const key = (x, z) => x + "," + z;
  for (let z = -extent; z <= extent; z += stride) {
    for (let x = -extent; x <= extent; x += stride) {
      if (clear(x, z, routePadding)) grid.set(key(x, z), { x, z, neighbors: [], reachable: false });
    }
  }
  const offsets = [[stride, 0], [0, stride], [stride, stride], [-stride, stride]];
  for (const point of grid.values()) {
    for (const [dx, dz] of offsets) {
      const other = grid.get(key(point.x + dx, point.z + dz));
      if (other && canWalk(point, other)) {
        point.neighbors.push(other);
        other.neighbors.push(point);
      }
    }
  }

  // Use the connected part of the garden accessible from the entrance.
  const entrance = [...grid.values()].reduce((best, point) =>
    !best || Math.hypot(point.x, point.z - 15) < Math.hypot(best.x, best.z - 15) ? point : best, null);
  const points = entrance ? [entrance] : [];
  if (entrance) entrance.reachable = true;
  for (let i = 0; i < points.length; i++) {
    for (const neighbor of points[i].neighbors) {
      if (neighbor.reachable) continue;
      neighbor.reachable = true;
      points.push(neighbor);
    }
  }

  const offTrail = (point) => !trailPoints.some(({ x, z }) =>
    (point.x - x) ** 2 + (point.z - z) ** 2 < (trailWidth + .9) ** 2);
  const openLawn = points.filter(offTrail);
  for (const plant of plants) {
    plant.seats = openLawn.filter((point) => {
      const dx = plant.x - point.x;
      const dz = plant.z - point.z;
      const rim = Math.hypot(dx / plant.width, dz / plant.depth);
      if (rim < 1.19 || rim > 1.56) return false;
      // A seated character faces the plant with their legs extended toward it.
      const ahead = .75 / Math.hypot(dx, dz);
      return clear(point.x + dx * ahead, point.z + dz * ahead, routePadding);
    });
  }

  function route(from, to) {
    if (!to || to === from) return [];
    const frontier = [from];
    const previous = new Map([[from, null]]);
    for (let i = 0; i < frontier.length && !previous.has(to); i++) {
      const point = frontier[i];
      for (const neighbor of point.neighbors) {
        if (previous.has(neighbor)) continue;
        previous.set(neighbor, point);
        frontier.push(neighbor);
      }
    }
    if (!previous.has(to)) return [];
    const path = [];
    for (let point = to; point !== from; point = previous.get(point)) path.push(point);
    path.reverse();
    // Join short grid segments where the whole shortcut is clear.
    const legs = [];
    let origin = from;
    for (let i = 0; i < path.length;) {
      let end = Math.min(i + 3, path.length - 1);
      while (end > i && !canWalk(origin, path[end])) end--;
      origin = path[end];
      legs.push(origin);
      i = end + 1;
    }
    return legs;
  }

  function plan(from, previousPlant, visitPlant) {
    const free = plants.filter((plant) => !plant.occupant && plant !== previousPlant && plant.seats.length);
    const distant = free.filter((plant) => Math.hypot(plant.x - from.x, plant.z - from.z) >= 7);
    const plant = visitPlant && randomChoice(distant.length ? distant : free);
    if (plant) return { legs: route(from, randomChoice(plant.seats)), plant };
    const destinations = openLawn.filter((point) => {
      const distance = Math.hypot(point.x - from.x, point.z - from.z);
      return distance >= 7 && distance <= 16;
    });
    return { legs: route(from, randomChoice(destinations.length ? destinations : openLawn)), plant: null };
  }

  // Starting positions keep the opening view spread out; all use the same route network.
  const starts = [[-5, 11], [6, 14], [-6, 3], [7, -6], [-5, -14]].map(([x, z]) =>
    openLawn.reduce((best, point) => !best || Math.hypot(point.x - x, point.z - z) <
      Math.hypot(best.x - x, best.z - z) ? point : best, null));
  return { starts, plan };
}

