// statue.js
import { assetUrl } from "../../config/assets.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const loadPlantModel = (model, scene, x, y, z, scaleX, scaleY, scaleZ, data, manager) => {
  const loader = new GLTFLoader(manager);
  const modelDirectory = model === "dock-brookmint" ? "dock_brookmint" : model;

  // Return a promise that resolves with the plant model
  return new Promise((resolve, reject) => {
    loader.load(
      assetUrl("models/" + encodeURIComponent(modelDirectory) + "/scene.gltf"),
      (gltf) => {
        const plant = gltf.scene;

        // Position the plant at the specified coordinates
        plant.position.set(x, y, z);

        // Scale the plant if necessary
        plant.scale.set(scaleX, scaleY, scaleZ);

        plant.data = data;
        // Traverse through all meshes in the plant and update their materials
        // plant.traverse((child) => {
        //   if (child.isMesh) {
        //     child.material.metalness = 0.0;
        //     child.material.roughness = 0.2;
        //     child.castShadow = true;
        //   }
        // });

        // Add the plant to the scene
        scene.add(plant);

        // Resolve the promise with the plant model
        resolve(plant);
      },
      undefined,
      (error) => {
        console.error("An error occurred while loading the model.", error);
        // Reject the promise if there is an error
        reject(error);
      }
    );
  });
};
