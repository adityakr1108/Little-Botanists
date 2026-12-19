import * as THREE from "three";
import { assetUrl } from "../../config/assets.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { setupScene } from "./scene.js";
import { setupEventListeners } from "./eventListeners.js";
import { checkCollision, updateMovement } from "./movement.js";
import { makeLearningLandscape, orientToward } from "./learningLandscape.js";
import { setupVR } from "./VRSupport.js";

import { batchGardenMeshes } from "./batchGardenMeshes.js";
import { addGardenChildren } from "./gardenChildren.js";
import { makeTrailSpecimen } from "./trailSpecimens.js";

const PIXEL_BUDGET = 460_000;

function releaseMeshes(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    for (const surface of [object.material].flat()) {
      if (!surface) continue;
      materials.add(surface);
      for (const property of Object.values(surface)) {
        if (property?.isTexture) textures.add(property);
      }
    }
  });

  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((surface) => surface.dispose());
  textures.forEach((texture) => texture.dispose());
}

function placeModel(model, station) {
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const width = station.kind === "tree" ? Math.max(3.4, station.height * 1.04) : station.kind === "water" ? 5.6 : 3.25;
  const scale = Math.min(station.height / size.y, width / Math.max(size.x, size.z));
  model.traverse((object) => {
    if (object.isPoints) object.material.size = 0.055;
  });
  if (!(scale > 0) || !Number.isFinite(scale)) return false;

  const group = new THREE.Group();
  group.add(model);
  group.scale.setScalar(scale);
  group.position.set(station.x - center.x * scale, station.surface - bounds.min.y * scale,
    station.z - center.z * scale);
  return group;
}

export function initializeLearningGarden(container, theme, { signal, onNearby, onModelStatus }) {
  signal.throwIfAborted();
  const { scene, camera, controls, renderer, cleanup: cleanupScene } = setupScene(container);
  const cleanups = [];
  const priorTitle = document.title;
  let active = true;

  function cleanup() {
    if (!active) return;
    active = false;
    renderer.setAnimationLoop(null);
    cleanups.reverse().forEach((release) => release());
    releaseMeshes(scene);
    cleanupScene();
    document.title = priorTitle;
  }

  try {
    return setup();
  } catch (error) {
    cleanup();
    throw error;
  }

  function setup() {
    document.title = theme.topic + " · " + theme.title;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = false;
    let dirty = true;
    let resolutionScale = 1;

    function applyResolution() {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const pixelRatio = Math.min(1, Math.sqrt(PIXEL_BUDGET / (width * height))) * resolutionScale;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height);
      dirty = true;
    }
    applyResolution();
    window.addEventListener("resize", applyResolution);
    cleanups.push(() => window.removeEventListener("resize", applyResolution));
    camera.position.set(...theme.view.from);
    orientToward(camera, ...theme.view.toward);

    const canvas = renderer.domElement;
    canvas.setAttribute("aria-label", theme.topic + " interactive garden");
    const landscape = makeLearningLandscape(scene, theme, theme.stops);
    const { stations, walls } = landscape;
    for (const station of stations.filter(({ form }) => form)) {
      scene.add(placeModel(makeTrailSpecimen(station), station));
      onModelStatus(station.id, "ready");
    }
    const children = addGardenChildren(scene, theme.feature, landscape, {
      releaseMeshes,
      onReady: () => { dirty = true; },
    });
    cleanups.push(children.dispose);
    batchGardenMeshes(scene);

    cleanups.push(setupEventListeners(controls, camera, canvas));
    cleanups.push(setupVR(renderer, container));

    let nearby;

    function setNearby(id) {
      if (id === nearby) return;
      nearby = id;
      onNearby(id ?? null);
    }

    function visit(id) {
      const station = stations.find((item) => item.id === id);
      if (!station) return;
      const stepBack = station.kind === "tree" ? 3.55 : 2.7;
      camera.position.set(station.x + (station.x < 0 ? stepBack : -stepBack), -0.35, station.z + 1.45);
      orientToward(camera, station.x, station.surface + station.height * .49, station.z);
      setNearby(id);
    }

    const priorStep = new THREE.Vector3();
    let heldDirection;

    function step(direction, length = 1.3) {
      priorStep.copy(camera.position);
      if (direction === "left" || direction === "right") {
        controls.moveRight(direction === "left" ? -length : length);
      } else {
        controls.moveForward(direction === "back" ? -length : length);
      }
      if (checkCollision(camera, walls)) camera.position.copy(priorStep);
    }

    function beginMovement(direction) {
      heldDirection = direction;
      step(direction, 0.4);
    }

    function endMovement(direction) {
      if (!direction || heldDirection === direction) heldDirection = undefined;
    }

    const stopMovement = () => endMovement();
    window.addEventListener("blur", stopMovement);
    cleanups.push(() => window.removeEventListener("blur", stopMovement));

    const markers = stations.map((station) => station.marker);
    const raycaster = new THREE.Raycaster();
    let start;
    function pointerDown(event) {
      start = [event.clientX, event.clientY];
    }
    function pointerUp(event) {
      if (!start || Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 8) return;
      const rect = canvas.getBoundingClientRect();
      const cursor = new THREE.Vector2(
        (event.clientX - rect.left) / rect.width * 2 - 1,
        1 - (event.clientY - rect.top) / rect.height * 2
      );
      raycaster.setFromCamera(cursor, camera);
      const match = raycaster.intersectObjects(markers.filter((marker) => marker.visible), false)[0];
      if (match) visit(match.object.userData.stopId);
    }
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointerup", pointerUp);
    cleanups.push(() => {
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointerup", pointerUp);
    });

    const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const queue = stations.filter(({ form }) => !form);
    const distance = (station) => Math.hypot(camera.position.x - station.x, camera.position.z - station.z);
    function loadNext() {
      if (!active || signal.aborted || !queue.length) return;

      queue.sort((a, b) => distance(a) - distance(b));
      const station = queue.shift();
      const directory = station.id === "dock-brookmint" ? "dock_brookmint" : station.id;
      gltf.loadAsync(assetUrl("models/" + encodeURIComponent(directory) + "/trail.glb")).then(({ scene: plant }) => {
        if (!active || signal.aborted) {
          releaseMeshes(plant);
          return;
        }
        const placed = placeModel(plant, station);
        if (!placed) {
          releaseMeshes(plant);
          throw new Error("The 3D model has no visible bounds.");
        }
        scene.add(placed);
        dirty = true;
        onModelStatus(station.id, "ready");
      }).catch((error) => {
        if (!active || signal.aborted) return;
        onModelStatus(station.id, "error");
        console.error("Could not load the 3D model for " + station.name, error);
      }).finally(loadNext);
    }
    loadNext();

    const clock = new THREE.Clock();
    const lastPosition = new THREE.Vector3();
    const lastRotation = new THREE.Quaternion();
    let slowFrames = 0;

    renderer.setAnimationLoop(() => {
      const elapsed = clock.getDelta();
      const delta = Math.min(elapsed, 0.2);
      updateMovement(delta, controls, camera, walls);
      if (heldDirection) step(heldDirection, delta * 5);

      const moved = !lastPosition.equals(camera.position) || !lastRotation.equals(camera.quaternion);
      const childrenMoved = children.update(clock.elapsedTime, camera);
      if (!moved && !dirty && !childrenMoved && !renderer.xr.isPresenting) {
        slowFrames = 0;
        return;
      }
      if (moved && !renderer.xr.isPresenting) {
        slowFrames = elapsed > 0.042 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames >= 8 && resolutionScale > 0.6) {
          resolutionScale = Math.max(0.6, resolutionScale * 0.8);
          applyResolution();
          slowFrames = 0;
        }
      }
      lastPosition.copy(camera.position);
      lastRotation.copy(camera.quaternion);
      dirty = false;
      let candidate;
      let minDistance = 3.3;
      let stillNearby = false;
      for (const station of stations) {
        const range = distance(station);
        station.marker.visible = station.marker.position.distanceToSquared(camera.position) > 7.3;
        if (station.id === nearby && range < 4.15) stillNearby = true;
        if (range < minDistance) {
          minDistance = range;
          candidate = station.id;
        }
      }
      if (!stillNearby) setNearby(candidate);
      renderer.render(scene, camera);
    });

    return {
      cleanup, visit, step, beginMovement, endMovement,
      stops: stations.map(({ marker, surface, ...stop }) => stop),
    };
  }
}
