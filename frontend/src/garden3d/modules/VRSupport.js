import { VRButton } from "three/examples/jsm/webxr/VRButton.js";

export function setupVR(renderer, container) {
  let button;
  let cancelled = false;

  navigator.xr?.isSessionSupported("immersive-vr").then((supported) => {
    if (!supported || cancelled) return;
    renderer.xr.enabled = true;
    button = VRButton.createButton(renderer);
    container.appendChild(button);
  }).catch((error) => console.warn("Could not check VR support:", error));

  return () => {
    cancelled = true;
    button?.remove();
  };
}
