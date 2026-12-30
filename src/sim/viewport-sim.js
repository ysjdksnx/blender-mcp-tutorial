import * as THREE from 'three';

const TASKS_STORAGE_KEY = 'bmcp-sim-tasks';

const DEFAULT_TASKS = [
  { id: 'orbit', label: '旋轉視角', hint: '中鍵拖曳（觸控板：Option/Alt + 拖曳）' },
  { id: 'pan', label: '平移視角', hint: 'Shift + 中鍵拖曳（觸控板：Shift + Option/Alt + 拖曳）' },
  { id: 'zoom', label: '縮放視角', hint: '滾輪或雙指縮放' },
  { id: 'front', label: '前視圖（1）', hint: '按數字鍵 1 或右側工具列「前 1」' },
  { id: 'right', label: '右視圖（3）', hint: '按數字鍵 3 或右側工具列「右 3」' },
  { id: 'top', label: '頂視圖（7）', hint: '按數字鍵 7 或右側工具列「頂 7」' },
  { id: 'ortho', label: '切換透視 / 正交（5）', hint: '按數字鍵 5 感受透視消失點變化' },
  { id: 'camera', label: '相機視角（0）', hint: '按數字鍵 0 模擬渲染構圖' },
];

function loadTasks() {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveTasks(map) {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function buildCozyMiniScene(scene) {
  // Subtle Blender-style dark grid
  const grid = new THREE.GridHelper(10, 10, 0x555555, 0x363636);
  scene.add(grid);

  // Colored axis helper lines (X red, Y/depth green)
  const axisGeoX = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-5, 0.005, 0),
    new THREE.Vector3(5, 0.005, 0),
  ]);
  scene.add(new THREE.Line(axisGeoX, new THREE.LineBasicMaterial({ color: 0xdf4c4c })));

  const axisGeoZ = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.005, -5),
    new THREE.Vector3(0, 0.005, 5),
  ]);
  scene.add(new THREE.Line(axisGeoZ, new THREE.LineBasicMaterial({ color: 0x5cb85c })));

  // Floor mat (low-poly room corner preview)
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x7b5e43, roughness: 0.88, flatShading: true });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 3.6), floorMat);
  floor.position.set(0, -0.05, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  // Two walls (corner)
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc4, roughness: 0.92, flatShading: true });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 0.14), wallMat);
  backWall.position.set(0, 1.1, -1.73);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 3.6), wallMat);
  leftWall.position.set(-1.73, 1.1, 0);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  // Window frame accent on left wall
  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffd599,
    emissive: 0xffb347,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const winPane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 1.1), windowGlassMat);
  winPane.position.set(-1.66, 1.25, 0.1);
  scene.add(winPane);

  // Rug
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.03, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xb56d45, roughness: 1, flatShading: true })
  );
  rug.position.set(0.2, 0.015, 0.25);
  scene.add(rug);

  // Wooden Table
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c6f44, roughness: 0.8, flatShading: true });
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 12), woodMat);
  tableTop.position.set(0.2, 0.56, 0.25);
  tableTop.castShadow = true;
  scene.add(tableTop);

  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.54, 8), woodMat);
  tableLeg.position.set(0.2, 0.27, 0.25);
  tableLeg.castShadow = true;
  scene.add(tableLeg);

  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.04, 10), woodMat);
  tableBase.position.set(0.2, 0.02, 0.25);
  scene.add(tableBase);

  // Orange coffee mug (Blender orange focal point!)
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.065, 0.14, 10),
    new THREE.MeshStandardMaterial({ color: 0xe87d0d, roughness: 0.35, flatShading: true })
  );
  mug.position.set(0.28, 0.66, 0.18);
  mug.castShadow = true;
  scene.add(mug);

  // Small cozy armchair block
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x4d6b5a, roughness: 0.85, flatShading: true });
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.72), chairMat);
  chairSeat.position.set(-0.78, 0.22, -0.35);
  chairSeat.rotation.y = 0.55;
  chairSeat.castShadow = true;
  scene.add(chairSeat);

  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.52, 0.16), chairMat);
  chairBack.position.set(-0.98, 0.54, -0.56);
  chairBack.rotation.y = 0.55;
  chairBack.castShadow = true;
  scene.add(chairBack);

  // Bookshelf
  const shelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.35, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x6e4e35, roughness: 0.85, flatShading: true })
  );
  shelf.position.set(0.95, 0.675, -1.48);
  shelf.castShadow = true;
  scene.add(shelf);

  // Potted plant
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.13, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0xc26c48, roughness: 0.85, flatShading: true })
  );
  pot.position.set(-1.18, 0.14, 1.05);
  scene.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f9153, roughness: 0.8, flatShading: true });
  const plant1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), leafMat);
  plant1.position.set(-1.18, 0.48, 1.05);
  scene.add(plant1);
  const plant2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), leafMat);
  plant2.position.set(-1.02, 0.62, 0.96);
  scene.add(plant2);

  // Wireframe camera indicator pyramid representing Blender's scene camera
  const camGroup = new THREE.Group();
  const camCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.42, 4),
    new THREE.MeshBasicMaterial({ color: 0xe87d0d, wireframe: true })
  );
  camCone.rotation.x = Math.PI / 2;
  camCone.rotation.z = Math.PI / 4;
  camGroup.add(camCone);
  camGroup.position.set(3.2, 2.0, 3.3);
  camGroup.lookAt(0, 0.6, 0);
  scene.add(camGroup);

  // Warm key + soft fill + hemi lights
  scene.add(new THREE.HemisphereLight(0xffe9cc, 0x2c303a, 0.9));

  const sun = new THREE.DirectionalLight(0xfff0d6, 1.5);
  sun.position.set(-4, 5, 3);
  sun.castShadow = true;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0x8cb3ff, 0.45);
  rim.position.set(4, 3, -3);
  scene.add(rim);

  return { camGroup };
}

export function initViewportSim(root) {
  if (!root) return;

  const canvasWrap = root.querySelector('[data-sim-canvas]');
  const hudView = root.querySelector('[data-sim-view-label]');
  const hudMode = root.querySelector('[data-sim-mode-label]');
  const cameraOverlay = root.querySelector('[data-sim-cam-frame]');
  const taskListEl = root.querySelector('[data-sim-tasks]');
  const doneCountEl = root.querySelector('[data-sim-done-count]');
  const allDoneBanner = root.querySelector('[data-sim-all-done]');
  const resetTasksBtn = root.querySelector('[data-sim-reset-tasks]');

  if (!canvasWrap) return;

  const completed = loadTasks();

  function renderTasks() {
    if (!taskListEl) return;
    taskListEl.innerHTML = DEFAULT_TASKS.map((t) => {
      const done = Boolean(completed[t.id]);
      return `
        <li class="sim-task ${done ? 'is-done' : ''}" data-task-id="${t.id}">
          <span class="sim-task-check" aria-hidden="true">${done ? '✓' : ''}</span>
          <div class="sim-task-body">
            <div class="sim-task-name">${t.label}</div>
            <div class="sim-task-hint">${t.hint}</div>
          </div>
        </li>
      `;
    }).join('');

    const count = DEFAULT_TASKS.filter((t) => Boolean(completed[t.id])).length;
    if (doneCountEl) doneCountEl.textContent = `${count} / ${DEFAULT_TASKS.length}`;
    if (allDoneBanner) allDoneBanner.hidden = count < DEFAULT_TASKS.length;

    root.dispatchEvent(
      new CustomEvent('bmcp:sim-progress', { detail: { done: count, total: DEFAULT_TASKS.length } })
    );
  }

  function markTask(taskId) {
    if (!completed[taskId]) {
      completed[taskId] = true;
      saveTasks(completed);
      renderTasks();
    }
  }

  renderTasks();

  if (resetTasksBtn) {
    resetTasksBtn.addEventListener('click', () => {
      Object.keys(completed).forEach((k) => delete completed[k]);
      saveTasks(completed);
      renderTasks();
    });
  }

  // WebGL setup with graceful fallback if headless browser lacks WebGL
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  } catch {
    canvasWrap.innerHTML =
      '<div class="sim-fallback">此瀏覽器環境無法啟用 WebGL 3D 渲染，請使用支援 WebGL 的現代瀏覽器體驗視角模擬器。</div>';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x282828, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasWrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const { camGroup } = buildCozyMiniScene(scene);

  const perspCam = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
  const orthoCam = new THREE.OrthographicCamera(-4, 4, 2.25, -2.25, -50, 100);

  // Spherical orbit state
  const state = {
    target: new THREE.Vector3(0, 0.55, 0),
    theta: Math.PI * 0.27, // azimuth
    phi: Math.PI * 0.34, // polar angle from Y+
    radius: 6.8,
    isOrtho: false,
    isCameraView: false,
    viewName: '使用者透視',
    dragging: null, // 'orbit' | 'pan' | null
    lastX: 0,
    lastY: 0,
    orbitAccum: 0,
    panAccum: 0,
  };

  let activeCam = perspCam;

  function resize() {
    const w = canvasWrap.clientWidth || 640;
    const h = canvasWrap.clientHeight || 400;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    const aspect = w / h;
    perspCam.aspect = aspect;
    perspCam.updateProjectionMatrix();
    updateOrthoFrustum(aspect);
  }

  function updateOrthoFrustum(aspect) {
    const halfH = Math.max(1.2, state.radius * 0.42);
    orthoCam.left = -halfH * aspect;
    orthoCam.right = halfH * aspect;
    orthoCam.top = halfH;
    orthoCam.bottom = -halfH;
    orthoCam.updateProjectionMatrix();
  }

  function updateCameraTransform() {
    const w = canvasWrap.clientWidth || 640;
    const h = canvasWrap.clientHeight || 400;
    const aspect = w / h;

    if (state.isCameraView) {
      activeCam = perspCam;
      perspCam.position.copy(camGroup.position);
      perspCam.lookAt(0, 0.6, 0);
      camGroup.visible = false;
    } else {
      camGroup.visible = true;
      const sinPhi = Math.sin(state.phi);
      const x = state.target.x + state.radius * sinPhi * Math.sin(state.theta);
      const y = state.target.y + state.radius * Math.cos(state.phi);
      const z = state.target.z + state.radius * sinPhi * Math.cos(state.theta);

      activeCam = state.isOrtho ? orthoCam : perspCam;
      activeCam.position.set(x, y, z);
      activeCam.lookAt(state.target);
      updateOrthoFrustum(aspect);
    }

    if (cameraOverlay) cameraOverlay.hidden = !state.isCameraView;
    if (hudView) hudView.textContent = state.isCameraView ? '相機視角（Camera）' : state.viewName;
    if (hudMode) hudMode.textContent = state.isCameraView ? '透視' : state.isOrtho ? '正交' : '透視';
  }

  function setPreset(key) {
    state.isCameraView = false;
    switch (key) {
      case 'front':
        state.theta = 0;
        state.phi = Math.PI / 2;
        state.isOrtho = true;
        state.viewName = '前視圖（Front）';
        markTask('front');
        break;
      case 'right':
        state.theta = Math.PI / 2;
        state.phi = Math.PI / 2;
        state.isOrtho = true;
        state.viewName = '右視圖（Right）';
        markTask('right');
        break;
      case 'top':
        state.theta = 0;
        state.phi = 0.02;
        state.isOrtho = true;
        state.viewName = '頂視圖（Top）';
        markTask('top');
        break;
      case 'ortho':
        state.isOrtho = !state.isOrtho;
        state.viewName = state.isOrtho ? '使用者正交' : '使用者透視';
        markTask('ortho');
        break;
      case 'camera':
        state.isCameraView = !state.isCameraView;
        if (state.isCameraView) markTask('camera');
        break;
      case 'reset':
      default:
        state.target.set(0, 0.55, 0);
        state.theta = Math.PI * 0.27;
        state.phi = Math.PI * 0.34;
        state.radius = 6.8;
        state.isOrtho = false;
        state.isCameraView = false;
        state.viewName = '使用者透視';
        break;
    }
    updateCameraTransform();
  }

  // Pointer controls (Blender-style: MMB orbit, Shift+MMB pan; Alt/Option+LMB trackpad alternative)
  const dom = renderer.domElement;
  dom.tabIndex = 0;
  dom.setAttribute('aria-label', '3D 視角模擬器畫布：中鍵或 Option/Alt+拖曳旋轉，Shift 拖曳平移，滾輪縮放，數字鍵 1/3/7/5/0 切換視角');

  dom.addEventListener('pointerdown', (e) => {
    dom.focus();
    const isMiddle = e.button === 1;
    const isTrackpadAlt = e.button === 0 && e.altKey;
    if (!isMiddle && !isTrackpadAlt) return;

    e.preventDefault();
    state.dragging = e.shiftKey ? 'pan' : 'orbit';
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    dom.setPointerCapture(e.pointerId);
  });

  dom.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;

    if (state.isCameraView) {
      state.isCameraView = false;
    }

    if (state.dragging === 'orbit') {
      state.theta -= dx * 0.008;
      state.phi = Math.min(Math.PI - 0.03, Math.max(0.02, state.phi - dy * 0.008));
      state.viewName = state.isOrtho ? '使用者正交' : '使用者透視';
      state.orbitAccum += Math.hypot(dx, dy);
      if (state.orbitAccum > 24) markTask('orbit');
    } else if (state.dragging === 'pan') {
      const panSpeed = state.radius * 0.0018;
      const forward = new THREE.Vector3();
      activeCam.getWorldDirection(forward);
      const right = new THREE.Vector3().crossVectors(forward, activeCam.up).normalize();
      const up = new THREE.Vector3().crossVectors(right, forward).normalize();
      state.target.addScaledVector(right, -dx * panSpeed);
      state.target.addScaledVector(up, dy * panSpeed);
      state.panAccum += Math.hypot(dx, dy);
      if (state.panAccum > 18) markTask('pan');
    }

    updateCameraTransform();
  });

  function endDrag() {
    state.dragging = null;
  }
  dom.addEventListener('pointerup', endDrag);
  dom.addEventListener('pointercancel', endDrag);
  dom.addEventListener('auxclick', (e) => {
    if (e.button === 1) e.preventDefault();
  });

  dom.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (state.isCameraView) state.isCameraView = false;
      const delta = e.deltaY * (e.ctrlKey ? 0.015 : 0.004);
      state.radius = Math.min(18, Math.max(2.2, state.radius * (1 + delta)));
      markTask('zoom');
      updateCameraTransform();
    },
    { passive: false }
  );

  // Keyboard shortcuts (both regular digits & numpad)
  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    switch (e.code) {
      case 'Digit1':
      case 'Numpad1':
        e.preventDefault();
        setPreset('front');
        break;
      case 'Digit3':
      case 'Numpad3':
        e.preventDefault();
        setPreset('right');
        break;
      case 'Digit7':
      case 'Numpad7':
        e.preventDefault();
        setPreset('top');
        break;
      case 'Digit5':
      case 'Numpad5':
        e.preventDefault();
        setPreset('ortho');
        break;
      case 'Digit0':
      case 'Numpad0':
        e.preventDefault();
        setPreset('camera');
        break;
      case 'Home':
      case 'Period':
      case 'NumpadDecimal':
        e.preventDefault();
        setPreset('reset');
        break;
      default:
        break;
    }
  });

  // On-screen preset buttons for laptop / touch users
  root.querySelectorAll('[data-sim-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-sim-preset');
      if (preset) setPreset(preset);
    });
  });

  resize();
  updateCameraTransform();

  const ro = new ResizeObserver(resize);
  ro.observe(canvasWrap);

  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    renderer.render(scene, activeCam);
  }
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    ro.disconnect();
    renderer.dispose();
  };
}
