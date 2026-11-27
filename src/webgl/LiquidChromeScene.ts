/**
 * CHAtizi LIQUID CHROME — Real-Time GLSL Liquid Metal Sculpture (Three.js)
 * Features:
 * - Procedural 3D Simplex Noise vertex morphing + harmonic sculpture folds
 * - Custom Fresnel Liquid Chrome + Surreal Blue-Violet (#4D31FF) studio reflection shader
 * - Real-time pointer-driven local deformation & reflection angle shift
 * - Click shockwave pulse & 01-06 brand harmonic state morphing
 * - Scroll-driven geometric expansion, mobile LOD, viewport pause & clean disposal
 */
import * as THREE from 'three';

export interface LiquidChromeHandle {
  setBrandState: (index: number) => void;
  triggerPulse: () => void;
  destroy: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uMorphFreq;
  uniform float uMorphAmp;
  uniform float uPulse;
  uniform float uScroll;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying float vDisp;

  // Compact 3D Simplex Noise
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  float getDisplacement(vec3 p) {
    float t = uTime * 0.42;
    float n1 = snoise(p * uMorphFreq + vec3(t, -t * 0.6, t * 0.4));
    float n2 = snoise(p * (uMorphFreq * 2.15) - vec3(t * 0.8, t * 0.5, -t * 0.7)) * 0.35;
    float ridge = sin(p.y * 3.2 + uTime * 0.9 + uScroll * 2.5) * 0.14;
    // Localized pointer attraction/ripple
    vec3 mouse3 = vec3(uMouse.x * 1.6, uMouse.y * 1.6, 1.2);
    float mDist = distance(p, mouse3);
    float mPull = exp(-mDist * mDist * 0.9) * 0.28;
    // Click shockwave
    float shock = sin(length(p.xy) * 6.0 - uTime * 10.0) * uPulse * 0.18;
    return (n1 + n2 + ridge) * uMorphAmp + mPull + shock;
  }

  void main() {
    float disp = getDisplacement(position);
    vec3 newPos = position + normal * disp;

    // Approximate perturbed normal via finite difference
    float eps = 0.02;
    vec3 tangent = normalize(cross(normal, abs(normal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 bitangent = normalize(cross(normal, tangent));
    vec3 pT = position + tangent * eps;
    vec3 pB = position + bitangent * eps;
    vec3 dT = (pT + normal * getDisplacement(pT)) - newPos;
    vec3 dB = (pB + normal * getDisplacement(pB)) - newPos;
    vec3 computedNormal = normalize(cross(dT, dB));

    vec4 worldPos = modelMatrix * vec4(newPos, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * computedNormal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    vDisp = disp;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uVioletMix;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying float vDisp;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    vec3 R = reflect(-V, N);

    // Rotate reflection subtly with mouse for real-time studio light shift
    float angle = uMouse.x * 0.65 + uTime * 0.12;
    float ca = cos(angle);
    float sa = sin(angle);
    R.xz = mat2(ca, -sa, sa, ca) * R.xz;

    // Procedural High-Fashion Studio Environment (Mirror White, Liquid Silver, Obsidian Bands)
    float y = R.y * 0.5 + 0.5;
    float band1 = smoothstep(0.42, 0.52, y) - smoothstep(0.56, 0.66, y);
    float band2 = smoothstep(0.76, 0.92, y);
    float darkHorizon = smoothstep(0.18, 0.36, y) - smoothstep(0.36, 0.48, y);

    vec3 colObsidian = vec3(0.082, 0.082, 0.102);   // #15151A
    vec3 colSilver   = vec3(0.914, 0.914, 0.906);   // #E9E9E7
    vec3 colWhite    = vec3(1.0, 1.0, 1.0);         // #FFFFFF
    vec3 colViolet   = vec3(0.302, 0.192, 1.0);     // #4D31FF
    vec3 colGray     = vec3(0.537, 0.549, 0.596);   // #898C98

    // Base Chrome Reflection
    vec3 chrome = mix(colObsidian, colGray, smoothstep(0.0, 0.5, y));
    chrome = mix(chrome, colSilver, smoothstep(0.45, 0.82, y));
    chrome = mix(chrome, colWhite, band2 * 0.92 + band1 * 0.78);
    chrome = mix(chrome, colObsidian * 0.6, darkHorizon * 0.75);

    // Sharp Studio Specular Rim Lights
    vec3 L1 = normalize(vec3(2.2 + uMouse.x, 3.0 - uMouse.y, 2.5));
    vec3 L2 = normalize(vec3(-3.0, -1.2, 2.0));
    float spec1 = pow(max(dot(R, L1), 0.0), 42.0);
    float spec2 = pow(max(dot(R, L2), 0.0), 18.0);

    // Fresnel Iridescent Blue-Violet Edge
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    vec3 finalCol = chrome;
    finalCol += colWhite * spec1 * 0.95;
    finalCol += colViolet * spec2 * (0.55 + uVioletMix * 0.45);
    finalCol = mix(finalCol, colViolet, fresnel * (0.55 + uVioletMix * 0.35));

    // Subtle displacement depth contrast
    finalCol *= (0.94 + vDisp * 0.22);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export function mountLiquidChromeScene(container: HTMLElement): LiquidChromeHandle | null {
  const reduced =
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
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
  camera.position.set(0, 0, isMobile ? 6.2 : 5.2);

  // High-detail icosahedron for smooth organic liquid chrome morphing
  const detail = isMobile ? 48 : 80;
  const geometry = new THREE.IcosahedronGeometry(1.58, detail);

  const uniforms = {
    uTime: { value: 0 },
    uMorphFreq: { value: 1.05 },
    uMorphAmp: { value: 0.34 },
    uPulse: { value: 0 },
    uScroll: { value: 0 },
    uVioletMix: { value: 0.35 },
    uMouse: { value: new THREE.Vector2(0, 0) },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
  });

  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // Brand-specific sculpture morph presets (01-06)
  const BRAND_PRESETS = [
    { freq: 1.08, amp: 0.36, violet: 0.55 }, // 01 光年梯
    { freq: 1.25, amp: 0.32, violet: 0.35 }, // 02 极连云
    { freq: 0.88, amp: 0.42, violet: 0.25 }, // 03 快狸
    { freq: 1.42, amp: 0.28, violet: 0.40 }, // 04 速界
    { freq: 1.65, amp: 0.38, violet: 0.72 }, // 05 边缘节点
    { freq: 0.96, amp: 0.30, violet: 0.20 }, // 06 可信云
  ];

  let targetFreq = BRAND_PRESETS[0].freq;
  let targetAmp = BRAND_PRESETS[0].amp;
  let targetViolet = BRAND_PRESETS[0].violet;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let scrollTarget = 0;
  let pulseVal = 0;
  let isVisible = true;
  let rafId = 0;
  const clock = new THREE.Clock();

  const onPointerMove = (e: PointerEvent) => {
    targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    targetMouseY = -(e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  };

  const onClick = () => {
    if (!reduced) pulseVal = 1.0;
  };

  const onScroll = () => {
    scrollTarget = Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 2);
  };

  const onResize = () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  container.addEventListener('click', onClick, { passive: true });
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

    const dt = clock.getDelta();
    if (!reduced) {
      uniforms.uTime.value += dt;
    }

    uniforms.uMouse.value.x += (targetMouseX - uniforms.uMouse.value.x) * 0.08;
    uniforms.uMouse.value.y += (targetMouseY - uniforms.uMouse.value.y) * 0.08;
    uniforms.uMorphFreq.value += (targetFreq - uniforms.uMorphFreq.value) * 0.06;
    uniforms.uMorphAmp.value += (targetAmp - uniforms.uMorphAmp.value) * 0.06;
    uniforms.uVioletMix.value += (targetViolet - uniforms.uVioletMix.value) * 0.06;
    uniforms.uScroll.value += (scrollTarget - uniforms.uScroll.value) * 0.08;

    pulseVal *= 0.92;
    uniforms.uPulse.value = pulseVal;

    // Spatial rotation & scroll scale response
    mesh.rotation.y += reduced ? 0 : 0.0035 + uniforms.uMouse.value.x * 0.006;
    mesh.rotation.x += (uniforms.uMouse.value.y * 0.35 - mesh.rotation.x) * 0.05;
    const s = 1 + uniforms.uScroll.value * 0.16;
    mesh.scale.setScalar(s);

    renderer.render(scene, camera);
  };

  animate();

  return {
    setBrandState(index: number) {
      const preset = BRAND_PRESETS[index] || BRAND_PRESETS[0];
      targetFreq = preset.freq;
      targetAmp = preset.amp;
      targetViolet = preset.violet;
      if (!reduced) pulseVal = 0.75;
    },
    triggerPulse() {
      if (!reduced) pulseVal = 1.0;
    },
    destroy() {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
