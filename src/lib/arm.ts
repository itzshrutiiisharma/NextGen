import * as THREE from 'three';

export function initRoboticArm(): void {
  const box = document.querySelector<HTMLElement>('[data-arm-stage]');
  if (!box) return;

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  box.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x07103d, 0.95));
  const sun = new THREE.DirectionalLight(0xffffff, 0.85);
  sun.position.set(4, 8, 6);
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0x8fb0ff, 0.45);
  rim.position.set(-5, 4, -4);
  scene.add(rim);

  const mat = (color: number): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, metalness: 0.42, roughness: 0.34 });

  const yellow = mat(0xffc21c);
  const navy = mat(0x1b2250);
  const steel = mat(0xdfe6ff);

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  const cyl = (r: number, h: number): THREE.CylinderGeometry =>
    new THREE.CylinderGeometry(r, r, h, 32);
  const boxGeo = (x: number, y: number, z: number): THREE.BoxGeometry =>
    new THREE.BoxGeometry(x, y, z);

  const rig = new THREE.Group();
  scene.add(rig);
  addMesh(rig, cyl(1.1, 0.35), navy);

  const turn = new THREE.Group();
  rig.add(turn);
  addMesh(turn, cyl(0.7, 0.7), yellow, 0, 0.5);

  const makeJoint = (parent: THREE.Object3D, y: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.y = y;
    parent.add(g);
    addMesh(g, cyl(0.38, 0.9), navy).rotation.x = Math.PI / 2;
    return g;
  };

  const shoulder = makeJoint(turn, 1);
  addMesh(shoulder, boxGeo(0.45, 2.2, 0.45), yellow, 0, 1.1);

  const elbow = makeJoint(shoulder, 2.2);
  addMesh(elbow, boxGeo(0.34, 1.9, 0.34), yellow, 0, 0.95);

  const wrist = makeJoint(elbow, 1.9);
  addMesh(wrist, cyl(0.12, 0.8), steel, 0, 0.4);
  addMesh(wrist, new THREE.ConeGeometry(0.12, 0.35, 16), navy, 0, 0.95);

  const tip = new THREE.Object3D();
  tip.position.y = 1.15;
  wrist.add(tip);

  const glow = new THREE.PointLight(0x8fe3ff, 2, 5.5);
  scene.add(glow);

  const SPARK_COUNT = 80;
  const positions = new Float32Array(SPARK_COUNT * 3);
  const sparks = Array.from({ length: SPARK_COUNT }, () => ({
    life: 0,
    vel: new THREE.Vector3(),
  }));
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const sparkPts = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({ color: 0xffe28a, size: 0.075 }),
  );
  sparkPts.frustumCulled = false;
  scene.add(sparkPts);

  scene.add(new THREE.GridHelper(30, 30, 0xffb81c, 0x23408f));

  let mx = 0;
  let my = 0;

  box.addEventListener('pointermove', (e: PointerEvent) => {
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = (e.clientY / window.innerHeight) * 2 - 1;
  });

  const fit = (): void => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (w === 0 || h === 0) return;
    const isMobile = w < 900;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.set(0, 4, isMobile ? 16 : 11);
    camera.lookAt(0, isMobile ? 3.2 : 2.2, 0);
    camera.updateProjectionMatrix();
    rig.position.x = isMobile ? 0 : 2.6;
  };

  window.addEventListener('resize', fit);
  fit();

  const worldTip = new THREE.Vector3();

  const animate = (t: number): void => {
    requestAnimationFrame(animate);

    // Skip GPU render when deck panel is hidden off-screen
    if (box.closest('.deck-panel')?.getAttribute('style')?.includes('visibility: hidden')) {
      return;
    }

    const a = calm ? 0 : t / 1000;
    turn.rotation.y += (mx * 1.3 + Math.sin(a * 0.5) * 0.25 - turn.rotation.y) * 0.05;
    shoulder.rotation.z = 0.55 + my * 0.25 + Math.sin(a) * 0.08;
    elbow.rotation.z = -1.35 + my * 0.35;
    wrist.rotation.z = -1.2 + Math.sin(a * 2) * 0.12;

    scene.updateMatrixWorld();
    tip.getWorldPosition(worldTip);
    glow.position.copy(worldTip);
    glow.intensity = calm ? 1.8 : 1.5 + Math.random() * 2;

    sparks.forEach((p, i) => {
      if (p.life-- <= 0 && !calm) {
        p.life = 10 + Math.random() * 30;
        positions.set([worldTip.x, worldTip.y, worldTip.z], i * 3);
        p.vel
          .set(Math.random() - 0.5, Math.random() * 0.7, Math.random() - 0.5)
          .multiplyScalar(0.16);
      }
      p.vel.y -= 0.006;
      positions[i * 3] += p.vel.x;
      positions[i * 3 + 1] += p.vel.y;
      positions[i * 3 + 2] += p.vel.z;
    });

    sparkGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  };

  requestAnimationFrame(animate);
}
