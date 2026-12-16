import * as THREE from "three";
import { PointerLockControls } from "three-stdlib";

/**
 * @param {HTMLElement} rootContainer - Container that has [data-garden-canvas] for the canvas
 * @returns {{ camera, controls, renderer, cleanup }}
 */
export function setupScene(rootContainer) {
  const canvasContainer = rootContainer.querySelector("[data-garden-canvas]") || rootContainer;
  const width = canvasContainer.clientWidth || window.innerWidth;
  const height = canvasContainer.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
  scene.add(camera);
  camera.position.set(0, 2, 15);

  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setSize(width, height);
  renderer.setClearColor(0xffffff, 1);
  canvasContainer.appendChild(renderer.domElement);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const controls = new PointerLockControls(camera, renderer.domElement);
  scene.add(controls.getObject());

  const resizeHandler = () => {
    const w = canvasContainer.clientWidth || window.innerWidth;
    const h = canvasContainer.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", resizeHandler, false);

  const cleanup = () => {
    window.removeEventListener("resize", resizeHandler, false);
    if (controls.isLocked) controls.unlock();
    controls.dispose();
    renderer.domElement.remove();
    scene.clear();
    renderer.dispose();
  };

  return { scene, camera, controls, renderer, cleanup };
}
