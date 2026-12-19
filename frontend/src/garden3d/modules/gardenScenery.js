import * as THREE from "three";

function add(group, geometry, color, x, y, z, options = {}) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color, ...options }));
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

function box(group, color, x, y, z, width, height, length) {
  return add(group, new THREE.BoxGeometry(width, height, length), color, x, y, z);
}

function cylinder(group, color, x, y, z, radius, height, sides = 14, base = radius) {
  return add(group, new THREE.CylinderGeometry(radius, base, height, sides), color, x, y, z);
}

function circle(group, color, x, y, z, radius, sides = 36) {
  const piece = add(group, new THREE.CircleGeometry(radius, sides), color, x, y, z);
  piece.rotation.x = -Math.PI / 2;
  return piece;
}

function segment(group, color, first, second, width) {
  const from = new THREE.Vector3(...first);
  const to = new THREE.Vector3(...second);
  const midpoint = from.clone().lerp(to, .5);
  const bar = box(group, color, midpoint.x, midpoint.y, midpoint.z, width, from.distanceTo(to), width);
  bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
  return bar;
}

function arch(group, { x = 0, z, span, spring, color, width }) {
  const points = [];
  for (let i = 0; i <= 18; i++) {
    const angle = i * Math.PI / 18;
    points.push(new THREE.Vector3(x + Math.cos(angle) * span, spring + Math.sin(angle) * span * .78, z));
  }
  add(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 26, width, 7), color, 0, 0, 0);
  for (const side of [-1, 1]) {
    box(group, color, x + span * side, spring / 2, z, width * 2, spring, width * 2.3);
    box(group, "#bd8059", x + span * side, .18, z, width * 3.2, .36, width * 3.2);
  }
}

function sunnyCourt(group, trail) {
  const cream = "#ecc89b";
  const terra = "#b95c3c";
  arch(group, { z: 7.6, span: 2.72, spring: 2.05, color: terra, width: .24 });

  circle(group, terra, 0, .095, .9, 3.3);
  circle(group, cream, 0, .103, .9, 2.94);
  circle(group, "#ce733f", 0, .108, .9, .88, 20);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const tile = box(group, i % 2 ? "#aa513e" : "#df9353",
      Math.sin(a) * 1.53, .111, .9 + Math.cos(a) * 1.53, .23, .012, .95);
    tile.rotation.y = a;
  }

  for (let i = 0; i < 30; i++) {
    const t = (i + .45) / 30;
    const point = trail.getPointAt(t);
    const tangent = trail.getTangentAt(t);
    if (Math.abs(point.z - .9) < 3.2) continue;
    for (const side of [-1, 1]) {
      const brick = box(group, i % 2 ? terra : "#d58d62", point.x + tangent.z * 2.06 * side,
        .15, point.z - tangent.x * 2.06 * side, .28, .26, .82);
      brick.rotation.y = Math.atan2(tangent.x, tangent.z);
    }
  }

  for (const x of [-6.7, 6.7]) {
    arch(group, { x, z: -19.2, span: 2.1, spring: 1.66, color: "#cf9470", width: .17 });
  }
  for (const [x, z] of [[-3.3, 7.1], [3.3, 7.1], [-9.2, -14], [9.2, -13]]) {
    cylinder(group, "#bf6440", x, .55, z, .48, 1.1, 14, .29);
    cylinder(group, "#e2a277", x, 1.02, z, .53, .15, 16);
    cylinder(group, "#714a32", x, 1.11, z, .43, .04, 16);
    for (let i = 0; i < 5; i++) {
      const color = ["#6b8f44", "#779444", "#8aaa55"][i % 3];
      const angle = i * 2.4;
      add(group, new THREE.IcosahedronGeometry(.32, 1), color,
        x + Math.cos(angle) * .25, 1.37 + .09 * i, z + Math.sin(angle) * .25);
    }
  }
}

function waterGarden(group, trail) {
  const white = "#d3d9e1";
  const slate = "#838da9";

  for (let i = 0; i < 23; i++) {
    const p = trail.getPointAt((i + .45) / 23);
    const tile = cylinder(group, i % 2 ? white : "#bcc4d2", p.x, .081, p.z, .87, .15, 7);
    tile.scale.set(1.25, 1, .83);
    tile.rotation.y = (i % 5 - 2) * .22;
  }

  for (const x of [-7.4, -2.9]) {
    for (const z of [6.2, 1.9, -2.4]) box(group, white, x, 1.54, z, .16, 3.08, .16);
    box(group, white, x, 3.02, 1.9, .23, .19, 9.35);
  }
  for (let i = 0; i < 13; i++) {
    box(group, i % 2 ? "#c0c9dc" : white, -5.15, 3.24, 6.44 - i * .75, 5.21, .12, .15);
  }

  for (let plank = 0; plank < 9; plank++) {
    box(group, plank % 2 ? "#a58368" : "#b69775", 3.0 + plank * .32, .19, 1.46, .30, .13, 1.75);
  }
  for (const x of [3.2, 5.4]) {
    for (const z of [.58, 2.34]) cylinder(group, "#785e4f", x, .35, z, .10, .7, 8);
  }

  for (const [x, z] of [[12.7, 5.5], [12.0, -1.5], [7.8, -4.8], [4.9, 4.1]]) {
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4;
      const dx = Math.cos(a) * .36;
      const dz = Math.sin(a) * .36;
      segment(group, i % 2 ? "#54846e" : "#76a28c", [x, .02, z],
        [x + dx, .67 + .18 * (i % 4), z + dz], .045);
    }
  }
  for (const [x, z] of [[10.2, 6.9], [10.8, -4.8], [13.1, .3]]) {
    cylinder(group, slate, x, .19, z, .62, .36, 7);
  }
}

function evergreen(group, x, z, height, alternate) {
  const shades = alternate ? ["#45674e", "#4e7255", "#65865d"] : ["#304e3f", "#3a5d46", "#507555"];
  cylinder(group, "#695341", x, height * .3, z, height * .048, height * .6, 7);
  for (let tier = 0; tier < 3; tier++) {
    add(group, new THREE.ConeGeometry(height * (.245 - tier * .039), height * .48, 9),
      shades[tier], x, height * (.37 + tier * .215), z);
  }
}

function woodland(group, trail, stops) {
  function plantEvergreen(x, z, height, alternate) {
    const canopyRadius = height * .245;
    if (stops.some(stop => Math.hypot(x - stop.x, z - stop.z) <
      canopyRadius + Math.max(3.4, stop.height * 1.04) / 2 + .65)) return;
    evergreen(group, x, z, height, alternate);
  }

  for (const [x, z, height] of [
    [-10, 12, 8.4], [10, 13, 7.8], [-12, 4, 8.2], [12, 4, 9.6], [-10, -5, 7.1], [12, -4, 8.8],
    [-13, -13, 10.0], [12, -12, 8.8], [-7, -20, 9.2], [4, -21, 8.1], [21, -16, 10.6],
  ]) plantEvergreen(x, z, height, x > 0);
  for (let i = 0; i < 22; i++) {
    const angle = i * Math.PI * 2 / 22;
    plantEvergreen(Math.cos(angle) * 25.5, Math.sin(angle) * 25.5, 6.2 + (i * 7 % 9) * .64, i % 2 === 0);
  }

  for (const [x, z, angle] of [[-7.8, 11.2, .16], [9.8, 1.8, .45], [-11.8, -10.2, -.4]]) {
    const log = cylinder(group, "#745744", x, .39, z, .39, 3.45, 9);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = angle;
    const cap = cylinder(group, "#c19a6b", x + 1.76 * Math.cos(angle), .38, z - 1.76 * Math.sin(angle),
      .33, .032, 12);
    cap.rotation.copy(log.rotation);
  }

  for (let i = 0; i < 27; i++) {
    const t = (i + .4) / 27;
    const p = trail.getPointAt(t);
    const tangent = trail.getTangentAt(t);
    const side = i % 2 ? 1 : -1;
    const x = p.x + tangent.z * 2.2 * side;
    const z = p.z - tangent.x * 2.2 * side;
    const rock = add(group, new THREE.IcosahedronGeometry(.40 + (i % 3) * .11, 0),
      i % 2 ? "#7c8964" : "#536854", x, .19, z);
    rock.scale.set(1.22, .65, 1);
    rock.rotation.y = i * 1.75;
  }
}

function herbWorkshop(group, trail) {
  const frame = "#46766a";
  const dark = "#325950";
  for (const z of [8, 4, 0, -4, -8]) {
    for (const x of [-3.1, 3.1]) {
      box(group, frame, x, 1.33, z, .14, 2.66, .17);
      box(group, "#b78261", x, .18, z, .32, .36, .34);
      segment(group, frame, [x, 2.66, z], [0, 4.15, z], .14);
    }
    box(group, dark, 0, 2.67, z, 6.28, .10, .11);
  }
  for (const [x, y] of [[-3.1, 2.7], [3.1, 2.7], [0, 4.15], [-1.55, 3.37], [1.55, 3.37]]) {
    box(group, dark, x, y, 0, .095, .10, 16.4);
  }
  const halfSpan = 3.1;
  const eave = 2.66;
  const ridge = 4.15;
  const pitch = Math.atan2(ridge - eave, halfSpan);
  for (const side of [-1, 1]) {
    const glass = add(group, new THREE.PlaneGeometry(Math.hypot(halfSpan, ridge - eave), 16), "#b6daca",
      side * halfSpan / 2, (eave + ridge) / 2 + .025, 0, {
      transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide,
    });
    glass.rotateZ(-side * pitch);
    glass.rotateX(-Math.PI / 2);
  }

  for (let i = 0; i < 31; i++) {
    const p = trail.getPointAt((i + .5) / 31);
    for (const side of [-1, 1]) {
      box(group, (i + side) % 2 ? "#af735b" : "#c18c74", p.x + side * .54, .096,
        p.z + side * .21, 1.04, .10, .82);
    }
  }

  for (const x of [-11.3, 11.3]) {
    for (const z of [-2, -8, -14]) {
      box(group, "#9e6746", x, .4, z, 2.65, .8, 3.1);
      box(group, "#614832", x, .82, z, 2.31, .08, 2.76);
      for (let i = 0; i < 4; i++) {
        add(group, new THREE.IcosahedronGeometry(.37, 1), i % 2 ? "#60834f" : "#80a063",
          x - .65 + i % 2 * 1.28, 1.10, z - .63 + Math.floor(i / 2) * 1.26);
      }
    }
  }

  for (const [x, z] of [[4.05, 8.6], [-4.25, -8.6]]) {
    cylinder(group, "#8b5f3d", x, .52, z, .53, 1.04, 14);
    cylinder(group, "#59756c", x, .22, z, .57, .12);
    cylinder(group, "#59756c", x, .84, z, .57, .12);
    cylinder(group, "#52766d", x, 1.05, z, .46, .03);
  }
}

export function addGardenScenery(scene, theme, trail, ground) {
  const props = new THREE.Group();
  props.position.y = ground;
  if (theme.feature === "arch") sunnyCourt(props, trail);
  else if (theme.feature === "pond") waterGarden(props, trail);
  else if (theme.feature === "logs") woodland(props, trail, theme.stops);
  else herbWorkshop(props, trail);
  scene.add(props);
  return props;
}

