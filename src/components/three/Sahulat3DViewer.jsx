import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { createContactShadowTexture, createMaterialBundle } from "./materials";
import {
  buildClinicalKitModel,
  buildDispatchHubModel,
  buildSmartHomeModel
} from "./models";
const MODEL_META = {
  "smart-home": {
    label: "Smart Home Twin",
    caption: "Architectural residential cutaway with rooftop solar & HVAC condenser loop",
    presets: {
      hero: [4.2, 2.75, 4.4],
      top: [0.2, 5.8, 1.4],
      detail: [2.65, 1.45, 2.25]
    }
  },
  "clinical-kit": {
    label: "Clinical Care Kit",
    caption: "Telemetry vitals unit, sterile sample tray & acoustic diagnostic assembly",
    presets: {
      hero: [3.6, 2.35, 3.8],
      top: [0, 5.1, 1.1],
      detail: [1.85, 1.65, 2.1]
    }
  },
  "dispatch-hub": {
    label: "Dispatch Vault Core",
    caption: "Radial marketplace dispatch topology & ECDH P-256 verification core",
    presets: {
      hero: [4, 2.8, 4.2],
      top: [0, 5.6, 0.9],
      detail: [2.2, 1.85, 2.1]
    }
  }
};
const _targetVec = new THREE.Vector3();
function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}
function Sahulat3DViewer({
  defaultModel,
  title,
  subtitle,
  heightClass = "h-[460px]"
}) {
  const containerRef = useRef(null);
  const [activeModel, setActiveModel] = useState(defaultModel);
  const [explodeRatio, setExplodeRatio] = useState(0);
  const [cameraPreset, setCameraPreset] = useState("hero");
  const [autoSpin, setAutoSpin] = useState(false);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const desiredExplodeRef = useRef(0);
  const currentExplodeRef = useRef(0);
  const desiredCameraRef = useRef(null);
  const autoSpinRef = useRef(false);
  const activeModelRef = useRef(defaultModel);
  const requestRenderRef = useRef(() => {
  });
  const switchModelRef = useRef(() => {
  });
  useEffect(() => {
    setActiveModel(defaultModel);
    activeModelRef.current = defaultModel;
    switchModelRef.current(defaultModel);
  }, [defaultModel]);
  useEffect(() => {
    desiredExplodeRef.current = explodeRatio;
    requestRenderRef.current();
  }, [explodeRatio]);
  useEffect(() => {
    autoSpinRef.current = autoSpin;
    requestRenderRef.current();
  }, [autoSpin]);
  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance"
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 460;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    const onContextLost = (e) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
      requestRender();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);
    const scene = new THREE.Scene();
    const bgHex = 15659766;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.042);
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    const initialCoords = MODEL_META[activeModelRef.current].presets.hero;
    camera.position.set(initialCoords[0], initialCoords[1], initialCoords[2]);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.85, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 9;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();
    const hemiLight = new THREE.HemisphereLight(14412542, 13358561, 0.72);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(16775149, 1.55);
    keyLight.position.set(5, 8, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -5e-4;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(10090212, 0.7);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 4.8),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.42
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 4e-3;
    scene.add(shadowPlane);
    const floorGeo = new THREE.CircleGeometry(18, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 14870768,
      roughness: 0.9,
      metalness: 0.02
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const materials = createMaterialBundle(isSoftwareGl, maxAniso);
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let currentBuild = null;
    const applyExplodeState = (group, ratio) => {
      group.traverse((child) => {
        const base = child.userData.basePos;
        const offset = child.userData.explodeOffset;
        if (base && offset) {
          _targetVec.copy(base).addScaledVector(offset, ratio);
          child.position.copy(_targetVec);
        }
      });
    };
    const mountModel = (id) => {
      if (currentBuild) {
        scene.remove(currentBuild.group);
        currentBuild.disposeGeometries();
      }
      if (id === "smart-home") currentBuild = buildSmartHomeModel(materials);
      else if (id === "clinical-kit") currentBuild = buildClinicalKitModel(materials);
      else currentBuild = buildDispatchHubModel(materials);
      scene.add(currentBuild.group);
      currentExplodeRef.current = desiredExplodeRef.current;
      applyExplodeState(currentBuild.group, currentExplodeRef.current);
      requestRender();
    };
    switchModelRef.current = mountModel;
    mountModel(activeModelRef.current);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    function afterDraw(cb) {
      const gl = renderer.getContext();
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }
    function stepAndCheckNeedsMoreFrames(dt) {
      let needsMore = false;
      if (Math.abs(currentExplodeRef.current - desiredExplodeRef.current) > 1e-3) {
        currentExplodeRef.current = THREE.MathUtils.damp(
          currentExplodeRef.current,
          desiredExplodeRef.current,
          7,
          dt
        );
        if (currentBuild) {
          applyExplodeState(currentBuild.group, currentExplodeRef.current);
        }
        needsMore = true;
      }
      if (desiredCameraRef.current) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          desiredCameraRef.current.x,
          6.5,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          desiredCameraRef.current.y,
          6.5,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          desiredCameraRef.current.z,
          6.5,
          dt
        );
        if (camera.position.distanceTo(desiredCameraRef.current) < 0.015) {
          camera.position.copy(desiredCameraRef.current);
          desiredCameraRef.current = null;
        } else {
          needsMore = true;
        }
      }
      if (autoSpinRef.current && !isSoftwareGl && currentBuild) {
        currentBuild.group.rotation.y += dt * 0.42;
        for (const part of currentBuild.animatedParts) {
          part.rotation.x += dt * 1.4;
          part.rotation.y += dt * 0.8;
        }
        needsMore = true;
      }
      const dampingMoving = controls.update();
      return needsMore || Boolean(dampingMoving);
    }
    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(1e-3, (now - lastTime) / 1e3));
        lastTime = now;
        const keepGoing = stepAndCheckNeedsMoreFrames(dt);
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || keepGoing)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }
    requestRenderRef.current = requestRender;
    requestRender();
    const onControlStart = () => {
      desiredCameraRef.current = null;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener("start", onControlStart);
    controls.addEventListener("change", onControlChange);
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          requestRender();
        }
      }
    });
    resizeObserver.observe(mount);
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.removeEventListener("change", onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      if (currentBuild) {
        scene.remove(currentBuild.group);
        currentBuild.disposeGeometries();
      }
      materials.dispose();
      shadowPlane.geometry.dispose();
      shadowPlane.material.dispose();
      shadowTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);
  const handleSelectModel = (id) => {
    setActiveModel(id);
    activeModelRef.current = id;
    switchModelRef.current(id);
    const coords = MODEL_META[id].presets[cameraPreset];
    desiredCameraRef.current = new THREE.Vector3(coords[0], coords[1], coords[2]);
    requestRenderRef.current();
  };
  const handlePreset = (preset) => {
    setCameraPreset(preset);
    const coords = MODEL_META[activeModel].presets[preset];
    desiredCameraRef.current = new THREE.Vector3(coords[0], coords[1], coords[2]);
    requestRenderRef.current();
  };
  const handleReset = () => {
    setExplodeRatio(0);
    setAutoSpin(false);
    handlePreset("hero");
  };
  return <div
    className={`relative w-full overflow-hidden rounded-xl border border-slate-200 bg-[#EEF2F6] ${heightClass}`}
  >
      {
    /* Dedicated WebGL Mount Ref (never nested with React HUD overlays) */
  }
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {webglUnavailable && <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 p-6 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            {MODEL_META[activeModel].label}
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-600">
            {MODEL_META[activeModel].caption}
          </p>
        </div>}

      {
    /* Minimal Top-Left Title Overlay (no backdrop-filter over WebGL) */
  }
      <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-sm rounded-lg border border-slate-300/90 bg-white/95 px-3.5 py-2.5">
        <p className="text-[11px] font-medium text-teal-800">
          {title || "Interactive 3D Inspection"}
        </p>
        <p className="font-display text-sm font-semibold text-slate-900">
          {MODEL_META[activeModel].label}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-600">
          {subtitle || MODEL_META[activeModel].caption}
        </p>
      </div>

      {
    /* Collapsible Bottom Control Dock (zero side-panel clutter, solid surface) */
  }
      <div className="pointer-events-auto absolute bottom-3 left-1/2 z-10 w-[min(94%,780px)] -translate-x-1/2">
        <div className="flex justify-center">
          <button
    type="button"
    onClick={() => setHudCollapsed((c) => !c)}
    className="inline-flex items-center gap-1 rounded-t-lg border border-b-0 border-slate-300 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 hover:text-slate-900"
  >
            {hudCollapsed ? <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show 3D Controls</span>
              </> : <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Hide Controls</span>
              </>}
          </button>
        </div>

        {!hudCollapsed && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 shadow-sm">
            {
    /* Model Switcher */
  }
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {["smart-home", "clinical-kit", "dispatch-hub"].map((id) => <button
    key={id}
    type="button"
    onClick={() => handleSelectModel(id)}
    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${activeModel === id ? "bg-teal-800 text-white" : "text-slate-600 hover:text-slate-900"}`}
  >
                  {MODEL_META[id].label}
                </button>)}
            </div>

            {
    /* Exploded View Slider */
  }
            <label className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
              <span className="whitespace-nowrap">Explode Layers</span>
              <input
    type="range"
    min={0}
    max={1}
    step={0.01}
    value={explodeRatio}
    onChange={(e) => setExplodeRatio(Number(e.target.value))}
    className="w-24 accent-teal-800"
  />
              <span className="w-8 text-right font-mono tabular-nums text-slate-500">
                {Math.round(explodeRatio * 100)}%
              </span>
            </label>

            {
    /* Camera Presets & Orbit */
  }
            <div className="flex items-center gap-1.5">
              {["hero", "top", "detail"].map((preset) => <button
    key={preset}
    type="button"
    onClick={() => handlePreset(preset)}
    className={`rounded-md border px-2 py-1 text-[11px] font-medium capitalize transition-colors whitespace-nowrap ${cameraPreset === preset ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-600 hover:text-slate-900"}`}
  >
                  {preset}
                </button>)}
              <button
    type="button"
    onClick={() => setAutoSpin((s) => !s)}
    className={`rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap ${autoSpin ? "border-teal-700 bg-teal-50 text-teal-900" : "border-slate-200 text-slate-600 hover:text-slate-900"}`}
  >
                {autoSpin ? "Orbit On" : "Orbit"}
              </button>
              <button
    type="button"
    onClick={handleReset}
    aria-label="Reset 3D view"
    className="rounded-md border border-slate-200 p-1 text-slate-600 hover:text-slate-900"
  >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>}
      </div>
    </div>;
}
export {
  Sahulat3DViewer
};
