/**
 * CHAtizi INDEX LAB — 3D Mechanical Archive Apparatus (Three.js)
 * Renders 6 precision metallic/ceramic archive plates on index rails.
 * Supports cursor parallax, scroll-driven expansion, viewport pause,
 * mobile complexity reduction, and clean WebGL disposal.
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

  // Test WebGL availability gracefully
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
    36,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0.3, isMobile ? 10.5 : 8.6);

  // Studio Industrial Lighting
  const ambient = new THREE.AmbientLight(0xf4f2ec, 1.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(5, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe43623, 0.85);
  rimLight.position.set(-6, -2, 4);
  scene.add(rimLight);

  // Root Mechanical Group
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // Precision Index Rails (2 horizontal titanium bars)
  const railGeo = new THREE.BoxGeometry(7.2, 0.045, 0.045);
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x20201e,
    metalness: 0.6,
    roughness: 0.35,
  });
  const topRail = new THREE.Mesh(railGeo, railMat);
  topRail.position.set(0, 1.75, -0.4);
  const botRail = new THREE.Mesh(railGeo, railMat);
  botRail.position.set(0, -1.75, -0.4);
  rootGroup.add(topRail, botRail);

  // 6 Brand Archive Plates (matching 01-06)
  const plateCount = 6;
  const plates: THREE.Group[] = [];
  const plateGeos: THREE.BufferGeometry[] = [];
  const plateMats: THREE.Material[] = [];

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xf4f2ec,
    metalness: 0.12,
    roughness: 0.55,
  });
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xe4ddd1,
    metalness: 0.15,
    roughness: 0.6,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xe43623,
    metalness: 0.2,
    roughness: 0.4,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xb4b8b7,
    metalness: 0.72,
    roughness: 0.28,
  });
  const wireMat = new THREE.LineBasicMaterial({
    color: 0x20201e,
    transparent: true,
    opacity: 0.42,
  });

  plateMats.push(ceramicMat, paperMat, redMat, titaniumMat, wireMat);

  for (let i = 0; i < plateCount; i++) {
    const g = new THREE.Group();
    const w = 1.65;
    const h = 2.65;
    const d = 0.08;

    const bodyGeo = new THREE.BoxGeometry(w, h, d);
    plateGeos.push(bodyGeo);
    const bodyMat = i === 0 ? redMat : i % 2 === 1 ? ceramicMat : paperMat;
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    g.add(body);

    // Precision Wireframe Border
    const edges = new THREE.EdgesGeometry(bodyGeo);
    plateGeos.push(edges);
    const line = new THREE.LineSegments(edges, wireMat);
    g.add(line);

    // Metallic Index Tab at top of each archive card
    const tabGeo = new THREE.BoxGeometry(0.42, 0.14, 0.1);
    plateGeos.push(tabGeo);
    const tab = new THREE.Mesh(tabGeo, i === 0 ? titaniumMat : redMat);
    tab.position.set(-0.52 + i * 0.18, h / 2 + 0.07, 0.02);
    g.add(tab);

    // Initial stacked position
    const baseX = (i - 2.5) * 0.82;
    const baseZ = (5 - i) * 0.18;
    g.position.set(baseX, 0, baseZ);
    g.rotation.y = -0.32 + i * 0.04;
    g.userData = { baseX, baseZ, index: i };

    rootGroup.add(g);
    plates.push(g);
  }

  let activeIndex = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let scrollFactor = 0;
  let isVisible = true;
  let rafId = 0;
  const clock = new THREE.Clock();

  const onPointerMove = (e: PointerEvent) => {
    if (isMobile) return;
    const rect = container.getBoundingClientRect();
    targetMouseX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    targetMouseY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
  };

  const onScroll = () => {
    const maxScroll = Math.max(window.innerHeight, 1);
    scrollFactor = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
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
    { threshold: 0.05 }
  );
  observer.observe(container);

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (!isVisible) return;

    const t = clock.getElapsedTime();

    // Smooth camera/root parallax
    const targetRotY = prefersReduced ? -0.15 : targetMouseX * 0.24 - 0.12;
    const targetRotX = prefersReduced ? 0.05 : -targetMouseY * 0.14 + 0.06;
    rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.06;
    rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06;

    // Expand plates smoothly on scroll and highlight active plate
    plates.forEach((p, idx) => {
      const spread = 1 + scrollFactor * 0.35;
      const isSelected = idx === activeIndex;
      const targetX = p.userData.baseX * spread;
      const targetZ = p.userData.baseZ + (isSelected ? 0.65 : 0);
      const targetY =
        (isSelected ? 0.22 : 0) + (prefersReduced ? 0 : Math.sin(t * 1.1 + idx * 0.7) * 0.05);

      p.position.x += (targetX - p.position.x) * 0.08;
      p.position.z += (targetZ - p.position.z) * 0.1;
      p.position.y += (targetY - p.position.y) * 0.08;

      const targetPlateRotY = isSelected ? 0.02 : -0.34 + idx * 0.04;
      p.rotation.y += (targetPlateRotY - p.rotation.y) * 0.08;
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
      railGeo.dispose();
      railMat.dispose();
      plateGeos.forEach((g) => g.dispose());
      plateMats.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
