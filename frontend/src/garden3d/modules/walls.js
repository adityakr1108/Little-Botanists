import * as THREE from "three";
import { assetUrl } from "../../config/assets.js";

export function createWalls(scene, textureLoader) {
  let wallGroup = new THREE.Group();
  scene.add(wallGroup);

  const normalTexture = textureLoader.load(
    assetUrl("leather_white_4k.gltf/textures/leather_white_nor_gl_4k.jpg")
  );
  const roughnessTexture = textureLoader.load(
    assetUrl("leather_white_4k.gltf/textures/leather_white_rough_4k.jpg")
  );

  normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
  roughnessTexture.wrapS = roughnessTexture.wrapT = THREE.RepeatWrapping;

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: normalTexture,
    roughnessMap: roughnessTexture,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.2
  });
  // Front Wall
  const frontWall = new THREE.Mesh(
    new THREE.BoxGeometry(45, 45, 0.001),
    wallMaterial
  );

  frontWall.position.z = -22.5;

  // Left Wall
  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(45, 45, 0.001),
    wallMaterial
  );

  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.x = -22.5;

  // Right Wall
  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(45, 45, 0.001),
    wallMaterial
  );

  rightWall.position.x = 22.5;
  rightWall.rotation.y = Math.PI / 2;

  // Back Wall
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(45, 45, 0.001),
    wallMaterial
  );
  backWall.position.z = 22.5;
  // backWall.position.x = -22.5;

  console.log(frontWall.position, backWall.position);

  wallGroup.add(frontWall, backWall, leftWall, rightWall);

  return wallGroup;
}
