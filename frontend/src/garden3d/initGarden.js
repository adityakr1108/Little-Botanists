import * as THREE from "three";
import { assetUrl } from "../config/assets.js";
import { setupScene } from "./modules/scene.js";
import { createPaintings } from "./modules/paintings.js";
import { createWalls } from "./modules/walls.js";
import { setupLighting } from "./modules/lighting.js";
import { setupFloor } from "./modules/floor.js";
import { createCeiling } from "./modules/ceiling.js";
import { createBoundingBoxes } from "./modules/boundingBox.js";
import { setupRendering } from "./modules/rendering.js";
import { setupEventListeners } from "./modules/eventListeners.js";
import { clickHandling } from "./modules/clickHandling.js";
import { setupVR } from "./modules/VRSupport.js";
import { loadStatueModel } from "./modules/statue.js";
import { loadPlantModel } from "./modules/plant.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

export async function fetchGardenData(slug, apiBaseUrl, authToken, signal) {
  const base = apiBaseUrl.replace(/\/$/, "");
  const response = await fetch(`${base}/garden/${slug}`, {
    signal,
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) throw new Error("Failed to load garden");
  return response.json();
}

function createGlowingRing(scene, x, z, innerRadius, outerRadius) {
  const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 64);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    side: THREE.DoubleSide,
    opacity: 0.9,
    transparent: true,
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, -3, z);
  scene.add(ring);
  return ring;
}

/**
 * Initialize the 3D garden inside the given container.
 * @param {HTMLElement} container - Root element containing #loader and [data-garden-canvas]
 * @param {string} slug - Garden slug from API
 * @param {{ apiBaseUrl: string, authToken: string, signal: AbortSignal }} options
 * @returns {Promise<{ cleanup: () => void }>}
 */
export async function initGarden(container, slug, { apiBaseUrl, authToken, signal }) {
  const gardenData = await fetchGardenData(slug, apiBaseUrl, authToken, signal);
  signal.throwIfAborted();

  const previousTitle = document.title;
  const { scene, camera, controls, renderer, cleanup: sceneCleanup } = setupScene(container);
  const cleanups = [sceneCleanup];

  const cleanup = () => {
    cleanups.reverse().forEach((dispose) => dispose());
    document.title = previousTitle;
  };

  try {
    initializeScene();
  } catch (error) {
    cleanup();
    throw error;
  }

  return { cleanup };

  function initializeScene() {
    const manager = new THREE.LoadingManager();
    const loaderEl = container.querySelector("#loader") || document.getElementById("loader");
    const percentageEl = loaderEl?.querySelector(".percentage");

    if (loaderEl && percentageEl) {
      manager.onProgress = (url, itemsLoaded, itemsTotal) => {
        const progress = Math.floor((itemsLoaded / itemsTotal) * 100);
        percentageEl.textContent = `Loading ${progress}%`;
      };
      manager.onLoad = () => loaderEl.classList.add("hidden", "garden3d-loader-hidden");
    }

    document.title = gardenData.title;

    const rgbeLoader = new RGBELoader(manager);
    rgbeLoader.load(
      assetUrl("models/environment/" + encodeURIComponent(gardenData.texture) + ".hdr"),
      (env) => {
        env.mapping = THREE.EquirectangularReflectionMapping;
        scene.background = env;
        scene.environment = env;
      },
      undefined,
      () => {}
    );

    const textureLoader = new THREE.TextureLoader(manager);
    const walls = createWalls(scene, textureLoader);
    setupFloor(scene, textureLoader);
    createCeiling(scene, textureLoader);
    const paintings = createPaintings(scene, textureLoader);
    setupLighting(scene, paintings);
    createBoundingBoxes(walls);

    cleanups.push(setupEventListeners(controls, camera, renderer.domElement));
    clickHandling(renderer, camera, paintings);

    const plants = [];
    gardenData.plants.forEach((plant) => {
      loadPlantModel(
        plant.model,
        scene,
        plant.x,
        plant.y,
        plant.z,
        plant.scale_x,
        plant.scale_y,
        plant.scale_z,
        plant.data,
        manager
      )
        .then((model) => plants.push(model))
        .catch((err) => console.error("Error loading plant model:", err));
      createGlowingRing(scene, plant.x, plant.z, 3.4, 3.5);
    });

    gardenData.objects.forEach((object) => {
      loadStatueModel(
        scene,
        object.model,
        object.x,
        object.y,
        object.z,
        object.scale_x,
        object.scale_y,
        object.scale_z,
        manager
      );
    });

    cleanups.push(setupRendering(scene, camera, renderer, plants, controls, walls, container));
    cleanups.push(setupVR(renderer, container));
  }
}
