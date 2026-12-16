import { Euler } from "three";
import { keysPressed } from "./movement.js";
import { startAudio, stopAudio } from "./audioGuide.js";

export function setupEventListeners(controls, camera, canvas) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const rotation = new Euler(0, 0, 0, "YXZ");
  let drag;

  function resetKeys() {
    for (const key of Object.keys(keysPressed)) keysPressed[key] = false;
  }

  document.addEventListener("keydown", (event) => {
    if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (Object.hasOwn(keysPressed, key)) {
      event.preventDefault();
      keysPressed[key] = true;
      return;
    }

    if (event.repeat || event.target.closest?.("button, a, summary")) return;
    switch (key) {
      case "Enter":
      case " ":
        event.preventDefault();
        if (controls.isLocked) controls.unlock();
        else controls.lock();
        break;
      case "Escape":
      case "m":
        controls.unlock();
        break;
      case "g":
        startAudio();
        break;
      case "p":
        controls.unlock();
        stopAudio();
        break;
      case "r":
        location.reload();
        break;
    }
  }, options);

  document.addEventListener("keyup", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (Object.hasOwn(keysPressed, key)) keysPressed[key] = false;
  }, options);
  window.addEventListener("blur", resetKeys, options);

  canvas.addEventListener("pointerdown", (event) => {
    if (controls.isLocked || event.button !== 0 || drag) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, options);
  canvas.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    rotation.setFromQuaternion(camera.quaternion);
    rotation.y -= (event.clientX - drag.x) * 0.003;
    rotation.x -= (event.clientY - drag.y) * 0.003;
    rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotation.x));
    camera.quaternion.setFromEuler(rotation);
    drag.x = event.clientX;
    drag.y = event.clientY;
  }, options);
  canvas.addEventListener("lostpointercapture", (event) => {
    if (drag?.id === event.pointerId) drag = undefined;
  }, options);

  return () => {
    listeners.abort();
    resetKeys();
    stopAudio();
  };
}
