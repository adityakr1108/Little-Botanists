// statue.js
import { assetUrl } from "../../config/assets.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const loadStatueModel = (scene, model, x, y, z, scale_x, scale_y, scale_z, manager) => {
  const loader = new GLTFLoader(manager);
  let statue;
  loader.load(
    assetUrl("models/" + encodeURIComponent(model) + "/scene.gltf"),
    (gltf) => {
      const statue = gltf.scene;


      statue.position.set(x, y, z);
      console.log(`h------ x = ${x}, y = ${y}, z = ${z}`)

      // Scale if necessary
      statue.scale.set(scale_x, scale_y, scale_z);

      // Iterate through all the meshes in the statue and update their materials
      statue.traverse((child) => {
        if (child.isMesh) {
          map: child.material.map,
            // Modify child.material here to improve appearance
            (child.material.metalness = 0.0),
            (child.material.roughness = 0.2),
            // Cast shadow
            (child.castShadow = true);

          // console.log("Statue Material:", child.material);
        }
      });

      // Add the statue to the scene
      scene.add(statue);
    },
    statue,
    (error) => {
      console.error("An error occurred while loading the model.", error);
    }
  );
};
