import * as THREE from "three";

export function makeSeatedPose(model, bounds) {
  const bones = new Map();
  model.traverse((node) => {
    if (node.isBone) bones.set(node.name.replace(/[ _]/g, "").toLowerCase(), node);
  });
  const saved = new Map([...bones.values()].map((bone) => [bone, bone.quaternion.clone()]));
  const origin = new THREE.Vector3(), direction = new THREE.Vector3(), target = new THREE.Vector3();
  const inverse = new THREE.Quaternion(), turn = new THREE.Quaternion();

  function aim(bone, child, x, y, z) {
    bone.getWorldPosition(origin);
    child.getWorldPosition(direction).sub(origin).normalize();
    bone.parent.getWorldQuaternion(inverse).invert();
    direction.applyQuaternion(inverse);
    target.set(x, y, z).normalize().applyQuaternion(inverse);
    bone.quaternion.premultiply(turn.setFromUnitVectors(direction, target));
    bone.updateWorldMatrix(false, true);
  }

  const hips = bones.get("bip02pelvis") ?? bones.get("bip01pelvis") ?? bones.get("hips");
  if (!hips) return null;
  const hipX = hips.getWorldPosition(origin).x;
  const limbs = [];
  for (const side of ["left", "right"]) {
    const prefix = "bip0";
    const short = side[0];
    const find = (biped, other) => bones.get(prefix + "2" + short + biped) ??
      bones.get(prefix + "1" + short + biped) ?? bones.get(side + other);
    const thigh = find("thigh", "upleg"), knee = find("calf", "leg");
    const foot = find("foot", "foot"), toe = find("toe0", "toebase");
    const shoulder = find("upperarm", "arm"), elbow = find("forearm", "forearm"), hand = find("hand", "hand");
    if (!thigh || !knee || !foot || !toe || !shoulder || !elbow || !hand) return null;
    limbs.push({ thigh, knee, foot, toe, shoulder, elbow, hand });
  }
  for (const { thigh, knee, foot, toe, shoulder, elbow, hand } of limbs) {
    const outside = Math.sign(thigh.getWorldPosition(origin).x - hipX);
    aim(thigh, knee, outside * .28, .60, 1);
    aim(knee, foot, -outside * .12, -.55, 1);
    aim(foot, toe, 0, .06, 1);
    aim(shoulder, elbow, 0, -1, .36);
    aim(elbow, hand, 0, -.46, 1);
  }

  const seatedBounds = new THREE.Box3();
  model.updateMatrixWorld(true);
  model.traverse((node) => { if (node.isSkinnedMesh) node.computeBoundingBox(); });
  seatedBounds.setFromObject(model);
  const tracks = [...bones.values()].map((bone) => new THREE.QuaternionKeyframeTrack(
    bone.uuid + ".quaternion", [0], bone.quaternion.toArray()
  ));
  for (const [bone, rotation] of saved) bone.quaternion.copy(rotation);
  model.updateMatrixWorld(true);
  model.traverse((node) => { if (node.isSkinnedMesh) node.computeBoundingBox(); });
  return { clip: new THREE.AnimationClip("Sit near plant", 1, tracks), drop: bounds.min.y - seatedBounds.min.y };
}

