import * as THREE from "three";
import { assetUrl } from "../../config/assets.js";

export const setupFloor = (scene, textureLoader) => {
  // Load the textures
  const colorTexture = textureLoader.load(
    assetUrl("WoodFloor040_4K-JPG/Grass001_1K-JPG_Color.jpg")
  );
  const displacementTexture = textureLoader.load(
    assetUrl("WoodFloor040_4K-JPG/Grass001_1K-JPG_Displacement.jpg")
  );
  const normalTexture = textureLoader.load(
    assetUrl("WoodFloor040_4K-JPG/Grass001_1K-JPG_NormalGL.jpg")
  );
  const roughnessTexture = textureLoader.load(
    assetUrl("WoodFloor040_4K-JPG/Grass001_1K-JPG_Roughness.jpg")
  );
  const aoTexture = textureLoader.load(
    assetUrl("WoodFloor040_4K-JPG/Grass001_1K-JPG_AmbientOcclusion.jpg")
  );

  colorTexture.encoding = THREE.sRGBEncoding;

  // Set texture parameters
  colorTexture.wrapS = colorTexture.wrapT = THREE.RepeatWrapping;
  displacementTexture.wrapS = displacementTexture.wrapT = THREE.RepeatWrapping;
  normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
  roughnessTexture.wrapS = roughnessTexture.wrapT = THREE.RepeatWrapping;
  aoTexture.wrapS = aoTexture.wrapT = THREE.RepeatWrapping;

  const planeGeometry = new THREE.PlaneGeometry(45, 45);
  planeGeometry.setAttribute("uv2", planeGeometry.attributes.uv.clone());
  const planeMaterial = new THREE.MeshStandardMaterial({
    map: colorTexture,
    displacementMap: displacementTexture,
    normalMap: normalTexture,
    roughnessMap: roughnessTexture,
    aoMap: aoTexture,
    displacementScale: 0.1,
  });

  const floorPlane = new THREE.Mesh(planeGeometry, planeMaterial);

  floorPlane.rotation.x = -Math.PI / 2;
  floorPlane.position.y = -Math.PI;

  scene.add(floorPlane);
};
