import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import boyOne from "../characters/boy-01.glb?url";
import boyTwo from "../characters/boy-02.glb?url";
import girlOne from "../characters/girl-01.glb?url";
import girlTwo from "../characters/girl-02.glb?url";
import girlThree from "../characters/girl-03.glb?url";
import walkUrl from "../characters/walk.glb?url";
import runUrl from "../characters/run.glb?url";

const cast = [
  ["Boy 1", boyOne, 1.66],
  ["Girl 1", girlOne, 1.52],
  ["Boy 2", boyTwo, 1.61],
  ["Girl 2", girlTwo, 1.48],
  ["Girl 3", girlThree, 1.70],
];

// Each child uses a separate lawn area. Values are center X/Z and roaming radius.
const playAreas = {
  arch: [[-4.5, 4.7, 2.85], [4.9, 15.4, 2.9], [3.9, -3.8, 3.1], [-9, -2.7, 2.9], [4.05, -11.7, 3.25]],
  pond: [[-4.5, 14.1, 3], [4.8, 14.6, 3], [-5.9, -4.6, 2.8], [10.2, -11.4, 3.15], [2.8, -11.9, 3.15]],
  logs: [[-4.5, 13.9, 2.8], [4.4, 15.1, 2.9], [-4.3, -1.7, 3.05], [7.9, 5.35, 2.85], [-4.2, -11.05, 2.95]],
  raised: [[-4.6, 14.4, 2.8], [4.8, 15, 2.85], [-6, 6, 2.6], [6.9, -1.8, 2.85], [4.65, -11, 2.9]],
};

function createRoamingZones(feature, { trail, trailWidth, stations, scenery, ground }) {
  const trailPoints = trail.getSpacedPoints(140);
  const trailGap = trailWidth + .78;
  const segmentPadding = .14;
  const sceneryBounds = [];
  scenery.updateMatrixWorld(true);
  scenery.traverse((object) => {
    if (!object.isMesh) return;
    const bounds = new THREE.Box3().setFromObject(object);
    if (bounds.max.y > ground + .16 && bounds.min.y < ground + 1.48) {
      sceneryBounds.push(bounds.expandByScalar(.42));
    }
  });
  const plantBounds = stations.map(({ x, z, kind, marker }) => ({
    x, z, signX: marker.position.x, signZ: marker.position.z,
    width: kind === "water" ? 4.9 : kind === "tree" ? 2.9 : 2.45,
    depth: kind === "water" ? 5.8 : kind === "tree" ? 3 : 2.5,
  }));
  const spacing = .78;

  return playAreas[feature].map(([x, z, radius]) => {
    const localScenery = sceneryBounds.filter(({ min, max }) =>
      x + radius + segmentPadding >= min.x && x - radius - segmentPadding <= max.x &&
      z + radius + segmentPadding >= min.z && z - radius - segmentPadding <= max.z);
    const localTrail = trailPoints.filter((point) =>
      Math.hypot(x - point.x, z - point.z) < radius + trailWidth + 1);
    function clear(px, pz, padding = 0) {
      return !localTrail.some((point) => (point.x - px) ** 2 + (point.z - pz) ** 2 < (trailGap + padding) ** 2) &&
        !plantBounds.some((plant) =>
          ((plant.x - px) / plant.width) ** 2 + ((plant.z - pz) / plant.depth) ** 2 <
            (1 + padding / Math.min(plant.width, plant.depth)) ** 2 ||
          (plant.signX - px) ** 2 + (plant.signZ - pz) ** 2 < (.75 + padding) ** 2) &&
        !localScenery.some(({ min, max }) =>
          px > min.x - padding && px < max.x + padding && pz > min.z - padding && pz < max.z + padding);
    }

    const points = [];
    for (let dz = -radius; dz <= radius; dz += spacing) {
      for (let dx = -radius; dx <= radius; dx += spacing) {
        if (Math.hypot(dx, dz) <= radius && clear(x + dx, z + dz, segmentPadding)) {
          points.push({ x: x + dx, z: z + dz, neighbors: null });
        }
      }
    }
    points.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
    function getNeighbors(point) {
      point.neighbors ??= points.filter((target) => {
        const distance = Math.hypot(target.x - point.x, target.z - point.z);
        if (distance < 1.1 || distance > 4.8) return false;
        const subdivisions = Math.ceil(distance / .24);
        for (let i = 1; i < subdivisions; i++) {
          const t = i / subdivisions;
          const px = THREE.MathUtils.lerp(point.x, target.x, t);
          const pz = THREE.MathUtils.lerp(point.z, target.z, t);
          if (!clear(px, pz, segmentPadding)) return false;
        }
        return true;
      });
      return point.neighbors;
    }
    const start = points.find((point) => getNeighbors(point).length);
    return { x, z, radius, start, getNeighbors };
  });
}

function pickDestination(child) {
  const { point, zone, root } = child;
  const options = zone.getNeighbors(point);
  const onward = options.filter((next) => next !== child.previous &&
    Math.cos(Math.atan2(next.x - point.x, next.z - point.z) - root.rotation.y) > -.72);
  const choices = onward.length ? onward : options.filter((next) => next !== child.previous);
  const available = choices.length ? choices : options;
  child.target = available[Math.floor(Math.random() * available.length)];
  const distance = Math.hypot(child.target.x - point.x, child.target.z - point.z);
  const gait = distance > 2.6 && Math.random() < .32 ? 1 : 0;
  if (gait !== child.gait) {
    child.actions[gait].reset().play().crossFadeFrom(child.actions[child.gait], .24);
    child.gait = gait;
  }
  child.pace = (gait ? 1.95 : 1.03) * child.stride;
}

function advanceChild(child, delta) {
  if (child.wait > 0) {
    child.wait -= delta;
    return false;
  }
  if (!child.target) pickDestination(child);
  const { root, target } = child;
  const dx = target.x - root.position.x;
  const dz = target.z - root.position.z;
  const distance = Math.hypot(dx, dz);
  const heading = Math.atan2(dx, dz);
  const turn = Math.atan2(Math.sin(heading - root.rotation.y), Math.cos(heading - root.rotation.y));
  root.rotation.y += THREE.MathUtils.clamp(turn, -4.5 * delta, 4.5 * delta);
  const desired = Math.abs(turn) > .85 ? 0 : Math.min(child.pace, .22 + 2.8 * distance);
  child.speed = THREE.MathUtils.damp(child.speed, desired, 7, delta);
  const step = Math.min(distance, child.speed * delta);
  if (distance > 0) {
    root.position.x += (dx / distance) * step;
    root.position.z += (dz / distance) * step;
  }
  // Keep the stride in step with ground speed when turning, accelerating, or stopping.
  child.mixer.update(delta * child.speed / child.pace);
  if (distance - step < .035) {
    root.position.x = target.x;
    root.position.z = target.z;
    child.previous = child.point;
    child.point = target;
    child.target = null;
    child.speed = 0;
    child.wait = child.gait === 0 && Math.random() < .38 ? .35 + Math.random() * .65 : 0;
  }
  return true;
}

function rocketboxBone(name) {
  // Some Rocketbox GLBs number the same Biped rig differently.
  return name.replace(/^Bip0[12]/, "Bip").replace(/[ _]/g, "").toLowerCase();
}

function mapRocketboxClips(model, clips) {
  const bones = new Map();
  model.traverse((node) => {
    if (node.isBone) bones.set(rocketboxBone(node.name), node);
  });
  return clips.map((clip) => {
    const tracks = clip.tracks.flatMap((source) => {
      const { nodeName, propertyName } = THREE.PropertyBinding.parseTrackName(source.name);
      const bone = bones.get(rocketboxBone(nodeName));
      // Keep the child's limb lengths. The garden controls translation along the lawn.
      if (!bone || propertyName !== "quaternion") return [];
      const track = source.clone();
      track.name = bone.uuid + ".quaternion";
      return [track];
    });
    return new THREE.AnimationClip(clip.name, clip.duration, tracks);
  });
}

export function addGardenChildren(scene, feature, landscape, { releaseMeshes, onReady }) {
  const { ground } = landscape;
  const zones = createRoamingZones(feature, landscape);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const children = [];
  const motions = Promise.allSettled([walkUrl, runUrl].map((url) => loader.loadAsync(url))).then((results) =>
    results.map((result) => result.status === "fulfilled" ? result.value.animations[0] : null)
  );
  const frustum = new THREE.Frustum();
  const projection = new THREE.Matrix4();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let closed = false;
  let lastUpdate = 0;

  const shadowGeometry = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    color: "#26372a", transparent: true, opacity: .2, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  });

  cast.forEach(async ([name, url, height], index) => {
    const zone = zones[index];
    if (!zone.start) return;
    let model;
    try {
      const gltf = await loader.loadAsync(url);
      model = gltf.scene;
      const embedded = gltf.animations;
      const supplied = embedded.length ? null : await motions;
      if (closed) {
        releaseMeshes(model);
        return;
      }
      const clips = embedded.length
        ? ["walk", "run"].map((mode) => embedded.find((clip) => clip.name.toLowerCase().includes(mode)))
        : supplied.every(Boolean) && mapRocketboxClips(model, supplied);
      if (!clips || clips.some((clip) => !clip?.tracks.length)) {
        throw new Error("Walking and running clips are required.");
      }

      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      if (!Number.isFinite(size.y) || size.y <= 0) throw new Error("The model has no visible bounds.");
      const scale = height / size.y;
      const root = new THREE.Group();
      root.name = name;
      const body = new THREE.Group();
      body.scale.setScalar(scale);
      body.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      body.add(model);
      const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
      shadow.position.y = .012;
      shadow.scale.set(.28, 1, .2);
      root.add(body, shadow);

      const area = new THREE.Sphere(new THREE.Vector3(zone.x, ground + height / 2, zone.z), zone.radius + 1.25);
      const mixer = new THREE.AnimationMixer(model);
      const actions = clips.map((clip) => mixer.clipAction(clip));
      const child = { root, zone, point: zone.start, area, mixer, actions, gait: 0, speed: 0,
        stride: .89 + index * .055, wait: Math.random() * .7 };
      root.position.set(zone.start.x, ground, zone.start.z);
      actions[0].play();
      mixer.update(.12);
      pickDestination(child);
      root.rotation.y = Math.atan2(child.target.x - zone.start.x, child.target.z - zone.start.z);
      children.push(child);
      scene.add(root);
      onReady();
    } catch (error) {
      if (model && !model.parent) releaseMeshes(model);
      if (!closed) console.warn("Could not load garden character", name, error);
    }
  });

  function update(time, camera) {
    if (reducedMotion.matches || document.hidden || time - lastUpdate < 1 / 24) return false;
    const delta = Math.min(time - lastUpdate, .1);
    lastUpdate = time;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let changed = false;
    for (const child of children) {
      if (!frustum.intersectsSphere(child.area)) continue;
      changed = advanceChild(child, delta) || changed;
    }
    return changed;
  }

  function dispose() {
    closed = true;
    for (const child of children) child.mixer.stopAllAction();
    // The scene releases resources for attached characters.
    // If the scene closed before a character arrived, these meshes were never attached.
    if (!children.length) {
      shadowGeometry.dispose();
      shadowMaterial.dispose();
    }
  }

  return { update, dispose };
}

