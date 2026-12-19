import * as THREE from "three";
import { addGardenScenery } from "./gardenScenery.js";

const GROUND = -3;
const UP = new THREE.Vector3(0, 1, 0);

function material(color) {
  return new THREE.MeshLambertMaterial({ color });
}

function add(parent, geometry, surface, x, y, z) {
  const mesh = new THREE.Mesh(geometry, surface);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function flat(parent, geometry, surface, x, y, z) {
  const mesh = add(parent, geometry, surface, x, y, z);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function noise(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function groundTexture(color, seed, contrast) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const brush = canvas.getContext("2d");
  const random = noise(seed);
  brush.fillStyle = color;
  brush.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    brush.fillStyle = random() > 0.48
      ? "rgba(255,245,200," + random() * contrast + ")"
      : "rgba(37,51,29," + random() * contrast + ")";
    brush.fillRect(random() * 256, random() * 256, 1 + random() * 7, 1 + random() * 4);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.encoding = THREE.sRGBEncoding;
  texture.anisotropy = 4;
  return texture;
}

function pathSurface(scene, points, width, color) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, GROUND + 0.055, z)));
  const positions = [];
  const uv = [];
  const faces = [];
  for (let i = 0; i <= 100; i++) {
    const part = i / 100;
    const point = curve.getPointAt(part);
    const tangent = curve.getTangentAt(part);
    for (const sign of [-1, 1]) {
      positions.push(point.x + tangent.z * width * sign, point.y, point.z - tangent.x * width * sign);
      uv.push((sign + 1) / 2, part * 13);
    }
    const a = i * 2;
    if (i > 0) faces.push(a - 2, a, a - 1, a - 1, a, a + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  scene.add(new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({
    map: groundTexture(color, 8, 0.17),
    side: THREE.DoubleSide,
  })));
  return curve;
}

function makeInstancer(parent, geometry, count, colors) {
  const surface = material("#ffffff");
  const group = new THREE.InstancedMesh(geometry, surface, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) group.setColorAt(i, new THREE.Color(colors[i % colors.length]));
  parent.add(group);
  return (index, x, y, z, sx, sy, sz, turn = 0) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, turn, 0);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    group.setMatrixAt(index, dummy.matrix);
  };
}

function addFlowerBorder(scene, trail, palette, spread, count) {
  const leaf = makeInstancer(scene, new THREE.SphereGeometry(1, 6, 4), count * 2, ["#537840", "#78a34f", "#90b853"]);
  const stalk = makeInstancer(scene, new THREE.CylinderGeometry(1, 1, 1, 5), count, ["#487338", "#6b8345"]);
  const flower = makeInstancer(scene, new THREE.SphereGeometry(1, 6, 4), count * 5, palette);
  const centers = makeInstancer(scene, new THREE.SphereGeometry(1, 6, 4), count, ["#ffde63", "#d98447"]);
  const random = noise(365);
  for (let i = 0; i < count; i++) {
    const along = random();
    const point = trail.getPointAt(along);
    const alongPath = trail.getTangentAt(along);
    const sign = i % 2 ? 1 : -1;
    const offset = (2 + random() * spread) * sign;
    const x = point.x + alongPath.z * offset;
    const z = point.z - alongPath.x * offset;
    const height = 0.25 + random() * 0.6;
    stalk(i, x, GROUND + height / 2, z, 0.025, height, 0.025);
    leaf(i * 2, x + 0.11, GROUND + height * 0.43, z, 0.14, 0.045, 0.09, i);
    leaf(i * 2 + 1, x - 0.09, GROUND + height * 0.56, z, 0.13, 0.045, 0.08, -i);
    centers(i, x, GROUND + height + 0.02, z, 0.07, 0.045, 0.07);
    for (let p = 0; p < 5; p++) {
      const angle = p * Math.PI * 2 / 5;
      const radius = 0.075 + height * 0.07;
      flower(i * 5 + p, x + Math.cos(angle) * radius, GROUND + height, z + Math.sin(angle) * radius,
        0.08, 0.04, 0.065, -angle);
    }
  }
}

function tree(scene, x, z, size, colors, seed) {
  const bark = material("#765c3f");
  const random = noise(seed);
  add(scene, new THREE.CylinderGeometry(size * 0.055, size * 0.095, size * 0.67, 8), bark,
    x, GROUND + size * 0.33, z);
  for (let i = 0; i < 5; i++) {
    const angle = i * 2.4;
    const crown = add(scene, new THREE.IcosahedronGeometry(size * (0.24 + random() * 0.14), 2),
      material(colors[i % colors.length]), x + Math.cos(angle) * size * 0.21,
      GROUND + size * (0.74 + random() * 0.29), z + Math.sin(angle) * size * 0.2);
    crown.scale.y = 1.25;
    crown.rotation.y = angle;
  }
}

function makeBench(scene, x, z, angle) {
  const bench = new THREE.Group();
  const timber = material("#a26b45");
  const leg = material("#626f56");
  for (const px of [-0.75, 0.75]) {
    add(bench, new THREE.BoxGeometry(0.13, 0.68, 0.56), leg, px, 0.34, 0);
    add(bench, new THREE.BoxGeometry(0.13, 1.27, 0.12), leg, px, 0.64, -0.3);
  }
  add(bench, new THREE.BoxGeometry(2.13, 0.13, 0.64), timber, 0, 0.66, 0);
  add(bench, new THREE.BoxGeometry(2.13, 0.34, 0.12), timber, 0, 1.06, -0.3);
  bench.position.set(x, GROUND, z);
  bench.rotation.y = angle;
  scene.add(bench);
  return bench;
}

function addPond(scene, x, z) {
  const pebbles = material("#a39ca8");
  const pondEdge = new THREE.RingGeometry(3.91, 4.30, 40);
  flat(scene, pondEdge, pebbles, x, GROUND + 0.18, z).scale.set(1, 1.22, 1);
  const water = new THREE.MeshPhongMaterial({ color: "#5896a8", shininess: 45, specular: "#e4f3fd" });
  flat(scene, new THREE.CircleGeometry(3.94, 40), water, x, GROUND + 0.12, z).scale.set(1, 1.22, 1);
  const pad = material("#709f54");
  const ripple = new THREE.MeshBasicMaterial({ color: "#c8eef1", transparent: true, opacity: 0.65 });
  for (let i = 0; i < 6; i++) {
    const angle = i * 2.4;
    const radius = 2.2 + i * 0.28;
    flat(scene, new THREE.CircleGeometry(0.34, 17, 0.2, 5.8), pad,
      x + Math.cos(angle) * radius, GROUND + 0.15, z + Math.sin(angle) * radius);
    if (i < 3) flat(scene, new THREE.RingGeometry(0.63 + 0.28 * i, 0.65 + 0.28 * i, 40),
      ripple, x - 0.8, GROUND + 0.14, z - 0.5);
  }
}

function addStationBase(scene, theme, stop) {
  if (stop.kind === "water") {
    addPond(scene, stop.x, stop.z);
    return GROUND + 0.15;
  }
  const radius = stop.kind === "tree" ? 2.28 : 1.78;
  const raised = theme.feature === "raised";
  const surface = raised ? GROUND + 0.44 : GROUND + 0.11;
  const dirt = material(theme.feature === "logs" ? "#485e3c" : "#765438");
  if (raised) {
    add(scene, new THREE.BoxGeometry(radius * 2, 0.4, radius * 2.15), material(theme.edging),
      stop.x, GROUND + 0.2, stop.z);
    add(scene, new THREE.BoxGeometry(radius * 1.83, 0.12, radius * 1.95), dirt,
      stop.x, surface - 0.06, stop.z);
  } else {
    flat(scene, new THREE.CircleGeometry(radius, 28), dirt, stop.x, surface, stop.z);
    if (theme.feature !== "logs") {
      flat(scene, new THREE.RingGeometry(radius - 0.10, radius + 0.12, 32), material(theme.edging),
        stop.x, surface + 0.015, stop.z);
    }
  }
  return surface;
}

function sign(scene, theme, stop, x, z) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 150;
  const brush = canvas.getContext("2d");
  brush.beginPath();
  brush.roundRect(4, 4, 504, 140, 38);
  brush.fillStyle = "#fff8e5";
  brush.fill();
  brush.strokeStyle = theme.accent;
  brush.lineWidth = 8;
  brush.stroke();
  brush.fillStyle = theme.accent;
  brush.beginPath();
  brush.arc(71, 74, 40, 0, Math.PI * 2);
  brush.fill();
  brush.fillStyle = "white";
  brush.textAlign = "center";
  brush.textBaseline = "middle";
  brush.font = "bold 47px system-ui";
  brush.fillText(stop.number, 71, 76);
  brush.textAlign = "left";
  brush.fillStyle = "#273628";
  brush.font = "bold 43px system-ui";
  brush.fillText(stop.name, 130, 76, 345);

  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: true }));
  marker.position.set(x, GROUND + 1.65, z);
  marker.scale.set(2.8, 0.82, 1);
  marker.userData.stopId = stop.id;
  scene.add(marker);
  add(scene, new THREE.CylinderGeometry(0.055, 0.077, 1.4, 7), material("#76583f"),
    x, GROUND + 0.7, z);
  return marker;
}

function makeBoundary() {
  const walls = new THREE.Group();
  for (const [x, z, width, depth] of [[-22.5, 0, 1, 46], [22.5, 0, 1, 46], [0, -22.5, 46, 1], [0, 22.5, 46, 1]]) {
    const wall = new THREE.Object3D();
    wall.BoundingBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(x, 0, z), new THREE.Vector3(width, 14, depth)
    );
    walls.add(wall);
  }
  return walls;
}

export function makeLearningLandscape(scene, theme, stops) {
  scene.background = new THREE.Color(theme.sky);
  scene.fog = new THREE.Fog(theme.sky, ...theme.fog);
  scene.add(new THREE.HemisphereLight(theme.ambient, "#6e896b", 0.85));
  const sunlight = new THREE.DirectionalLight(theme.sunlight, theme.feature === "logs" ? 0.64 : 0.92);
  sunlight.position.set(-12, 24, 9);
  scene.add(sunlight);

  const grass = groundTexture(theme.lawn, 18, 0.27);
  grass.repeat.setScalar(theme.grassScale);
  flat(scene, new THREE.PlaneGeometry(148, 148), new THREE.MeshLambertMaterial({ map: grass }),
    0, GROUND, 0);

  const trailWidth = theme.feature === "logs" ? 1.38 : 1.86;
  const trail = pathSurface(scene, theme.path, trailWidth, theme.pathColor);
  const flowerCount = { arch: 128, pond: 100, logs: 41, raised: 57 }[theme.feature];
  addFlowerBorder(scene, trail, theme.palette, theme.feature === "logs" ? 1.6 : 2.7, flowerCount);
  const scenery = [addGardenScenery(scene, theme, trail, GROUND)];

  if (theme.feature !== "logs") {
    const random = noise(126);
    const canopy = theme.feature === "pond" ? ["#4c785c", "#6a9e76", "#7da58d"] : ["#547e45", "#759753", "#8bae62"];
    const count = theme.feature === "raised" ? 8 : 15;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const size = 2.8 + random() * 3.8;
      tree(scene, Math.cos(angle) * (24 + random() * 8), Math.sin(angle) * (24 + random() * 8),
        size, canopy, i + 51);
    }
    scenery.push(makeBench(scene, -11, 11, Math.PI / 2));
    scenery.push(makeBench(scene, 12, -12, -Math.PI / 2));
  }

  const stations = stops.map((stop) => {
    const surface = addStationBase(scene, theme, stop);
    const direction = stop.x < 0 ? 1 : -1;
    const marker = sign(scene, theme, stop, stop.x + direction * 2.0, stop.z + 0.45);
    return { ...stop, surface, marker };
  });
  return { stations, walls: makeBoundary(), ground: GROUND, trail, trailWidth, scenery };
}

export function orientToward(camera, x, y, z) {
  camera.up.copy(UP);
  camera.lookAt(x, y, z);
}
