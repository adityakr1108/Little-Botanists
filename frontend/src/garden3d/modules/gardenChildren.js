import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import boyOne from "../characters/boy-01.glb?url";
import boyTwo from "../characters/boy-02.glb?url";
import girlOne from "../characters/girl-01.glb?url";
import girlTwo from "../characters/girl-02.glb?url";
import girlThree from "../characters/girl-03.glb?url";
import walkUrl from "../characters/walk.glb?url";
import { makeGardenNavigation } from "./gardenNavigation.js";
import { makeSeatedPose } from "./gardenSeatedPose.js";

const cast = [
  ["Boy 1", boyOne, 1.66],
  ["Girl 1", girlOne, 1.52],
  ["Boy 2", boyTwo, 1.61],
  ["Girl 2", girlTwo, 1.48],
  ["Girl 3", girlThree, 1.70],
];

function releasePlant(child) {
  if (child.plant?.occupant === child) child.plant.occupant = null;
  child.plant = null;
}

function startRoute(child, navigation) {
  const plan = navigation.plan(child.point, child.previousPlant, child.roamed || Math.random() < .82);
  child.roamed = !plan.plant;
  child.legs = plan.legs;
  if (plan.legs.length && plan.plant) {
    child.plant = plan.plant;
    plan.plant.occupant = child;
  }
}

function turnToward(root, heading, delta) {
  const turn = Math.atan2(Math.sin(heading - root.rotation.y), Math.cos(heading - root.rotation.y));
  root.rotation.y += THREE.MathUtils.clamp(turn, -4.5 * delta, 4.5 * delta);
  return Math.abs(turn);
}

function advanceChild(child, delta, navigation, others) {
  const { root, body, mixer, walk, sit } = child;
  if (child.mode === "sitting" || child.mode === "rising") {
    child.elapsed += delta;
    const fraction = THREE.MathUtils.smoothstep(child.elapsed, 0, .55);
    body.position.y = child.standingY + child.seatDrop * (child.mode === "sitting" ? fraction : 1 - fraction);
    mixer.update(delta);
    if (child.mode === "sitting" && child.elapsed >= child.sitTime) {
      child.mode = "rising";
      child.elapsed = 0;
      walk.reset().play().crossFadeFrom(sit, .55);
    } else if (child.mode === "rising" && child.elapsed >= .55) {
      child.mode = "walking";
      child.previousPlant = child.plant;
      releasePlant(child);
    }
    return true;
  }

  if (child.mode === "facing") {
    const { x, z } = child.plant;
    if (turnToward(root, Math.atan2(x - root.position.x, z - root.position.z), delta) < .08) {
      child.mode = "sitting";
      child.elapsed = 0;
      child.sitTime = 3 + Math.random() * 4;
      sit.reset().play().crossFadeFrom(walk, .55);
    }
    return true;
  }

  if (!child.legs.length) startRoute(child, navigation);
  const target = child.legs[0];
  if (!target) return false;
  const dx = target.x - root.position.x;
  const dz = target.z - root.position.z;
  const distance = Math.hypot(dx, dz);
  const stopping = child.legs.length === 1;
  const turn = distance > .001 ? turnToward(root, Math.atan2(dx, dz), delta) : 0;
  const desired = turn > .9 ? 0 : stopping ? Math.min(child.pace, .22 + 2.4 * distance) : child.pace;
  child.speed = THREE.MathUtils.damp(child.speed, desired, 7, delta);
  const step = Math.min(distance, child.speed * delta);
  const fraction = distance > .001 ? step / distance : 1;
  const x = root.position.x + dx * fraction;
  const z = root.position.z + dz * fraction;
  const blocked = others.some((other) => {
    if (other === child) return false;
    const position = other.root.position;
    const next = (position.x - x) ** 2 + (position.z - z) ** 2;
    return next < 1.05 ** 2 && next < (position.x - root.position.x) ** 2 + (position.z - root.position.z) ** 2;
  });
  if (blocked) {
    child.speed = 0;
    child.blockedFor += delta;
    if (child.blockedFor > 1.25 && child.legs[0] !== child.point) {
      releasePlant(child);
      child.legs = [child.point];
      child.blockedFor = 0;
    }
    return true;
  }
  child.blockedFor = 0;
  root.position.x = x;
  root.position.z = z;
  mixer.update(delta * child.speed / child.pace);
  if (distance - step < .012) {
    root.position.x = target.x;
    root.position.z = target.z;
    child.point = child.legs.shift();
    if (!child.legs.length) {
      child.speed = 0;
      if (child.plant) child.mode = "facing";
    }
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

export function addGardenChildren(scene, landscape, { releaseMeshes, onReady }) {
  const { ground } = landscape;
  const navigation = makeGardenNavigation(landscape);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const children = [];
  const motion = loader.loadAsync(walkUrl).then(({ animations }) => animations[0]).catch(() => null);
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
    const start = navigation.starts[index];
    if (!start) return;
    let model;
    try {
      const gltf = await loader.loadAsync(url);
      model = gltf.scene;
      const embedded = gltf.animations;
      const supplied = embedded.length ? null : await motion;
      if (closed) {
        releaseMeshes(model);
        return;
      }
      const walkClip = embedded.length ? embedded.find((clip) => clip.name.toLowerCase().includes("walk"))
        : supplied && mapRocketboxClips(model, [supplied])[0];
      if (!walkClip?.tracks.length) throw new Error("A walking clip is required.");

      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      if (!Number.isFinite(size.y) || size.y <= 0) throw new Error("The model has no visible bounds.");
      const scale = height / size.y;
      const seated = makeSeatedPose(model, bounds);
      if (!seated) throw new Error("The character rig could not be seated.");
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

      const area = new THREE.Sphere(new THREE.Vector3(), 1.4);
      const mixer = new THREE.AnimationMixer(model);
      const walk = mixer.clipAction(walkClip).play();
      const sit = mixer.clipAction(seated.clip);
      const child = { root, body, area, mixer, walk, sit, standingY: body.position.y, seatDrop: seated.drop * scale,
        point: start, legs: [], mode: "walking", pace: .98 + index * .065, speed: 0, blockedFor: 0 };
      root.position.set(start.x, ground, start.z);
      mixer.update(.12 + index * .1);
      startRoute(child, navigation);
      if (child.legs.length) root.rotation.y = Math.atan2(child.legs[0].x - start.x, child.legs[0].z - start.z);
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
      child.area.center.copy(child.root.position);
      child.area.center.y += .68;
      const visible = frustum.intersectsSphere(child.area);
      const moved = advanceChild(child, delta, navigation, children);
      child.area.center.x = child.root.position.x;
      child.area.center.z = child.root.position.z;
      changed = (moved && (visible || frustum.intersectsSphere(child.area))) || changed;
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

