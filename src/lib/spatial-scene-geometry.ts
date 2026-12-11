import type * as ThreeNs from "three";

export function buildSpatialGeometry(THREE: typeof ThreeNs) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(8, 7, 10);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xb9d5ff, 2.5));

  const key = new THREE.DirectionalLight(0xdceaff, 5);
  key.position.set(3, 8, 5);
  scene.add(key);

  const rim = new THREE.PointLight(0x3478ff, 70);
  rim.position.set(-3, 2, -2);
  scene.add(rim);

  const system = new THREE.Group();
  scene.add(system);
  const panels: ThreeNs.Mesh[] = [];
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0x182d50,
    metalness: 0.5,
    roughness: 0.35,
  });
  const blue = new THREE.MeshStandardMaterial({
    color: 0x508eff,
    emissive: 0x1957da,
    emissiveIntensity: 0.7,
    metalness: 0.3,
    roughness: 0.3,
  });
  const pale = new THREE.MeshStandardMaterial({
    color: 0x8eb3e8,
    metalness: 0.2,
    roughness: 0.4,
  });

  function box(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    material = baseMaterial,
  ) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    system.add(mesh);
    return mesh;
  }

  for (let i = 0; i < 3; i++) {
    const y = -1.35 + i * 1.35;
    const panel = box(4.5, 0.13, 3.4, 0, y, 0, baseMaterial.clone());
    panels.push(panel);
    panel.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(panel.geometry),
        new THREE.LineBasicMaterial({ color: i === 2 ? 0x71acff : 0x35577d }),
      ),
    );
    for (let j = 0; j < 3; j++) {
      box(0.86, 0.1, 0.75, -1.43 + j * 1.4, y + 0.13, -0.7, j === i ? blue : pale);
      box(0.85, 0.05, 0.08, -1.43 + j * 1.4, y + 0.12, 0.02, pale);
      box(0.52, 0.05, 0.07, -1.59 + j * 1.4, y + 0.12, 0.21, pale);
    }
    box(3.65, 0.06, 0.12, 0, y + 0.13, 0.95, blue);
    for (let j = 0; j < 8; j++) {
      box(0.14, 0.04, 0.12, -1.7 + j * 0.23, y + 0.15, 1.23, pale);
    }
  }

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.7, -1.35, 0.8),
    new THREE.Vector3(3.1, -0.7, 0.8),
    new THREE.Vector3(3.1, 0.7, 0.8),
    new THREE.Vector3(2.7, 1.35, 0.8),
  ]);
  system.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.018, 6, false), blue));
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), blue);
  system.add(pulse);

  const grid = new THREE.GridHelper(16, 24, 0x233a58, 0x14243c);
  grid.position.y = -2.1;
  scene.add(grid);

  return { scene, camera, system, panels, curve, pulse, baseMaterial };
}
