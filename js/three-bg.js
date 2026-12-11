// three-bg.js — fondo 3D reactivo al tema y a la búsqueda
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// 1) Constantes primero
const PALETTES = {
  material:   { a: 0xe6a817, b: 0xe94560, c: 0x1a1a2e },
  onirico:    { a: 0x7f5af0, b: 0xb197fc, c: 0x0f0c29 },
  thalassia:  { a: 0x1e90ff, b: 0x48cae4, c: 0x0a1628 },
  umbraflora: { a: 0x2d6a4f, b: 0x74c69d, c: 0x0d1b0d },
  starfield:  { a: 0x4fc3f7, b: 0xb388ff, c: 0x000308 },
};

function currentTheme() {
  return document.documentElement.getAttribute('data-theme') || 'material';
}

// 2) Función init() — se define pero NO se ejecuta aquí
function init() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) {
    console.warn('[three-bg] no hay #bg-canvas, abortando');
    return;
  }

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  // --- partículas ---
  const isStarfield = currentTheme() === 'starfield';
  const COUNT = isStarfield ? 1400 : 900;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(COUNT * 3);
  const basePositions = new Float32Array(COUNT * 3);

  // Colores por estrella (solo en starfield)
  let colorsAttribute = null;
  if (isStarfield) {
    const colors = new Float32Array(COUNT * 3);
    const starColors = [
      [0.31, 0.76, 0.97],  // celeste
      [1.00, 1.00, 1.00],  // blanco
      [0.70, 0.53, 1.00],  // violeta
      [1.00, 0.85, 0.50],  // dorado tenue
      [0.60, 0.80, 1.00],  // azul pálido
    ];
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const c = starColors[Math.floor(Math.random() * starColors.length)];
      colors[ix]     = c[0];
      colors[ix + 1] = c[1];
      colors[ix + 2] = c[2];
    }
    colorsAttribute = new THREE.BufferAttribute(colors, 3);
    geometry.setAttribute('color', colorsAttribute);
  }

  if (isStarfield) {
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 6 + 0.5;
      positions[ix]     = Math.cos(angle) * radius;
      positions[ix + 1] = Math.sin(angle) * radius;
      positions[ix + 2] = Math.random() * -19 + 5;
      basePositions[ix]     = positions[ix];
      basePositions[ix + 1] = positions[ix + 1];
      basePositions[ix + 2] = positions[ix + 2];
    }
  } else {
    for (let i = 0; i < COUNT * 3; i++) {
      const v = (Math.random() - 0.5) * 14;
      positions[i] = v;
      basePositions[i] = v;
    }
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const palette = PALETTES[currentTheme()] || PALETTES.material;

  // Textura circular para que las partículas no se vean cuadradas
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const spriteCtx = spriteCanvas.getContext('2d');
  const gradient = spriteCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.4, 'rgba(255,255,255,0.8)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  spriteCtx.fillStyle = gradient;
  spriteCtx.fillRect(0, 0, 64, 64);
  const spriteTexture = new THREE.CanvasTexture(spriteCanvas);

  const material = new THREE.PointsMaterial({
    color: isStarfield ? 0xffffff : palette.a,
    vertexColors: isStarfield,
    size: isStarfield ? 0.035 : 0.03,
    map: spriteTexture,
    transparent: true,
    opacity: isStarfield ? 0.55 : 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    alphaTest: 0.01,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // --- cúmulos galácticos (solo starfield) ---
  let clusterPoints = null;
  let clusterGeo = null;
  let clusterPositions = null;
  let clusterBasePositions = null;
  const CLUSTER_COUNT = 1800;

  if (isStarfield) {
    clusterGeo = new THREE.BufferGeometry();
    clusterPositions = new Float32Array(CLUSTER_COUNT * 3);
    clusterBasePositions = new Float32Array(CLUSTER_COUNT * 3);

    for (let i = 0; i < CLUSTER_COUNT; i++) {
      const ix = i * 3;
      const clusterIndex = i % 5;
      const clusterAngle = (clusterIndex / 5) * Math.PI * 2;
      const clusterRadius = 3.5;                      // antes 3 + random * 2 → fijo, más predecible
      const clusterZ = Math.random() * -19 + 5;
      const spread = 0.4;                             // antes 0.8 → más agrupados
      clusterPositions[ix]     = Math.cos(clusterAngle) * clusterRadius + (Math.random() - 0.5) * spread;
      clusterPositions[ix + 1] = Math.sin(clusterAngle) * clusterRadius + (Math.random() - 0.5) * spread;
      clusterPositions[ix + 2] = clusterZ;
      clusterBasePositions[ix]     = clusterPositions[ix];
      clusterBasePositions[ix + 1] = clusterPositions[ix + 1];
      clusterBasePositions[ix + 2] = clusterPositions[ix + 2];
    }

    clusterGeo.setAttribute('position', new THREE.BufferAttribute(clusterPositions, 3));

    const clusterMat = new THREE.PointsMaterial({
      color: 0xb388ff,
      size: 0.12,
      map: spriteTexture,
      transparent: true,
      opacity: 0.10,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      alphaTest: 0.100,
    });

    clusterPoints = new THREE.Points(clusterGeo, clusterMat);
    scene.add(clusterPoints);
  }

  // --- anillos ---
  const ringGeo = new THREE.TorusGeometry(3.2, 0.012, 16, 220);
  const ringMat = new THREE.MeshBasicMaterial({
    color: palette.b,
    transparent: true,
    opacity: 0.35,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.6;
  scene.add(ring);

  const ring2 = ring.clone();
  ring2.scale.setScalar(1.35);
  ring2.rotation.x = Math.PI / 2;
  ring2.material = ringMat.clone();
  ring2.material.opacity = 0.18;
  scene.add(ring2);

  if (isStarfield) {
    ring.visible = false;
    ring2.visible = false;
  }

  // --- estado de interacción ---
  let typingBoost = 0;
  let searchPulse = 0;

  window.addEventListener('purus:typing', () => {
    typingBoost = Math.min(1, typingBoost + 0.35);
  });

  window.addEventListener('purus:search', () => {
    searchPulse = 1;
  });

  // --- colores objetivo ---
  let targetA = new THREE.Color(palette.a);
  let targetB = new THREE.Color(palette.b);
  let targetBg = new THREE.Color(palette.c);

  function syncTheme() {
    const p = PALETTES[currentTheme()] || PALETTES.material;
    targetA.setHex(p.a);
    targetB.setHex(p.b);
    targetBg.setHex(p.c);
  }
  syncTheme();

  const observer = new MutationObserver(syncTheme);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  // --- puntero ---
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  // --- resize ---
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', resize);

  // --- animación ---
  const clock = new THREE.Clock();
  const tmpColor = new THREE.Color();
  const BASE_SIZE = 0.03;

  function animate() {
    const t = clock.getElapsedTime();

    typingBoost *= 0.94;
    searchPulse *= 0.92;

    const pos = geometry.attributes.position.array;

    if (isStarfield) {
      // --- MODO STARFIELD: las estrellas viajan hacia la cámara ---
      const speed = 0.06 + typingBoost * 0.25 + searchPulse * 0.4;
      for (let i = 0; i < COUNT; i++) {
        const ix = i * 3;
        pos[ix + 2] += speed;

        const baseX = basePositions[ix];
        const baseY = basePositions[ix + 1];
        pos[ix]     = baseX + Math.sin(t * 0.5 + i) * 0.05;
        pos[ix + 1] = baseY + Math.cos(t * 0.4 + i) * 0.05;

        if (pos[ix + 2] > 5) {
          pos[ix + 2] = -14;
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.random() * 6 + 0.5;
          basePositions[ix]     = Math.cos(angle) * radius;
          basePositions[ix + 1] = Math.sin(angle) * radius;
          pos[ix]     = basePositions[ix];
          pos[ix + 1] = basePositions[ix + 1];
        }
      }
      geometry.attributes.position.needsUpdate = true;

      // --- Cúmulos galácticos: viajan un poco más lento ---
      if (clusterPoints) {
        const clusterSpeed = speed * 0.6;
        const cpos = clusterGeo.attributes.position.array;
        for (let i = 0; i < CLUSTER_COUNT; i++) {
          const ix = i * 3;
          cpos[ix + 2] += clusterSpeed;
          if (cpos[ix + 2] > 5) {
            cpos[ix + 2] = -14;
            const clusterIndex = i % 5;
            const clusterAngle = (clusterIndex / 5) * Math.PI * 2 + Math.random() * 0.3;
            const clusterRadius = 3 + Math.random() * 2;
            const spread = 0.8;
            clusterBasePositions[ix]     = Math.cos(clusterAngle) * clusterRadius + (Math.random() - 0.5) * spread;
            clusterBasePositions[ix + 1] = Math.sin(clusterAngle) * clusterRadius + (Math.random() - 0.5) * spread;
            cpos[ix]     = clusterBasePositions[ix];
            cpos[ix + 1] = clusterBasePositions[ix + 1];
          }
        }
        clusterGeo.attributes.position.needsUpdate = true;
      }

      material.size = 0.035 * (1 + searchPulse * 1.2);

      points.rotation.y = pointer.x * 0.1;
      points.rotation.x = pointer.y * 0.05;

    } else {
      // --- MODO NORMAL (los otros 4 temas) ---
      const wobble = 0.25 + typingBoost * 0.6;
      for (let i = 0; i < COUNT; i++) {
        const ix = i * 3;
        const bx = basePositions[ix];
        const by = basePositions[ix + 1];
        const bz = basePositions[ix + 2];
        pos[ix]     = bx + Math.sin(t * 0.3 + by * 0.5) * wobble;
        pos[ix + 1] = by + Math.cos(t * 0.25 + bx * 0.4) * wobble;
        pos[ix + 2] = bz + Math.sin(t * 0.2 + bx * 0.3) * 0.15;
      }
      geometry.attributes.position.needsUpdate = true;

      material.size = BASE_SIZE * (1 + searchPulse * 1.4);
      material.opacity = 0.7 - searchPulse * 0.35;

      points.rotation.y = t * 0.04 + pointer.x * 0.15 + typingBoost * 0.8;
      points.rotation.x = pointer.y * 0.08 + typingBoost * 0.3;

      const ringScale = 1 + searchPulse * 0.45;
      ring.scale.setScalar(ringScale);
      ring2.scale.setScalar(1.35 * (1 + searchPulse * 0.25));

      ring.material.opacity = 0.35 + searchPulse * 0.4;
      ring2.material.opacity = 0.18 + searchPulse * 0.25;

      ring.rotation.z = t * 0.15;
      ring2.rotation.z = -t * 0.1;
    }

    // lerp de colores (siempre)
    material.color.lerp(tmpColor.copy(targetA), 0.03);
    ring.material.color.lerp(tmpColor.copy(targetB), 0.03);
    ring2.material.color.lerp(tmpColor.copy(targetB), 0.03);

    renderer.setClearColor(targetBg, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();
}

// 3) Arranca al final del archivo
const canvas = document.getElementById('bg-canvas');
if (!canvas) {
  console.warn('[three-bg] no hay #bg-canvas, abortando');
} else {
  init();
}
