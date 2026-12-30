import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function initGlbViewer(root) {
  if (!root) return;

  const modelUrl = root.getAttribute('data-model-url') || '../models/room.glb';
  const stage = root.querySelector('[data-glb-stage]');
  const loadBtn = root.querySelector('[data-glb-load-btn]');
  const statusEl = root.querySelector('[data-glb-status]');
  const resetBtn = root.querySelector('[data-glb-reset-btn]');

  if (!stage || !loadBtn) return;

  let loaded = false;
  let camera = null;
  let controls = null;
  let defaultCamPos = new THREE.Vector3(3.4, 2.2, 3.6);
  let defaultTarget = new THREE.Vector3(-0.2, 0.8, 0.2);

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  resetBtn?.addEventListener('click', () => {
    if (camera && controls) {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    }
  });

  loadBtn.addEventListener('click', () => {
    if (loaded) return;
    loaded = true;
    loadBtn.disabled = true;
    loadBtn.textContent = '載入中…';
    setStatus('正在初始化 WebGL 並下載 room.glb（約 9.4 MB）…');

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      stage.innerHTML =
        '<div class="sim-fallback">此瀏覽器環境不支援 WebGL，無法線上預覽 3D 模型；你仍可透過上方連結下載 room.glb 並在電腦檢視。</div>';
      setStatus('此環境不支援 WebGL。');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x161616, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    stage.innerHTML = '';
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 16 / 10, 0.05, 100);
    camera.position.copy(defaultCamPos);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.5;
    controls.maxDistance = 14;
    controls.target.copy(defaultTarget);

    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2d323e, 1.35));
    const keyLight = new THREE.DirectionalLight(0xffe7c2, 1.6);
    keyLight.position.set(-4, 5, 3);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.65);
    fillLight.position.set(4, 3, -2);
    scene.add(fillLight);

    function resize() {
      const w = stage.clientWidth || 640;
      const h = stage.clientHeight || 420;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        const model = gltf.scene;
        scene.add(model);

        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 4;

        defaultTarget.copy(center);
        defaultCamPos.set(
          center.x + maxDim * 0.95,
          center.y + maxDim * 0.55,
          center.z + maxDim * 1.05
        );
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        controls.update();

        loadBtn.textContent = '✓ 已載入 3D 場景';
        if (resetBtn) resetBtn.hidden = false;
        setStatus('載入完成！左鍵拖曳旋轉、右鍵平移、滾輪縮放檢查每個細節。');
      },
      (xhr) => {
        if (xhr.lengthComputable && xhr.total > 0) {
          const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
          const mb = (xhr.loaded / (1024 * 1024)).toFixed(1);
          setStatus(`正在下載 room.glb：${pct}%（${mb} MB）…`);
        } else {
          const mb = (xhr.loaded / (1024 * 1024)).toFixed(1);
          setStatus(`正在下載 room.glb（已載入 ${mb} MB）…`);
        }
      },
      () => {
        loaded = false;
        loadBtn.disabled = false;
        loadBtn.textContent = '重新載入 3D 模型';
        setStatus('載入失敗，請確認網路連線或先以本地預覽伺服器開啟網站。');
      }
    );
  });
}
