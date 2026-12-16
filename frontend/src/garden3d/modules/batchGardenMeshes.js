import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Bake the static, untextured scenery into a mesh per material side.
export function batchGardenMeshes(root) {
  const groups = new Map();
  root.updateMatrixWorld(true);

  root.traverse((object) => {
    const surface = object.material;
    if (!object.isMesh || object.isInstancedMesh || !surface?.isMeshLambertMaterial ||
        surface.map || surface.transparent || surface.vertexColors) return;

    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
    geometry.applyMatrix4(object.matrixWorld);

    for (const key of Object.keys(geometry.attributes)) {
      if (key !== "position" && key !== "normal") geometry.deleteAttribute(key);
    }

    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = surface.color.r;
      colors[i + 1] = surface.color.g;
      colors[i + 2] = surface.color.b;
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const side = surface.side;
    if (!groups.has(side)) groups.set(side, []);
    groups.get(side).push({ object, geometry });
  });

  const originalGeometry = new Set();
  const originalMaterials = new Set();
  const worldToRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  for (const [side, entries] of groups) {
    const merged = mergeGeometries(entries.map(({ geometry }) => geometry));
    for (const { geometry } of entries) geometry.dispose();
    if (!merged) continue;

    merged.applyMatrix4(worldToRoot);
    root.add(new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ vertexColors: true, side })));
    for (const { object } of entries) {
      originalGeometry.add(object.geometry);
      originalMaterials.add(object.material);
      object.removeFromParent();
    }
  }
  originalGeometry.forEach((geometry) => geometry.dispose());
  originalMaterials.forEach((surface) => surface.dispose());
}

