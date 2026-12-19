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
  ["Boy 1", boyOne, 1.41],
  ["Girl 1", girlOne, 1.34],
  ["Boy 2", boyTwo, 1.39],
  ["Girl 2", girlTwo, 1.31],
  ["Girl 3", girlThree, 1.42],
];

// Each ellipse is inside a separate lawn pocket. Values are center X/Z and radius X/Z.
const playAreas = {
  arch: [[-4.4, 4.7, .85, 1.35], [4.9, 15.4, 1.1, 1.5], [3.7, -3.8, 1, 1.6], [-9, -2.8, .85, 1.3], [3.8, -11.7, 1.1, 1.6]],
  pond: [[-4.1, 14.8, 1, 1.5], [4.5, 15, .95, 1.35], [-5.8, -4.1, .85, 1], [10.3, -10.2, .9, 1.5], [2.4, -12.5, 1, 1.45]],
  logs: [[-4, 14.4, .95, 1.45], [4.2, 15.3, .95, 1.45], [-4.1, -1.4, .85, 1.3], [7.9, 5.8, 1.05, 1.35], [-4.45, -11.8, .9, 1.25]],
  raised: [[-4.6, 14.7, 1, 1.45], [4.7, 15, 1, 1.5], [-6, 6, .85, 1], [6.9, -1.9, .85, 1.05], [4.4, -11, .9, 1.35]],
};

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

export function addGardenChildren(scene, feature, ground, { releaseMeshes, onReady }) {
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

  function place(child) {
    const { angle, x, z, width, depth, root } = child;
    root.position.set(x + Math.cos(angle) * width, ground, z + Math.sin(angle) * depth);
    root.rotation.y = Math.atan2(-Math.sin(angle) * width, Math.cos(angle) * depth);
  }

  cast.forEach(async ([name, url, height], index) => {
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

      const [x, z, width, depth] = playAreas[feature][index];
      const area = new THREE.Sphere(new THREE.Vector3(x, ground + height / 2, z), Math.max(width, depth) + 1.15);
      const mixer = new THREE.AnimationMixer(model);
      const actions = clips.map((clip) => mixer.clipAction(clip));
      const child = { root, x, z, width, depth, area, mixer, actions, index, angle: index * 1.7,
        gait: 0 };
      actions[0].play();
      mixer.update(.12);
      place(child);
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
      const gait = (time + 2.7 * child.index) % 14 < 10 ? 0 : 1;
      if (gait !== child.gait) {
        child.actions[gait].reset().play().crossFadeFrom(child.actions[child.gait], .24);
        child.gait = gait;
      }
      const speed = gait === 0 ? .85 : 1.65;
      const tangentLength = Math.hypot(child.width * Math.sin(child.angle), child.depth * Math.cos(child.angle));
      child.angle = (child.angle + delta * speed / tangentLength) % (Math.PI * 2);
      place(child);
      child.mixer.update(delta);
      changed = true;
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

