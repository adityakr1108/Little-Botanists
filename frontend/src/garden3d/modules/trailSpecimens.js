import * as THREE from "three";

const UP = new THREE.Vector3(0, 1, 0);
const TURN = Math.PI * 0.764;
const character = {
  turmeric: [4, 0.64, 0.27], "ginger-root": [7, 0.5, 0.10],
  coriander: [5, 0.23, 0.10], fennel: [7, 0.41, 0.036], anise: [4, 0.19, 0.11],
  yarrow: [8, 0.22, 0.052], "kalonji-black-cumin": [4, 0.25, 0.042],
  chitrak: [7, 0.21, 0.1], brahmi: [9, 0.18, 0.11],
  "mandukaparni-gotu-kola": [8, 0.25, 0.22], psyllium: [7, 0.43, 0.057],
  ashwagandha: [6, 0.24, 0.15], "amla-indian-gooseberry": [9, 0.15, 0.061],
  "bael-wood-apple": [6, 0.31, 0.13], arjuna: [8, 0.34, 0.14],
  jamun: [8, 0.23, 0.11], palash: [6, 0.37, 0.20], bakul: [9, 0.24, 0.12],
};

// Simplified teaching models emphasize the silhouettes and features described at each stop.
export function makeTrailSpecimen(station) {
  const plant = new THREE.Group();
  const [count, length, width] = character[station.id];
  const tree = station.kind === "tree";
  const ellipsoid = new THREE.SphereGeometry(1, 7, 5);
  const stalkGeometry = new THREE.CylinderGeometry(0.7, 1, 1, 6);
  const greens = ["#2d663a", "#497c42", "#729842"].map(color => new THREE.MeshLambertMaterial({ color }));
  const stem = new THREE.MeshLambertMaterial({ color: tree ? "#76634c" : "#52713b" });
  const accent = new THREE.MeshLambertMaterial({ color: station.color ?? "#80a74c" });
  const center = new THREE.MeshLambertMaterial({ color: "#dbb147" });

  function point(angle, radius, y) {
    return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  }

  function part(geometry, surface, position, scale, direction = UP) {
    const mesh = new THREE.Mesh(geometry, surface);
    mesh.position.copy(position);
    mesh.scale.set(...scale);
    mesh.quaternion.setFromUnitVectors(UP, direction);
    plant.add(mesh);
  }

  function branch(from, to, radius) {
    const vector = to.clone().sub(from);
    part(stalkGeometry, stem, from.clone().lerp(to, 0.5), [radius, vector.length(), radius], vector.normalize());
  }

  function leaf(from, angle, size, breadth, surface, lift = 0.22) {
    const vector = point(angle, 1, lift).normalize();
    const position = from.clone().addScaledVector(vector, size * 0.72);
    part(ellipsoid, surface, position, [breadth, size, 0.024], vector);
  }

  function flower(at, size) {
    part(ellipsoid, center, at, [size * 0.26, size * 0.19, size * 0.26]);
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      const vector = point(angle, 1, 0.27).normalize();
      part(ellipsoid, accent, at.clone().addScaledVector(vector, size * 0.52),
        [size * 0.30, size * 0.53, size * 0.15], vector);
    }
  }

  if (tree) branch(new THREE.Vector3(), new THREE.Vector3(0, 2.2, 0), 0.17);
  if (station.form === "canes") {
    const rhizome = new THREE.MeshLambertMaterial({ color: station.id === "turmeric" ? "#d98b3c" : "#b58c62" });
    part(ellipsoid, rhizome, new THREE.Vector3(0, 0.11, 0.14), [0.12, 0.35, 0.10], point(0.13, 1, 0));
    for (const angle of [0.8, 2.5, 4.6]) {
      const direction = point(angle, 1, 0.12).normalize();
      part(ellipsoid, rhizome, point(angle, 0.23, 0.12), [0.079, 0.19, 0.073], direction);
    }
  }
  const low = station.form === "round" || station.form === "creeper";

  for (let i = 0; i < count; i++) {
    const angle = i * TURN;
    const surface = greens[i % greens.length];
    const base = tree ? point(angle, 0.05, 1 + i * 0.16) : point(angle, low ? 0.12 : 0.06, 0);
    const height = tree ? 2 + (i % 4) * 0.26 : low ? 0.26 + (i % 3) * 0.1 : 0.68 + (i % 4) * 0.19;
    const tip = point(angle, tree ? 0.72 + (i % 3) * 0.21 : low ? 0.6 : 0.18 + i * 0.042, height);
    branch(base, tip, tree ? 0.055 : 0.023);

    if (tree) {
      for (let j = 0; j < 6; j++) {
        const twig = tip.clone().add(point(angle + j * TURN, 0.42, (j % 3) * 0.16));
        branch(tip, twig, 0.015);
        for (let k = 0; k < (station.form === "compound" ? 6 : 3); k++) {
          leaf(tip.clone().lerp(twig, 0.45 + k * 0.1), angle + k * TURN, length, width, greens[(i + k) % 3]);
        }
        if (j % 2 === 0) {
          if (["palash", "bakul"].includes(station.id)) flower(twig, station.id === "palash" ? 0.19 : 0.095);
          else part(ellipsoid, accent, twig, [0.082, 0.115, 0.082]);
        }
      }
      continue;
    }

    for (let j = 0; j < 4; j++) {
      leaf(base.clone().lerp(tip, 0.2 + j * 0.18), angle + j * TURN, length, width, surface, low ? 0.05 : 0.27);
    }
    if (station.form === "umbel") {
      for (let j = 0; j < 6; j++) {
        const floret = tip.clone().add(point(j * Math.PI / 3, 0.13 + width, 0.16));
        branch(tip, floret, 0.008);
        flower(floret, 0.07);
      }
    } else if (station.form === "spike") {
      part(ellipsoid, accent, tip, [0.052, 0.18, 0.052]);
    } else if (station.form === "berries") {
      part(ellipsoid, accent, tip, [0.085, 0.088, 0.085]);
    } else if (station.color) {
      flower(tip, station.form === "canes" ? 0.085 : 0.13);
    }
  }

  return plant;
}
