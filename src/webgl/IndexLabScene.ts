/**
 * CHAtizi INDEX LAB v2 — Full-Bleed 3D Kinetic Architectural Sculpture (Three.js)
 * 6 floating brushed-ceramic/vermilion/titanium monoliths arranged in a kinetic louver arc.
 * Responds to pointer velocity, scroll expansion, and active brand selection (01-06).
 */
import * as THREE from 'three';

export interface IndexLabSceneHandle {
  highlightPlate: (index: number) => void;
  destroy: () => void;
}

export function mountIndexLabScene(container: HTMLElement): IndexLabSceneHandle | null {
  const prefersReduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('reduced-motion');

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: window.innerWidth > 768,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    container.dataset.webgl = 'fallback';
    return null;
  }

  const isMobile = window.innerWidth < 768;
  const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x000000, 0);

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  container.dataset.webgl = 'active';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    38,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0.15, isMobile ? 11.2 : 8.2);

  // Architectural Studio Lighting
  const ambient = new THREE.AmbientLight(0xf4f2ec, 1.45);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(6, 9, 7);
  scene.add(keyLight);

  const vermilionLight = new THREE.PointLight(0xe43623, 2.4, 22);
  vermilionLight.position.set(-4, 2, 4);
  scene.add(vermilionLight);

  const rimLight = new THREE.DirectionalLight(0xb4b8b7, 1.1);
  rimLight.position.set(-6, -4, 3);
  scene.add(rimLight);

  const root = new THREE.Group();
  root.position.x = isMobile ? 0 : 1.5;
  scene.add(root);

  // Precision Orbital Ring (Architectural Gyroscope)
  const ringGeo = new THREE.TorusGeometry(3.35, 0.018, 12, 96);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x20201e,
    metalness: 0.75,
    roughness: 0.25,
  });
  const gyroRing = new THREE.Mesh(ringGeo, ringMat);
  gyroRing.rotation.x = Math.PI * 0.42;
  root.add(gyroRing);

  const innerRingGeo = new THREE.TorusGeometry(2.65, 0.012, 12, 72);
  const innerRingMat = new THREE.MeshStandardMaterial({
    color: 0xe43623,
    metalness: 0.4,
    roughness: 0.35,
  });
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.rotation.x = Math.PI * 0.56;
  innerRing.rotation.y = 0.35;
  root.add(innerRing);

  // 6 Kinetic Brand Monoliths
  const plateCount = 6;
  const plates: THREE.Group[] = [];
  const geos: THREE.BufferGeometry[] = [ringGeo, innerRingGeo];
  const mats: THREE.Material[] = [ringMat, innerRingMat];

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xf4f2ec,
    metalness: 0.14,
    roughness: 0.42,
  });
  const graphiteMat = new THREE.MeshStandardMaterial({
    color: 0x20201e,
    metalness: 0.55,
    roughness: 0.32,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xe43623,
    metalness: 0.22,
    roughness: 0.34,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xb4b8b7,
    metalness: 0.8,
    roughness: 0.22,
  });
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x20201e,
    transparent: true,
    opacity: 0.35,
  });
  mats.push(ceramicMat, graphiteMat, redMat, titaniumMat, edgeMat);

  for (let i = 0; i < plateCount; i++) {
    const g = new THREE.Group();
    const w = 1.55;
    const h = 2.85;
    const d = 0.1;

    const bodyGeo = new THREE.BoxGeometry(w, h, d);
    geos.push(bodyGeo);
    const bodyMat = i === 0 ? redMat : i % 2 === 1 ? ceramicMat : graphiteMat;
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    g.add(body);

    const edges = new THREE.EdgesGeometry(bodyGeo);
    geos.push(edges);
    g.add(new THREE.LineSegments(edges, edgeMat));

    // Metallic Index Notch
    const notchGeo = new THREE.BoxGeometry(0.45, 0.12, 0.14);
    geos.push(notchGeo);
    const notch = new THREE.Mesh(notchGeo, i === 0 ? titaniumMat : redMat);
    notch.position.set(-0.45 + i * 0.16, h / 2 + 0.06, 0.02);
    g.add(notch);

    const angle = ((i - 2.5) / 5) * 1.15;
    g.userData = { angle, index: i };
    root.add(g);
    plates.push(g);
  }

  let activeIndex = 0;
  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;
  let isVisible = true;
  let rafId = 0;
  const clock = new THREE.Clock();

  const onPointerMove = (e: PointerEvent) => {
    if (isMobile) return;
    mouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    mouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  };

  const onScroll = () => {
    scrollProgress = Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 1.2);
  };

  const onResize = () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.02 }
  );
  observer.observe(container);

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (!isVisible) return;

    const t = clock.getElapsedTime();

    // Smooth gyroscope spin
    if (!prefersReduced) {
      gyroRing.rotation.z = t * 0.16;
      innerRing.rotation.z = -t * 0.24;
    }

    // Whole sculpture pointer parallax
    const targetRotY = prefersReduced ? -0.18 : mouseX * 0.34 - 0.18;
    const targetRotX = prefersReduced ? 0.06 : -mouseY * 0.2 + 0.06;
    root.rotation.y += (targetRotY - root.rotation.y) * 0.07;
    root.rotation.x += (targetRotX - root.rotation.x) * 0.07;

    // Fan out monoliths in kinetic arc
    plates.forEach((p, idx) => {
      const isSelected = idx === activeIndex;
      const spread = 1 + scrollProgress * 0.55;
      const offsetIdx = idx - activeIndex;

      const targetX = offsetIdx * 0.92 * spread;
      const targetZ = isSelected ? 1.15 : -Math.abs(offsetIdx) * 0.42;
      const targetY =
        (isSelected ? 0.26 : -Math.abs(offsetIdx) * 0.06) +
        (prefersReduced ? 0 : Math.sin(t * 1.4 + idx * 0.8) * 0.07);

      p.position.x += (targetX - p.position.x) * 0.09;
      p.position.y += (targetY - p.position.y) * 0.09;
      p.position.z += (targetZ - p.position.z) * 0.1;

      const targetPlateRotY = isSelected ? 0.04 : -offsetIdx * 0.24;
      p.rotation.y += (targetPlateRotY - p.rotation.y) * 0.09;
    });

    renderer.render(scene, camera);
  };

  animate();

  return {
    highlightPlate(index: number) {
      activeIndex = Math.max(0, Math.min(plateCount - 1, index));
    },
    destroy() {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
