/**
 * CHAtizi LIQUID CHROME — Art-Directed 3D Liquid Metal Ribbon Sculpture (Three.js + GLSL)
 * - Slender, open-air TorusKnot / Möbius-inspired liquid chrome sculpture (replaces bloated sphere)
 * - Strictly positioned in the right-side safe zone on desktop (never blocks left text/CTAs)
 * - Controlled fluid vertex displacement & refined studio chrome + subtle #4D31FF Fresnel rim
 * - Dedicated mobile camera/scale/position, viewport pause & clean WebGL disposal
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
  varying vec3 vViewDir;
  varying float vDisp;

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
    float t = uTime * 0.32;
    float n = snoise(p * uMorphFreq + vec3(t, -t * 0.5, t * 0.35));
    float ripple = sin(p.y * 3.0 + uTime * 1.1 + uScroll * 1.8) * 0.035;
    float pulseWave = sin(length(p.xy) * 5.0 - uTime * 8.0) * uPulse * 0.065;
    return n * uMorphAmp + ripple + pulseWave;
  }

  void main() {
    float disp = getDisplacement(position);
    vec3 newPos = position + normal * disp;

    float eps = 0.015;
    vec3 tangent = normalize(cross(normal, abs(normal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 bitangent = normalize(cross(normal, tangent));
    vec3 pT = position + tangent * eps;
    vec3 pB = position + bitangent * eps;
    vec3 dT = (pT + normal * getDisplacement(pT)) - newPos;
    vec3 dB = (pB + normal * getDisplacement(pB)) - newPos;
    vec3 computedNormal = normalize(cross(dT, dB));

    vec4 worldPos = modelMatrix * vec4(newPos, 1.0);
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
  varying vec3 vViewDir;
  varying float vDisp;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    vec3 R = reflect(-V, N);

    // Subtle studio reflection rotation with pointer
    float angle = uMouse.x * 0.45 + uTime * 0.08;
    float ca = cos(angle);
    float sa = sin(angle);
    R.xz = mat2(ca, -sa, sa, ca) * R.xz;

    float y = R.y * 0.5 + 0.5;
    // Controlled studio softbox bands (no overexposed white blowout)
    float softboxTop = smoothstep(0.68, 0.88, y) * 0.72;
    float softboxMid = (smoothstep(0.38, 0.47, y) - smoothstep(0.49, 0.58, y)) * 0.48;
    float horizonShade = (smoothstep(0.20, 0.34, y) - smoothstep(0.34, 0.46, y)) * 0.55;

    vec3 colObsidian = vec3(0.095, 0.098, 0.125);
    vec3 colGray     = vec3(0.537, 0.549, 0.596);
    vec3 colSilver   = vec3(0.875, 0.878, 0.890);
    vec3 colWhite    = vec3(0.97, 0.97, 0.98);
    vec3 colViolet   = vec3(0.302, 0.192, 1.0);

    vec3 chrome = mix(colObsidian, colGray, smoothstep(0.05, 0.55, y));
    chrome = mix(chrome, colSilver, smoothstep(0.50, 0.85, y));
    chrome = mix(chrome, colWhite, softboxTop + softboxMid);
    chrome = mix(chrome, colObsidian * 0.75, horizonShade);

    vec3 L1 = normalize(vec3(2.4 + uMouse.x * 0.8, 3.2 - uMouse.y * 0.6, 2.8));
    float spec = pow(max(dot(R, L1), 0.0), 54.0);

    // Delicate violet Fresnel rim accent (refined, never overpowering)
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);

    vec3 finalCol = chrome + colWhite * spec * 0.58;
    finalCol = mix(finalCol, colViolet, fresnel * (0.36 + uVioletMix * 0.24));
    finalCol *= (0.96 + vDisp * 0.15);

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

  const getLayout = () => {
    const w = container.clientWidth || window.innerWidth;
    const isMobile = w < 860;
    return {
      isMobile,
      camZ: isMobile ? 6.4 : 5.6,
      posX: isMobile ? 0 : 1.55,
      posY: isMobile ? 0.15 : 0.05,
      scale: isMobile ? 0.68 : 0.86,
    };
  };

  let layout = getLayout();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, layout.isMobile ? 1.5 : 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x000000, 0);

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  container.dataset.webgl = 'active';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    34,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0, layout.camZ);

  // Sculptural slender TorusKnot ribbon (open negative space, continuous curves)
  const tubularSegs = layout.isMobile ? 128 : 200;
  const radialSegs = layout.isMobile ? 28 : 42;
  const geometry = new THREE.TorusKnotGeometry(1.02, 0.23, tubularSegs, radialSegs, 2, 3);

  const uniforms = {
    uTime: { value: 0 },
    uMorphFreq: { value: 1.15 },
    uMorphAmp: { value: 0.095 },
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
  mesh.position.set(layout.posX, layout.posY, 0);
  mesh.scale.setScalar(layout.scale);
  scene.add(mesh);

  const BRAND_PRESETS = [
    { freq: 1.15, amp: 0.095, violet: 0.45 },
    { freq: 1.32, amp: 0.085, violet: 0.30 },
    { freq: 0.95, amp: 0.105, violet: 0.22 },
    { freq: 1.42, amp: 0.080, violet: 0.36 },
    { freq: 1.55, amp: 0.110, violet: 0.62 },
    { freq: 1.05, amp: 0.085, violet: 0.20 },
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
    if (!reduced) pulseVal = 0.85;
  };

  const onScroll = () => {
    scrollTarget = Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 1.5);
  };

  const onResize = () => {
    if (!container.clientWidth || !container.clientHeight) return;
    layout = getLayout();
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.position.z = layout.camZ;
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

    uniforms.uMouse.value.x += (targetMouseX - uniforms.uMouse.value.x) * 0.06;
    uniforms.uMouse.value.y += (targetMouseY - uniforms.uMouse.value.y) * 0.06;
    uniforms.uMorphFreq.value += (targetFreq - uniforms.uMorphFreq.value) * 0.05;
    uniforms.uMorphAmp.value += (targetAmp - uniforms.uMorphAmp.value) * 0.05;
    uniforms.uVioletMix.value += (targetViolet - uniforms.uVioletMix.value) * 0.05;
    uniforms.uScroll.value += (scrollTarget - uniforms.uScroll.value) * 0.07;

    pulseVal *= 0.91;
    uniforms.uPulse.value = pulseVal;

    // Clamped safe-zone position (never drifts into left text column)
    const safeOffsetX = layout.isMobile ? 0 : uniforms.uMouse.value.x * 0.14;
    const safeOffsetY = uniforms.uMouse.value.y * 0.12 - uniforms.uScroll.value * 0.25;
    mesh.position.x += (layout.posX + safeOffsetX - mesh.position.x) * 0.08;
    mesh.position.y += (layout.posY + safeOffsetY - mesh.position.y) * 0.08;

    mesh.rotation.y += reduced ? 0 : 0.0028 + uniforms.uMouse.value.x * 0.003;
    mesh.rotation.x += (uniforms.uMouse.value.y * 0.22 - mesh.rotation.x) * 0.05;
    mesh.scale.setScalar(layout.scale * (1 - uniforms.uScroll.value * 0.08));

    renderer.render(scene, camera);
  };

  animate();

  return {
    setBrandState(index: number) {
      const preset = BRAND_PRESETS[index % BRAND_PRESETS.length] || BRAND_PRESETS[0];
      targetFreq = preset.freq;
      targetAmp = preset.amp;
      targetViolet = preset.violet;
      if (!reduced) pulseVal = 0.65;
    },
    triggerPulse() {
      if (!reduced) pulseVal = 0.85;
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
