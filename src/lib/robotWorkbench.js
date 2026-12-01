import * as THREE from 'three';
import URDFLoader from 'urdf-loader';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// URDF coordinates are Z-up. All stage coordinates below are Y-up.
export function createRobotWorkbench(canvas, { onSelect, onStatus, onViewChange = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 70);
  camera.position.set(5.2, 4.4, 9.6);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(-0.35, 0.65, 0);
  controls.enableDamping = true;
  canvas.style.touchAction = 'pan-y';
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = 0.08;
  controls.maxPolarAngle = Math.PI / 2.35;
  controls.minAzimuthAngle = -Math.PI / 3;
  controls.maxAzimuthAngle = Math.PI / 3;
  controls.update();
  controls.saveState();
  controls.addEventListener('start', () => onViewChange('custom'));

  // Low cool room light preserves silhouettes; the desk lamp supplies the key light.
  scene.add(new THREE.HemisphereLight(0xb2c8ed, 0x33251b, 0.8));
  const windowLight = new THREE.DirectionalLight(0x9bbde8, 0.55);
  windowLight.position.set(2, 4, -3);
  scene.add(windowLight);
  const fill = new THREE.DirectionalLight(0xc5d4e7, 0.65);
  fill.position.set(-4, 3, 5);
  scene.add(fill);
  const overheadLight = new THREE.SpotLight(0xffdf87, 22, 12, Math.PI / 3, 0.85, 2);
  overheadLight.position.set(-0.3, 5, 0.6);
  overheadLight.target.position.set(-0.3, 0, 0);
  overheadLight.castShadow = true;
  overheadLight.shadow.mapSize.set(512, 512);
  overheadLight.shadow.normalBias = 0.025;
  overheadLight.shadow.bias = -0.0002;
  scene.add(overheadLight, overheadLight.target);

  const material = (color, metalness = 0.2, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const dark = material(0x151e2b);
  const metal = material(0xa5b5bc, 0.8, 0.3);
  function box(parent, size, position, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const textures = [];
  function texture(draw, width = 512, height = 256) {
    const image = document.createElement('canvas');
    image.width = width;
    image.height = height;
    draw(image.getContext('2d'), width, height);
    const result = new THREE.CanvasTexture(image);
    result.colorSpace = THREE.SRGBColorSpace;
    textures.push(result);
    return result;
  }
  const wood = material(0xffffff, 0.05, 0.68);
  wood.map = texture((ctx, width, height) => {
    ctx.fillStyle = '#704223';
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 170; i++) {
      ctx.strokeStyle = i % 3 ? '#9b663433' : '#301b173d';
      ctx.lineWidth = i % 4 === 0 ? 2 : 0.7;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 8) {
        const y = i * height / 170 + Math.sin(x * 0.018 + i * 0.8) * 1.8;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
  // A softly lit room backdrop separates dark hardware from the surrounding page.
  box(scene, [8.6, 5.15, 0.08], [-0.4, 0.85, -2.02], material(0x697e8b, 0.02, 0.95));
  box(scene, [8.6, 0.07, 5], [-0.4, -1.7, 0.45], material(0x667079, 0.02, 0.95));
  // Muted curtains and a louvred window echo the supplied workbench photo.
  const curtain = material(0x526977, 0, 1);
  for (let i = 0; i < 24; i++) {
    box(scene, [0.115, 4.54, 0.07], [-3.15 + i * 0.115, 0.97, -1.84 + Math.sin(i * 1.8) * 0.035], curtain);
  }
  const rodFinish = material(0xa39276, 0.65, 0.35);
  const curtainRod = cylinder(scene, 0.035, 3.15, [-1.83, 3.33, -1.79], rodFinish);
  curtainRod.rotation.z = Math.PI / 2;
  for (const x of [-3.405, -0.255]) {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), rodFinish);
    finial.position.set(x, 3.33, -1.79);
    finial.castShadow = true;
    scene.add(finial);
  }
  for (const x of [-3.22, -0.44]) {
    box(scene, [0.1, 0.16, 0.035], [x, 3.29, -1.96], rodFinish);
    box(scene, [0.045, 0.045, 0.2], [x, 3.3, -1.86], rodFinish);
  }
  for (let i = 0; i < 12; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 20), rodFinish);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-3.15 + i * 0.23, 3.31, -1.79);
    ring.castShadow = true;
    scene.add(ring);
  }
  const textureTasks = [];
  function loadSceneTexture(url) {
    let settle;
    textureTasks.push(new Promise(resolve => { settle = resolve; }));
    return new THREE.TextureLoader().load(url, () => { render(); settle(); }, undefined, () => settle());
  }
  // User-supplied Milky Way photo, framed to exclude the buildings and horizon.
  const nightSky = loadSceneTexture(`${import.meta.env.BASE_URL}milky-way.png`);
  nightSky.colorSpace = THREE.SRGBColorSpace;
  nightSky.repeat.set(1, 0.78);
  nightSky.offset.set(0, 0.22);
  nightSky.anisotropy = renderer.capabilities.getMaxAnisotropy();
  textures.push(nightSky);
  // Render a separate volume through the window, with depth-dependent parallax.
  // Keeping it in its own scene prevents stars from leaking around the room wall.
  const skyScene = new THREE.Scene();
  skyScene.background = new THREE.Color(0x030817);
  const skyCamera = new THREE.PerspectiveCamera(38, 2.84 / 2.49, 0.1, 100);
  const skyTarget = new THREE.WebGLRenderTarget(1024, 896);
  skyTarget.texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const galaxy = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 49.92),
    new THREE.MeshBasicMaterial({ map: nightSky, color: 0xa8b4c8, toneMapped: false })
  );
  galaxy.position.set(0, 0, -34);
  skyScene.add(galaxy);
  let starSeed = 9237;
  const skyRandom = () => {
    starSeed = (Math.imul(starSeed, 1664525) + 1013904223) >>> 0;
    return starSeed / 4294967296;
  };
  const starMap = texture((ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(16, 16, 12, 0, Math.PI * 2); ctx.fill();
  }, 32, 32);
  for (let layer = 0; layer < 3; layer++) {
    const positions = [];
    for (let i = 0; i < 90; i++) {
      positions.push((skyRandom() - 0.5) * 34, (skyRandom() - 0.5) * 28,
        -9 - layer * 8 - skyRandom() * 6);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    skyScene.add(new THREE.Points(geometry, new THREE.PointsMaterial({
      color: layer === 0 ? 0xf3f6ff : 0xc1d5ff,
      size: layer === 0 ? 0.07 : 0.055, map: starMap,
      transparent: true, alphaTest: 0.2, toneMapped: false,
    })));
  }
  const lunarSurface = texture((ctx, width, height) => {
    ctx.fillStyle = '#dedede'; ctx.fillRect(0, 0, width, height);
    // Broad lunar maria remain visible at the small size of the window.
    for (let i = 0; i < 28; i++) {
      const x = skyRandom() * width, y = height * (0.2 + skyRandom() * 0.6);
      const radius = 22 + skyRandom() * 55;
      ctx.fillStyle = i % 2 ? '#929292' : '#ababab';
      ctx.beginPath();
      for (let j = 0; j <= 20; j++) {
        const angle = j / 20 * Math.PI * 2;
        const edge = radius * (0.75 + skyRandom() * 0.25);
        const px = x + Math.cos(angle) * edge;
        const py = y + Math.sin(angle) * edge * 0.7;
        if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 450; i++) {
      const x = skyRandom() * width, y = skyRandom() * height;
      const radius = 2 + skyRandom() * 17;
      ctx.fillStyle = i % 3 ? '#aaaaaa' : '#d5d5d5';
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e6e6e6'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }, 1024, 512);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 64, 48),
    new THREE.MeshStandardMaterial({
      map: lunarSurface, bumpMap: lunarSurface, bumpScale: 0.055,
      emissive: 0xffffff, emissiveMap: lunarSurface, emissiveIntensity: 0.08,
      roughness: 1, metalness: 0,
    })
  );
  moon.position.set(-4.96, 4.85, -26);
  skyScene.add(moon);
  skyScene.add(new THREE.AmbientLight(0xffffff, 0.12));
  const moonSun = new THREE.DirectionalLight(0xffffff, 3.2);
  moonSun.position.set(-10, 5, 6);
  skyScene.add(moonSun);
  const windowFrame = material(0x747d82, 0.35, 0.65);
  const windowSeal = material(0x182129, 0.05, 0.9);
  box(scene, [3, 2.65, 0.045], [1.55, 1.91, -1.95], windowFrame);
  box(scene, [2.84, 2.49, 0.035], [1.55, 1.91, -1.91], new THREE.MeshBasicMaterial({ map: skyTarget.texture, toneMapped: false }));
  // Glass catches a restrained reflection of the warm room, with darker pane edges.
  const glassMap = texture((ctx, width, height) => {
    const edgeShade = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.2,
      width * 0.5, height * 0.5, width * 0.65);
    edgeShade.addColorStop(0, 'rgba(6,13,22,0)');
    edgeShade.addColorStop(1, 'rgba(6,13,22,0.65)');
    ctx.fillStyle = edgeShade;
    ctx.fillRect(0, 0, width, height);
    const lampReflection = ctx.createRadialGradient(width * 0.8, height * 0.64, 0,
      width * 0.8, height * 0.64, width * 0.22);
    lampReflection.addColorStop(0, 'rgba(255,211,137,0.13)');
    lampReflection.addColorStop(1, 'rgba(255,211,137,0)');
    ctx.fillStyle = lampReflection;
    ctx.fillRect(0, 0, width, height);
    const sheen = ctx.createLinearGradient(0, 0, width, height * 0.4);
    sheen.addColorStop(0, 'rgba(193,213,230,0)');
    sheen.addColorStop(0.44, 'rgba(193,213,230,0)');
    sheen.addColorStop(0.5, 'rgba(193,213,230,0.06)');
    sheen.addColorStop(0.56, 'rgba(193,213,230,0)');
    sheen.addColorStop(1, 'rgba(193,213,230,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);
  }, 512, 512);
  const windowGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.82, 2.47),
    new THREE.MeshBasicMaterial({ map: glassMap, transparent: true, depthWrite: false, toneMapped: false })
  );
  windowGlass.position.set(1.55, 1.91, -1.884);
  scene.add(windowGlass);
  for (const x of [0.15, 2.95]) box(scene, [0.045, 2.49, 0.07], [x, 1.91, -1.86], windowSeal);
  for (const y of [0.69, 3.13]) box(scene, [2.84, 0.045, 0.07], [1.55, y, -1.86], windowSeal);
  // Deep reveals and a projecting sill make the opening read as part of the room.
  for (const x of [0.08, 3.02]) box(scene, [0.12, 2.65, 0.28], [x, 1.91, -1.78], windowFrame);
  box(scene, [3.12, 0.12, 0.4], [1.55, 0.61, -1.7], windowFrame);
  box(scene, [3, 0.1, 0.28], [1.55, 3.2, -1.78], windowFrame);
  for (let i = 0; i < 6; i++) {
    box(scene, [2.84, 0.025, 0.07], [1.55, 0.86 + i * 0.42, -1.84], windowFrame);
  }
  box(scene, [0.055, 2.49, 0.1], [1.55, 1.91, -1.82], windowFrame);
  box(scene, [0.035, 0.16, 0.06], [1.61, 1.75, -1.74], dark);
  // Layout follows the supplied photo: wooden desk, side cabinet, two front clamps.
  box(scene, [6.1, 0.18, 3.25], [0.1, -0.11, 0], wood);
  for (const x of [-2.55, 2.75]) {
    box(scene, [0.14, 1.4, 2.7], [x, -0.9, -0.05], dark);
  }
  box(scene, [5.2, 0.1, 0.1], [0.1, -1.25, -1.25], dark);
  box(scene, [1.35, 1.2, 1.65], [-3.5, -0.92, 0.75], material(0x36596b, 0.05, 0.85));
  box(scene, [1.42, 0.1, 1.72], [-3.5, -0.27, 0.75], material(0x527a8d, 0.08, 0.65));
  // Thin drawer seams make the side cabinet read at the hero's small scale.
  for (const y of [-0.6, -1.02]) box(scene, [1.24, 0.015, 0.012], [-3.5, y, 1.58], dark);
  function cylinder(parent, radius, height, position, mat) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 16), mat);
    mesh.position.set(...position);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function standBrace(start, end) {
    const from = new THREE.Vector3(...start);
    const to = new THREE.Vector3(...end);
    const direction = to.clone().sub(from);
    const brace = cylinder(scene, 0.035, direction.length(), from.clone().add(to).multiplyScalar(0.5).toArray(), dark);
    brace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  }
  function displayMap(kind) {
    if (kind === 'monitor') {
      const map = texture((ctx, width, height) => {
        ctx.fillStyle = '#101722';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#202c3c';
        ctx.fillRect(0, 0, width, 44);
        ctx.font = '18px monospace';
        ctx.fillStyle = '#dae5f2';
        ctx.fillText('train_policy.py', 28, 29);
        ctx.fillStyle = '#8da3bb';
        ctx.fillText('robot-learning / experiments', 570, 29);
        ctx.fillStyle = '#182130';
        ctx.fillRect(0, 44, 64, height - 44);
        const lines = [
          'import torch',
          'from torch import nn',
          '',
          '# Learn actions from robot demonstrations',
          'policy = nn.Sequential(',
          '    nn.Linear(14, 128), nn.ReLU(),',
          '    nn.Linear(128, 6)',
          ').to("cuda")',
          'optimizer = torch.optim.Adam(policy.parameters(), lr=3e-4)',
          '',
          'for state, action in demonstrations:',
          '    prediction = policy(state.to("cuda"))',
          '    loss = nn.functional.mse_loss(prediction, action.to("cuda"))',
          '    optimizer.zero_grad()',
          '    loss.backward()',
          '    optimizer.step()',
        ];
        ctx.font = '20px monospace';
        const tokenPattern = /("[^"]*"|#[^\n]*|\b(?:import|from|for|in)\b|\b(?:torch|nn|policy|optimizer|loss)\b|\b\d+(?:e-\d+)?\b)/g;
        lines.forEach((line, index) => {
          const y = 77 + index * 25;
          ctx.fillStyle = '#74879e';
          ctx.fillText(String(index + 1).padStart(2, ' '), 18, y);
          let x = 82;
          for (const token of line.split(tokenPattern)) {
            ctx.fillStyle = token.startsWith('#') ? '#89a1b8'
              : token.startsWith('"') ? '#a9d995'
              : /^(import|from|for|in)$/.test(token) ? '#d4acff'
              : /^(torch|nn|policy|optimizer|loss)$/.test(token) ? '#80d5ef'
              : /^\d/.test(token) ? '#efc68d' : '#dbe5ef';
            ctx.fillText(token, x, y);
            x += ctx.measureText(token).width;
          }
        });
        ctx.fillStyle = '#1c2938';
        ctx.fillRect(0, 488, width, 84);
        ctx.font = '18px monospace';
        ctx.fillStyle = '#8bd6ad';
        ctx.fillText('TRAINING   epoch 042 / 100   loss 0.0038', 28, 520);
        ctx.fillStyle = '#a6bbcf';
        ctx.fillText('SO-101  /  imitation learning  /  CUDA', 28, 550);
      }, 1024, 572);
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return map;
    }
    return texture((ctx, width, height) => {
      ctx.fillStyle = '#111923'; ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#344353'; ctx.fillRect(0, 0, width, 16);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#ed7c70', '#e9c66b', '#7eb9a0'][i]; ctx.fillRect(8 + i * 10, 5, 5, 5); }
      ctx.fillStyle = '#1d2835'; ctx.fillRect(0, 18, 88, height);
      for (let row = 0; row < 19; row++) {
        ctx.fillStyle = '#71849e'; ctx.fillRect(12 + row % 3 * 6, 29 + row * 10, 36 + row % 4 * 8, 2);
      }
      for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
        ctx.fillStyle = (row + col) % 2 ? '#5d3926' : '#e1ba79';
        ctx.fillRect(104 + col * 15, 30 + row * 15, 15, 15);
      }
      ctx.fillStyle = '#264752'; ctx.fillRect(246, 30, 240, 120);
      ctx.strokeStyle = '#80bcb5'; ctx.lineWidth = 2;
      for (let line = 0; line < 3; line++) {
        ctx.beginPath();
        for (let x = 104; x < 486; x += 3) {
          const y = 190 + line * 17 + Math.sin(x * 0.05 + line) * 9;
          if (x === 104) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });
  }
  const monitor = new THREE.Group();
  monitor.position.set(1.5, 0, -1.15);
  monitor.rotation.y = -0.16;
  scene.add(monitor);
  box(monitor, [0.8, 0.055, 0.48], [0, 0.03, 0], dark);
  box(monitor, [0.1, 0.6, 0.1], [0, 0.34, -0.08], dark);
  box(monitor, [2.45, 1.42, 0.09], [0, 1.27, -0.05], dark);
  box(monitor, [2.31, 1.29, 0.012], [0, 1.28, 0.003], new THREE.MeshBasicMaterial({ map: displayMap('monitor'), toneMapped: false }));
  const laptop = new THREE.Group();
  laptop.position.set(-0.15, 0.05, -0.25);
  scene.add(laptop);
  box(laptop, [1.48, 0.065, 0.98], [0, 0, 0], material(0x646a73, 0.7));
  box(laptop, [1.26, 0.012, 0.45], [0, 0.04, -0.12], dark);
  box(laptop, [0.43, 0.012, 0.23], [0, 0.04, 0.29], material(0x7e8490, 0.6));
  for (let row = 0; row < 4; row++) for (let col = 0; col < 12; col++) {
    box(laptop, [0.075, 0.015, 0.065], [-0.55 + col * 0.1, 0.05, -0.28 + row * 0.1], material(0x3c424c));
  }
  const lid = new THREE.Group();
  lid.position.set(0, 0.03, -0.44);
  lid.rotation.x = -0.14;
  laptop.add(lid);
  box(lid, [1.48, 0.94, 0.055], [0, 0.47, 0], dark);
  box(lid, [1.36, 0.81, 0.012], [0, 0.48, 0.032], new THREE.MeshBasicMaterial({ map: displayMap('laptop') }));
  // Overhead camera stand, placed behind Reachy and left of the laptop.
  cylinder(scene, 0.035, 3.45, [-2.75, 1.35, -0.8], dark);
  box(scene, [1.25, 0.055, 0.07], [-2.2, 3.05, -0.8], dark);
  box(scene, [0.28, 0.18, 0.22], [-1.63, 2.95, -0.8], dark);
  cylinder(scene, 0.075, 0.12, [-1.63, 2.8, -0.8], metal);
  const cameraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.08, 0.12, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false })
  );
  cameraRing.rotation.x = Math.PI / 2;
  cameraRing.position.set(-1.63, 2.735, -0.8);
  scene.add(cameraRing);
  const cameraLight = new THREE.SpotLight(0xffffff, 12, 7, Math.PI / 4, 0.75, 2);
  cameraLight.position.set(-1.63, 2.72, -0.8);
  cameraLight.target.position.set(-1.3, 0.05, 0.55);
  cameraLight.castShadow = true;
  cameraLight.shadow.mapSize.set(512, 512);
  cameraLight.shadow.normalBias = 0.025;
  cameraLight.shadow.bias = -0.0002;
  scene.add(cameraLight, cameraLight.target);
  for (const [dx, dz] of [[-0.4, 0.2], [0.4, 0.2], [0, -0.4]]) {
    standBrace([-2.75, -0.1, -0.8], [-2.75 + dx, -0.2, -0.8 + dz]);
  }
  for (const x of [-1.85, 1.95]) {
    box(scene, [0.34, 0.08, 0.42], [x, 0.035, 1.33], dark);
    box(scene, [0.12, 0.62, 0.1], [x, -0.25, 1.68], dark);
    box(scene, [0.36, 0.08, 0.28], [x, -0.55, 1.57], dark);
    cylinder(scene, 0.023, 0.26, [x, -0.37, 1.52], metal);
  }

  // A shaded task lamp casts a warm pool over the desk and robot arms.
  const lampMetal = material(0x33302b, 0.55, 0.4);
  cylinder(scene, 0.28, 0.07, [2.73, 0.035, -0.55], lampMetal);
  cylinder(scene, 0.035, 1.8, [2.73, 0.95, -0.55], lampMetal);
  standBrace([2.73, 1.82, -0.55], [2.25, 2.18, -0.3]);
  const lampHead = new THREE.Group();
  lampHead.position.set(2.25, 2.18, -0.3);
  const lampAim = new THREE.Vector3(0.1, 0.1, 0.7);
  const lampDirection = lampAim.clone().sub(lampHead.position).normalize();
  lampHead.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), lampDirection);
  scene.add(lampHead);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.32, 0.32, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x50483b, metalness: 0.45, roughness: 0.45, side: THREE.DoubleSide })
  );
  shade.castShadow = true;
  lampHead.add(shade);
  const bulb = new THREE.Mesh(
    new THREE.CircleGeometry(0.27, 32),
    new THREE.MeshBasicMaterial({ color: 0xffdf9d, side: THREE.DoubleSide, toneMapped: false })
  );
  bulb.rotation.x = Math.PI / 2;
  bulb.position.y = -0.165;
  lampHead.add(bulb);
  const deskLight = new THREE.SpotLight(0xffd49a, 26, 11, Math.PI / 3.1, 0.65, 2);
  deskLight.position.copy(lampHead.position).addScaledVector(lampDirection, 0.2);
  deskLight.target.position.copy(lampAim);
  deskLight.castShadow = true;
  deskLight.shadow.mapSize.set(1024, 1024);
  deskLight.shadow.normalBias = 0.025;
  deskLight.shadow.bias = -0.0002;
  scene.add(deskLight, deskLight.target);
  const lampBounce = new THREE.PointLight(0xffd8a3, 2.5, 5, 2);
  lampBounce.position.set(1.1, 0.8, 0.7);
  scene.add(lampBounce);

  const groups = {};
  const indicators = {};
  const colors = { so101: 0x69e4ff, reachy: 0xd8acff, electronics: 0xa9f17a };
  function register(id, group, x, z, radius) {
    group.userData.item = id;
    scene.add(group);
    groups[id] = group;
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius, radius + 0.018, 64), new THREE.MeshBasicMaterial({ color: colors[id], transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, id === 'reachy' ? -0.205 : 0.025, z);
    scene.add(ring);
    indicators[id] = ring;
  }
  const electronics = new THREE.Group();
  register('electronics', electronics, -1.85, -0.4, 0.85);
  const coreBoard = new THREE.Group();
  electronics.add(coreBoard);
  coreBoard.scale.setScalar(0.5);
  const pcb = material(0x096350, 0.25, 0.45);
  box(coreBoard, [1.05, 0.055, 0.68], [0, 0, 0], pcb);
  box(coreBoard, [0.28, 0.08, 0.28], [-0.05, 0.07, 0], dark);
  for (let i = 0; i < 9; i++) {
    for (const z of [-0.19, 0.19]) box(coreBoard, [0.018, 0.028, 0.09], [-0.18 + i * 0.034, 0.044, z], metal);
  }
  for (let i = 0; i < 8; i++) {
    box(coreBoard, [0.018, 0.11, 0.018], [-0.39 + i * 0.1, 0.08, -0.28], metal);
    box(coreBoard, [0.015, 0.004, 0.18], [-0.38 + i * 0.1, 0.03, 0.18], material(0x64aa72, 0.5));
  }
  box(coreBoard, [0.15, 0.11, 0.2], [-0.47, 0.08, 0], metal);
  const ledMaterial = new THREE.MeshStandardMaterial({ color: 0xb6ff75, emissive: 0x91ff40, emissiveIntensity: 2 });
  box(coreBoard, [0.035, 0.025, 0.035], [0.39, 0.05, 0.21], ledMaterial);
  for (const z of [-0.1, 0.05]) box(coreBoard, [0.1, 0.1, 0.07], [0.34, 0.07, z], dark);
  box(coreBoard, [0.35, 0.07, 0.5], [0.85, 0, 0], material(0xdce3dc));
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) {
    box(coreBoard, [0.016, 0.004, 0.016], [0.73 + i * 0.06, 0.039, -0.18 + j * 0.06], dark);
  }

  // Keep each assembly together so its lowest surface can sit exactly on the desk.
  const benchTools = new THREE.Group();
  electronics.add(benchTools);
  const blueBoard = material(0x205da0, 0.2, 0.55);
  const solderMat = material(0x246c76, 0.05, 0.9);
  box(benchTools, [0.95, 0.018, 0.7], [-0.55, 0.012, 1.06], solderMat);
  box(benchTools, [0.48, 0.035, 0.3], [-0.47, 0.047, 1.05], blueBoard);
  box(benchTools, [0.15, 0.055, 0.16], [-0.44, 0.09, 1.05], dark);
  box(benchTools, [0.1, 0.08, 0.12], [-0.72, 0.09, 1.05], metal);
  for (let i = 0; i < 8; i++) {
    for (const z of [0.94, 1.16]) {
      box(benchTools, [0.025, 0.07, 0.025], [-0.65 + i * 0.05, 0.09, z], metal);
    }
  }
  const sensorModule = new THREE.Group();
  electronics.add(sensorModule);
  // Sensor module with two silver ultrasonic transducers.
  box(sensorModule, [0.38, 0.035, 0.2], [-0.62, 0.05, 0.56], blueBoard);
  for (const x of [-0.73, -0.51]) {
    cylinder(sensorModule, 0.07, 0.09, [x, 0.11, 0.56], metal);
    cylinder(sensorModule, 0.05, 0.006, [x, 0.158, 0.56], dark);
  }
  const componentTray = new THREE.Group();
  electronics.add(componentTray);
  // Small component tray: capacitors and resistors.
  box(componentTray, [0.46, 0.045, 0.32], [0.78, 0.035, 0.48], material(0xadb6bf));
  for (let i = 0; i < 3; i++) {
    cylinder(componentTray, 0.036, 0.12, [0.64 + i * 0.12, 0.115, 0.41], dark);
    cylinder(componentTray, 0.03, 0.006, [0.64 + i * 0.12, 0.178, 0.41], metal);
    box(componentTray, [0.07, 0.035, 0.025], [0.64 + i * 0.12, 0.075, 0.56], material(0xc9ae7d));
  }
  // A yellow handheld meter, with an inset display and rotary selector.
  const meter = new THREE.Group();
  meter.position.set(-1.17, 0.06, 1.1);
  meter.rotation.y = -0.2;
  electronics.add(meter);
  box(meter, [0.35, 0.11, 0.58], [0, 0, 0], material(0xd9a52c, 0.05));
  box(meter, [0.27, 0.015, 0.45], [0, 0.065, 0], dark);
  box(meter, [0.22, 0.012, 0.12], [0, 0.08, -0.12], material(0x91b6a0));
  cylinder(meter, 0.08, 0.03, [0, 0.09, 0.07], dark);
  box(meter, [0.025, 0.015, 0.1], [0, 0.11, 0.07], material(0xd9a52c));

  // Soldering iron rests at an angle in its metal holder.
  const ironStand = new THREE.Group();
  ironStand.position.set(2.6, 0.04, 0.35);
  ironStand.rotation.y = -0.35;
  electronics.add(ironStand);
  box(ironStand, [0.48, 0.07, 0.78], [0, 0, 0], dark);
  box(ironStand, [0.32, 0.025, 0.24], [0, 0.055, 0.22], material(0xc4ac54, 0, 1));
  box(ironStand, [0.08, 0.25, 0.08], [0, 0.15, -0.1], metal);
  const iron = new THREE.Group();
  iron.position.set(0, 0.31, -0.05);
  iron.rotation.x = Math.PI / 3;
  ironStand.add(iron);
  cylinder(iron, 0.075, 0.43, [0, 0.27, 0], material(0x2879a1, 0.1, 0.6));
  for (let i = 0; i < 5; i++) cylinder(iron, 0.078, 0.018, [0, 0.13 + i * 0.04, 0], dark);
  cylinder(iron, 0.035, 0.3, [0, -0.09, 0], metal);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 16), metal);
  tip.rotation.z = Math.PI;
  tip.position.y = -0.32;
  iron.add(tip);
  for (let i = 0; i < 4; i++) {
    const holder = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 24), metal);
    holder.rotation.x = Math.PI / 2;
    holder.position.y = -0.06 - i * 0.045;
    iron.add(holder);
  }
  const solderSpool = new THREE.Group();
  electronics.add(solderSpool);
  // Solder spool sits next to the holder; no loose cables across the desk.
  cylinder(solderSpool, 0.14, 0.16, [2.56, 0.11, -0.28], metal);
  for (const y of [0.035, 0.195]) {
    cylinder(solderSpool, 0.18, 0.025, [2.56, y, -0.28], blueBoard);
  }

  function placeOnDesk(group, x, z, scale = 1) {
    group.scale.multiplyScalar(scale);
    group.updateWorldMatrix(true, true);
    const bounds = new THREE.Box3().setFromObject(group);
    const center = bounds.getCenter(new THREE.Vector3());
    // The wooden desktop spans Y=-0.20 to -0.02.
    group.position.add(new THREE.Vector3(x - center.x, -0.02 - bounds.min.y, z - center.z));
  }
  placeOnDesk(coreBoard, -1.45, 0.15);
  placeOnDesk(benchTools, -1.55, -0.65, 0.8);
  placeOnDesk(sensorModule, -2.25, -0.35, 0.8);
  placeOnDesk(componentTray, -1.45, -1.25, 0.8);
  placeOnDesk(meter, -2.35, 0.25);
  placeOnDesk(ironStand, 2.6, 0.35, 0.8);
  placeOnDesk(solderSpool, -2.8, -1.25, 0.8);

  // A potted jade plant rests on the floor beside the table's right side.
  const jadePlant = new THREE.Group();
  jadePlant.position.set(3.55, -1.665, 1.23);
  scene.add(jadePlant);
  const potFinish = material(0xb97550, 0.02, 0.85);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.17, 0.32, 32), potFinish);
  pot.position.y = 0.16;
  pot.castShadow = true;
  pot.receiveShadow = true;
  jadePlant.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.025, 8, 32), potFinish);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.32;
  jadePlant.add(rim);
  cylinder(jadePlant, 0.205, 0.012, [0, 0.321, 0], material(0x30241a, 0, 1));
  const stemFinish = material(0x736846, 0, 0.8);
  const leafFinishes = [material(0x37834f, 0.02, 0.4), material(0x4a995d, 0.02, 0.4)];
  const leafGeometry = new THREE.SphereGeometry(1, 16, 12);
  for (let branch = 0; branch < 3; branch++) {
    const stem = new THREE.Group();
    stem.position.set((branch - 1) * 0.07, 0.32, 0);
    stem.rotation.z = (branch - 1) * -0.32;
    stem.rotation.y = branch * 1.3;
    jadePlant.add(stem);
    const height = branch === 1 ? 0.58 : 0.43;
    cylinder(stem, 0.022, height, [0, height / 2, 0], stemFinish);
    for (let level = 0; level < 4; level++) {
      const angle = level * Math.PI / 2;
      const size = 1 - level * 0.1;
      for (const side of [-1, 1]) {
        const leaf = new THREE.Mesh(leafGeometry, leafFinishes[(branch + level) % 2]);
        leaf.scale.set(0.115 * size, 0.037 * size, 0.07 * size);
        leaf.position.set(Math.cos(angle) * side * 0.09 * size,
          height * (0.3 + level * 0.21), Math.sin(angle) * side * 0.09 * size);
        leaf.rotation.y = -angle;
        leaf.rotation.z = side * 0.25;
        leaf.castShadow = true;
        leaf.receiveShadow = true;
        stem.add(leaf);
      }
    }
  }

  const mug = new THREE.Group();
  mug.position.set(0.75, -0.02, 1.15);
  mug.rotation.y = 0.3;
  scene.add(mug);
  const ceramic = material(0xf3f0e8, 0.02, 0.3);
  const mugProfile = [
    [0, 0], [0.15, 0], [0.175, 0.025], [0.185, 0.36],
    [0.18, 0.39], [0.155, 0.39], [0.15, 0.07], [0, 0.07],
  ].map(([radius, y]) => new THREE.Vector2(radius, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(mugProfile, 48), ceramic);
  cup.castShadow = true;
  cup.receiveShadow = true;
  mug.add(cup);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 12, 32), ceramic);
  handle.position.set(0.22, 0.21, 0);
  handle.scale.set(0.85, 1.15, 1);
  handle.castShadow = true;
  mug.add(handle);
  cylinder(mug, 0.152, 0.006, [0, 0.345, 0], material(0x362015, 0.05, 0.25));
  const pythonLogo = loadSceneTexture(`${import.meta.env.BASE_URL}python-logo.svg`);
  pythonLogo.colorSpace = THREE.SRGBColorSpace;
  pythonLogo.anisotropy = renderer.capabilities.getMaxAnisotropy();
  textures.push(pythonLogo);
  const logo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.187, 0.182, 0.25, 32, 1, true, -0.65, 1.3),
    new THREE.MeshStandardMaterial({
      map: pythonLogo, transparent: true, roughness: 0.35,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    })
  );
  logo.position.y = 0.215;
  mug.add(logo);
  const steamMap = texture((ctx, width, height) => {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(0.45, 1);
    const mist = ctx.createRadialGradient(0, 0, 0, 0, 0, width / 2);
    mist.addColorStop(0, 'rgba(255,255,255,0.65)');
    mist.addColorStop(0.35, 'rgba(255,255,255,0.22)');
    mist.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(-width, -height, width * 2, height * 2);
    ctx.restore();
  }, 64, 64);
  const steam = Array.from({ length: 12 }, (_, index) => {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({
      map: steamMap, color: 0xe4ebf2, transparent: true,
      depthWrite: false, toneMapped: false,
    }));
    puff.userData.phase = index / 12;
    mug.add(puff);
    return puff;
  });
  function updateSteam(elapsed) {
    steam.forEach((puff, index) => {
      const life = (elapsed * 0.22 + puff.userData.phase) % 1;
      puff.position.set(
        Math.sin(life * 6 + index * 0.8) * (0.015 + life * 0.07),
        0.37 + life * 0.65,
        Math.cos(life * 5 + index) * 0.035
      );
      puff.scale.set(0.09 + life * 0.16, 0.16 + life * 0.25, 1);
      puff.material.opacity = Math.sin(life * Math.PI) * 0.26;
      puff.material.rotation = Math.sin(life * 5 + index) * 0.2;
    });
  }
  updateSteam(0);

  let disposed = false;
  let arm;
  let reachy;
  let reachyHead;
  let headRestPosition;
  let headRestRotation;
  let headTiltAxis;
  const headTiltRotation = new THREE.Quaternion();
  const headLookRotation = new THREE.Quaternion();
  const headParentInverse = new THREE.Quaternion();
  const headLookAxis = new THREE.Vector3();
  const headScreenPosition = new THREE.Vector3();
  let headLiftOffset;
  let reachyAttention = 0;
  let antennaPhase = 0;
  const armRestPose = { '1': 0.1, '2': -1.1, '3': 1.57, '4': 0.4, '5': 0, '6': 0.08 };
  let armAttention = 0;
  let selected = null;
  let paused = false;
  let manualArmPose = false;
  let inView = true;
  let frame;
  let time = 0;
  let previous = 0;
  let pointerX = 0;
  let pointerY = 0;
  let gazeX = 0;
  let gazeY = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const abort = new AbortController();
  const pendingRobots = new Set();
  const meshCache = new Map();
  const stlLoader = new STLLoader();
  const loadRobot = (name) => new Promise((resolve, reject) => {
    const manager = new THREE.LoadingManager();
    let robot;
    let failed = false;
    manager.onError = () => { failed = true; };
    manager.onLoad = () => {
      if (failed || !robot) reject(new Error(`Could not load ${name}`));
      else resolve(robot);
    };
    const loader = new URDFLoader(manager);
    loader.fetchOptions = { signal: abort.signal };
    loader.loadMeshCb = (path, loadingManager, sourceMaterial, done) => {
      loadingManager.itemStart(path);
      if (!meshCache.has(path)) {
        meshCache.set(path, fetch(path, { signal: abort.signal }).then(async response => {
          if (!response.ok) throw new Error(`Mesh request failed: ${response.status}`);
          let data = await response.arrayBuffer();
          // Vite can send Content-Encoding: gzip; other static hosts serve the archive as-is.
          // Inspect the payload so both automatic HTTP decoding and raw archives work.
          const header = new Uint8Array(data, 0, Math.min(data.byteLength, 2));
          if (header[0] === 0x1f && header[1] === 0x8b) {
            const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
            data = await new Response(stream).arrayBuffer();
          }
          return stlLoader.parse(data);
        }));
      }
      meshCache.get(path).then(geometry => {
        done(new THREE.Mesh(geometry, sourceMaterial));
      }).catch(error => {
        loadingManager.itemError(path);
        done(null, error);
      }).finally(() => loadingManager.itemEnd(path));
    };
    loader.load(`${import.meta.env.BASE_URL}models/${name}/robot.urdf`, value => {
      robot = value;
      pendingRobots.add(value);
    }, undefined, reject);
  });

  function disposeObject(object) {
    object.traverse(node => {
      node.geometry?.dispose();
      if (node.material) {
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach(mat => mat.dispose());
      }
    });
  }
  function prepareRobot(robot, height, id) {
    robot.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
    robot.updateMatrixWorld(true);
    let bounds = new THREE.Box3().setFromObject(robot);
    robot.scale.setScalar(height / bounds.getSize(new THREE.Vector3()).y);
    robot.updateMatrixWorld(true);
    bounds = new THREE.Box3().setFromObject(robot);
    // Anchor each arm by its base, so the desk clamps stay under the hardware
    // when its silhouette or joint pose changes.
    if (id === 'so101') {
      const baseBounds = new THREE.Box3();
      robot.links.base.children.filter(node => node.isURDFVisual).forEach(node => {
        baseBounds.union(new THREE.Box3().setFromObject(node));
      });
      if (!baseBounds.isEmpty()) bounds = baseBounds;
    }
    const center = bounds.getCenter(new THREE.Vector3());
    robot.position.set(-center.x, -bounds.min.y + (id === 'so101' ? 0.08 : 0.04), -center.z);
    robot.traverse(node => {
      if (!node.isMesh) return;
      node.castShadow = true;
      node.receiveShadow = true;
      const original = node.material;
      // Match the user's black printed SO-101 shells; preserve Reachy's white enclosure.
      const shade = original.color;
      const color = id === 'so101' ? 0x24282e : shade;
      node.material = material(color, id === 'so101' ? 0.3 : 0.08, 0.48);
      // Preserve antenna length and joints, but thicken the cross-section so
      // the black finish remains readable against the room backdrop.
      const meshPath = node.parent?.urdfNode?.querySelector('mesh')?.getAttribute('filename') || '';
      if (id === 'reachy' && ['big_lens_d40', 'small_lens_d30', 'm12_fisheye_lens_1_8mm'].some(name => meshPath.endsWith(`/${name}.stl.gz`))) {
        node.material.color.set(0x030507);
        node.material.metalness = 0.15;
        node.material.roughness = 0.22;
      }
      if (id === 'reachy' && meshPath.endsWith('/antenna.stl.gz')) {
        node.geometry = node.geometry.clone();
        node.geometry.scale(2.8, 1, 2.8);
        node.material.color.set(0x101214);
        node.material.emissive.set(0x000000);
        node.material.emissiveIntensity = 0;
        node.material.roughness = 0.45;
      }
      original.dispose();
    });
  }

  Promise.allSettled([
    loadRobot('so101').then(robot => {
      if (disposed) { disposeObject(robot); return; }
      arm = robot;
      arm.setJointValues({ '1': 0.1, '2': -0.65, '3': 0.95, '4': 0.35, '5': 0, '6': 0.35 });
      prepareRobot(robot, 1.6, 'so101');
      arm.setJointValues(armRestPose);
      const group = new THREE.Group();
      const left = new THREE.Group();
      left.add(robot);
      left.position.set(-1.85, 0, 1.28);
      left.rotation.y = 1.8;
      group.add(left);
      // Share the downloaded geometry, while keeping independent joint transforms.
      const secondArm = robot.clone();
      // Fold the forearm back beside the upper arm, clear of the desktop.
      // Its base stays on the clamp; only the left arm is animated.
      secondArm.setJointValues(armRestPose);
      const right = new THREE.Group();
      right.add(secondArm);
      right.position.set(1.95, 0, 1.28);
      // Aim the folded gripper toward the monitor without changing its desk clearance.
      right.updateMatrixWorld(true);
      const gripperDirection = secondArm.links.gripperframe.getWorldPosition(new THREE.Vector3()).sub(right.position);
      const monitorDirection = monitor.position.clone().sub(right.position);
      right.rotation.y = Math.atan2(monitorDirection.x, monitorDirection.z) - Math.atan2(gripperDirection.x, gripperDirection.z);
      group.add(right);
      register('so101', group, -1.85, 1.1, 0.48);
    }),
    loadRobot('reachy-mini').then(robot => {
      if (disposed) { disposeObject(robot); return; }
      reachy = robot;
      prepareRobot(robot, 1.9, 'reachy');
      const group = new THREE.Group();
      group.add(robot);
      group.position.set(-3.5, -0.22, 0.9);
      register('reachy', group, -3.5, 0.9, 0.57);
      reachyHead = robot.links.xl_330;
      if (reachyHead) {
        headRestPosition = reachyHead.position.clone();
        headRestRotation = reachyHead.quaternion.clone();
        reachyHead.updateWorldMatrix(true, false);
        headTiltAxis = new THREE.Vector3(0, 0, 1).applyQuaternion(
          reachyHead.parent.getWorldQuaternion(new THREE.Quaternion()).invert()
        ).normalize();
        const worldPosition = reachyHead.getWorldPosition(new THREE.Vector3());
        // A small visual lift of the complete head keeps its lenses and antennas together.
        headLiftOffset = reachyHead.parent.worldToLocal(worldPosition.clone().add(new THREE.Vector3(0, 0.12, 0)))
          .sub(reachyHead.parent.worldToLocal(worldPosition));
      }
    }),
  ]).then(async results => {
    await Promise.all(textureTasks);
    if (disposed) return;
    onStatus(results.every(result => result.status === 'fulfilled') ? 'ready' : results.every(result => result.status === 'rejected') ? 'unavailable' : 'partial');
    select(selected);
    render();
  });

  function select(id) {
    selected = id;
    if (paused) {
      armAttention = selected === 'so101' ? 1 : 0;
      updateArmPose();
      reachyAttention = selected === 'reachy' ? 1 : 0;
      updateReachyHead();
    }
    Object.entries(indicators).forEach(([key, ring]) => { ring.material.opacity = key === id ? 0.9 : 0.16; });
    render();
  }
  function updateArmPose() {
    if (!arm || manualArmPose) return;
    const activePose = {
      '1': 0.1 + Math.sin(time * 0.4) * 0.15,
      '2': -0.65 + Math.sin(time * 0.55) * 0.12,
      '3': 0.95, '4': 0.35, '5': 0,
      '6': 0.35 + Math.sin(time * 0.7) * 0.16,
    };
    for (const joint of Object.keys(armRestPose)) {
      arm.setJointValue(joint, THREE.MathUtils.lerp(armRestPose[joint], activePose[joint], armAttention));
    }
  }
  function updateReachyHead() {
    if (reachyHead && headLiftOffset) {
      reachyHead.position.copy(headRestPosition).addScaledVector(headLiftOffset, reachyAttention);
      headTiltRotation.setFromAxisAngle(headTiltAxis, 0.18 * reachyAttention);
      reachyHead.quaternion.copy(headRestRotation).premultiply(headTiltRotation);
      reachyHead.parent.updateWorldMatrix(true, false);
      reachyHead.parent.getWorldQuaternion(headParentInverse).invert();
      headLookAxis.set(0, 1, 0).applyQuaternion(headParentInverse);
      headLookRotation.setFromAxisAngle(headLookAxis, gazeX * 0.28);
      reachyHead.quaternion.premultiply(headLookRotation);
      headLookAxis.set(1, 0, 0).applyQuaternion(camera.quaternion).applyQuaternion(headParentInverse);
      headLookRotation.setFromAxisAngle(headLookAxis, -gazeY * 0.2);
      reachyHead.quaternion.premultiply(headLookRotation);
    }
  }
  const jointLabels = ['Base rotation', 'Shoulder', 'Elbow', 'Wrist pitch', 'Wrist rotation', 'Gripper'];
  function getArmJoints() {
    if (!arm) return [];
    return jointLabels.map((label, index) => {
      const id = String(index + 1);
      const joint = arm.joints[id];
      // Keep the slider inside the limits supplied by the loaded URDF.
      return { id, label, min: Math.ceil(THREE.MathUtils.radToDeg(joint.limit.lower)), max: Math.floor(THREE.MathUtils.radToDeg(joint.limit.upper)), value: THREE.MathUtils.radToDeg(joint.angle) };
    });
  }
  function setArmJoint(id, degrees) {
    const joint = arm?.joints[id];
    if (!joint || !Object.hasOwn(armRestPose, id) || !Number.isFinite(degrees)) return;
    paused = true;
    manualArmPose = true;
    arm.setJointValue(id, THREE.MathUtils.clamp(THREE.MathUtils.degToRad(degrees), joint.limit.lower, joint.limit.upper));
    render();
  }
  function setView(view) {
    const positions = { bench: [5.2, 4.4, 9.6], front: [-0.35, 3.5, 11.5], top: [-0.35, 11.5, 1] };
    if (!Object.hasOwn(positions, view)) return;
    // Flush residual drag damping so a preset stays deterministic, even during a drag.
    controls.enableDamping = false;
    controls.update();
    controls.target.set(-0.35, 0.65, 0);
    camera.position.set(...positions[view]);
    controls.update();
    controls.enableDamping = true;
    onViewChange(view);
    render();
  }
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width / height < 1.1 ? 43 : 36;
    camera.updateProjectionMatrix();
    render();
  }
  function render() {
    if (disposed) return;
    // Nearby stars and the moon move more than the distant galactic band.
    skyCamera.position.set((camera.position.x - 5.2) * 0.08,
      (camera.position.y - 4.4) * 0.06, 0);
    skyCamera.updateMatrixWorld();
    renderer.setRenderTarget(skyTarget);
    renderer.render(skyScene, skyCamera);
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }
  function loop(stamp) {
    if (disposed) return;
    frame = requestAnimationFrame(loop);
    const delta = previous ? Math.min((stamp - previous) / 1000, 0.05) : 0;
    previous = stamp;
    if (!inView || document.hidden) return;
    const cameraChanged = controls.update();
    if (!paused) {
      time += delta;
      const armTarget = selected === 'so101' ? 1 : 0;
      armAttention += (armTarget - armAttention) * (1 - Math.exp(-5 * delta));
      if (Math.abs(armTarget - armAttention) < 0.001) armAttention = armTarget;
      updateArmPose();
      if (reachy) {
        const attentionTarget = selected === 'reachy' ? 1 : 0;
        reachyAttention += (attentionTarget - reachyAttention) * (1 - Math.exp(-6 * delta));
        const follow = 1 - Math.exp(-5 * delta);
        gazeX += (pointerX - gazeX) * follow;
        gazeY += (pointerY - gazeY) * follow;
        // Integrate speed to avoid snapping the antennas when selection changes.
        antennaPhase += delta * (0.7 + 3.5 * reachyAttention);
        reachy.setJointValue('yaw_body', gazeX * 0.12 + Math.sin(time * 0.45) * 0.04);
        updateReachyHead();
        reachy.setJointValue('left_antenna', Math.sin(antennaPhase) * 0.12);
        reachy.setJointValue('right_antenna', -Math.sin(antennaPhase) * 0.12);
      }
      ledMaterial.emissiveIntensity = 1.3 + Math.sin(time * 2) * 0.5;
      updateSteam(time);
    }
    if (cameraChanged || !paused) render();
  }
  let pointerStart;
  function down(event) { pointerStart = [event.clientX, event.clientY]; }
  function move(event) {
    if (event.pointerType === 'touch' || !reachyHead) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    reachyHead.getWorldPosition(headScreenPosition).project(camera);
    const headX = rect.left + (headScreenPosition.x + 1) * rect.width / 2;
    const headY = rect.top + (1 - headScreenPosition.y) * rect.height / 2;
    pointerX = THREE.MathUtils.clamp((event.clientX - headX) / (window.innerWidth * 0.4), -1, 1);
    pointerY = THREE.MathUtils.clamp((headY - event.clientY) / (window.innerHeight * 0.4), -1, 1);
  }
  function resetGaze() { pointerX = 0; pointerY = 0; }
  function leaveWindow(event) { if (!event.relatedTarget) resetGaze(); }
  function up(event) {
    if (!pointerStart || Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 6) return;
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(Object.values(groups), true);
    if (hits.length) {
      let object = hits[0].object;
      while (object && !object.userData.item) object = object.parent;
      if (object) onSelect(object.userData.item);
    }
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; });
  observer.observe(canvas);
  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerout', leaveWindow);
  window.addEventListener('blur', resetGaze);
  canvas.addEventListener('pointerup', up);
  const contextLost = (event) => { event.preventDefault(); onStatus('unavailable'); };
  canvas.addEventListener('webglcontextlost', contextLost);
  resize();
  select(selected);
  frame = requestAnimationFrame(loop);
  return {
    select,
    pause(value) { paused = value; if (!value) manualArmPose = false; },
    inspectArm() { paused = true; manualArmPose = true; return getArmJoints(); },
    getArmJoints,
    setArmJoint,
    setView,
    reset() { setView('bench'); },
    dispose() {
      disposed = true;
      abort.abort();
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      observer.disconnect();
      controls.dispose();
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', leaveWindow);
      window.removeEventListener('blur', resetGaze);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('webglcontextlost', contextLost);
      disposeObject(scene);
      disposeObject(skyScene);
      skyTarget.dispose();
      pendingRobots.forEach(disposeObject);
      textures.forEach(value => value.dispose());
      renderer.dispose();
    },
  };
}
