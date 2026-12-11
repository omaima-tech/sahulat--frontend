import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, Layers, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { MODEL_DESCRIPTIONS } from '../data/services';
import { buildEngineeringModel, getFinishValues } from '../three/buildModels';
import { EngineeringSoundscape } from '../three/ambientAudio';

const CAMERA_PRESETS = {
  overview: { pos: [4.2, 2.8, 4.6], target: [0, 1.35, 0] },
  front: { pos: [0, 1.65, 5.4], target: [0, 1.45, 0] },
  top: { pos: [0.2, 6.2, 2.4], target: [0, 1.1, 0] },
  detail: { pos: [2.3, 2.0, 2.45], target: [0, 1.6, 0] },
};

const FINISH_OPTIONS = [
  { id: 'brass', label: 'Architectural Brass', swatch: '#C98F3A' },
  { id: 'titanium', label: 'Brushed Titanium', swatch: '#A6B2B0' },
  { id: 'obsidian', label: 'Obsidian Matte', swatch: '#2B3A36' },
];

const MODEL_TABS = [
  { id: 'solar-grid', short: '01. Solar Inverter' },
  { id: 'hvac-core', short: '02. HVAC Core' },
  { id: 'hydro-array', short: '03. Hydro Manifold' },
  { id: 'smart-pavilion', short: '04. Smart Envelope' },
];

export function ThreeStudio({
  activeModel,
  onSelectModel,
  isDark,
  onAskAiAboutModel,
}) {
  const mountRef = useRef(null);

  const [exploded, setExploded] = useState(0);
  const [finish, setFinish] = useState('brass');
  const [cameraPreset, setCameraPreset] = useState('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const soundscapeRef = useRef(null);

  // Mutable refs so React UI updates never re-create the WebGL context
  const stateRef = useRef({
    activeModel,
    exploded: 0,
    currentExploded: 0,
    finish,
    isDark,
    camTargetPos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    camLookAt: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
    camAnimating: false,
  });

  const sceneApiRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL guard
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const bgHex = stateRef.current.isDark ? 0x0e1714 : 0xe9eeea;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    // 3-Point Studio Lighting + Cool Hemisphere Fill
    const hemiLight = new THREE.HemisphereLight(0xd9ebe4, 0x3b443f, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(5.5, 7.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88d4bc, 0.95);
    rimLight.position.set(-4.5, 4.2, -5.0);
    scene.add(rimLight);

    // Architectural studio floor + contact grounding radial shadow
    const floorGeo = new THREE.CircleGeometry(14, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: stateRef.current.isDark ? 0x111c19 : 0xe3e9e4,
      roughness: 0.92,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    const gridHelper = new THREE.GridHelper(12, 24, 0x0e6b53, stateRef.current.isDark ? 0x1d2e29 : 0xcdd7d1);
    gridHelper.position.y = 0.005;
    scene.add(gridHelper);

    // Radial contact shadow texture beneath hero model
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(10, 20, 16, 0.45)');
      grad.addColorStop(0.55, 'rgba(10, 20, 16, 0.16)');
      grad.addColorStop(1, 'rgba(10, 20, 16, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlaneGeo = new THREE.PlaneGeometry(4.8, 3.8);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.015;
    scene.add(shadowPlane);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    let currentBuilt = null;

    const mountModel = (id, fin) => {
      if (currentBuilt) {
        scene.remove(currentBuilt.group);
        currentBuilt.dispose();
      }
      currentBuilt = buildEngineeringModel(id, fin, maxAnisotropy, isSoftwareGl);
      scene.add(currentBuilt.group);
    };

    mountModel(stateRef.current.activeModel, stateRef.current.finish);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced render-on-demand + continuous gentle loop when spinners are active
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let disposed = false;

    const afterDraw = (cb) => {
      try {
        const gl = renderer.getContext();
        const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
        gl.flush();
        const poll = () => {
          if (disposed) return;
          if (!sync) {
            frameId = window.setTimeout(cb, 80);
            return;
          }
          const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        renderDirty = false;

        let needsFollowUp = false;

        // Exponential damping for exploded assembly
        const st = stateRef.current;
        if (Math.abs(st.currentExploded - st.exploded) > 0.002) {
          st.currentExploded = THREE.MathUtils.damp(st.currentExploded, st.exploded, 7.5, dt);
          needsFollowUp = true;
        } else {
          st.currentExploded = st.exploded;
        }

        if (currentBuilt) {
          currentBuilt.parts.forEach((p) => {
            p.object.position.copy(p.basePos).addScaledVector(p.explodeVec, st.currentExploded);
          });
          if (currentBuilt.animatedSpinners.length > 0) {
            currentBuilt.animatedSpinners.forEach((sp) => {
              sp.rotation.z -= dt * 1.4;
            });
            needsFollowUp = true;
          }
        }

        // Smooth camera preset transition (stops when user interacts)
        if (st.camAnimating) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, st.camTargetPos.x, 6.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, st.camTargetPos.y, 6.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, st.camTargetPos.z, 6.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, st.camLookAt.x, 6.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, st.camLookAt.y, 6.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, st.camLookAt.z, 6.5, dt);

          if (camera.position.distanceTo(st.camTargetPos) < 0.025) {
            camera.position.copy(st.camTargetPos);
            controls.target.copy(st.camLookAt);
            st.camAnimating = false;
          } else {
            needsFollowUp = true;
          }
        }

        const controlsMoved = controls.update();
        if (controlsMoved) needsFollowUp = true;

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsFollowUp) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      stateRef.current.camAnimating = false;
    });

    sceneApiRef.current = {
      swapModel: (id, fin) => {
        mountModel(id, fin);
        requestRender();
      },
      updateFinish: (fin) => {
        if (!currentBuilt) return;
        const vals = getFinishValues(fin);
        currentBuilt.accentMaterials.forEach((mat) => {
          mat.color.setHex(vals.color);
          mat.roughness = vals.roughness;
          mat.metalness = vals.metalness;
          mat.needsUpdate = true;
        });
        requestRender();
      },
      updateTheme: (dark) => {
        const nextBg = dark ? 0x0e1714 : 0xe9eeea;
        scene.background = new THREE.Color(nextBg);
        scene.fog = new THREE.FogExp2(nextBg, 0.042);
        floorMat.color.setHex(dark ? 0x111c19 : 0xe3e9e4);
        requestRender();
      },
      requestRender,
    };

    const ro = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 300);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    ro.observe(container);

    requestRender();

    return () => {
      disposed = true;
      ro.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      if (currentBuilt) {
        currentBuilt.dispose();
      }
      floorGeo.dispose();
      floorMat.dispose();
      shadowTex.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      envTex.dispose();
      renderer.dispose();
      soundscapeRef.current?.dispose();
    };
  }, []);

  // Sync active model
  useEffect(() => {
    stateRef.current.activeModel = activeModel;
    sceneApiRef.current?.swapModel(activeModel, stateRef.current.finish);
    soundscapeRef.current?.setModel(activeModel);
  }, [activeModel]);

  // Sync finish
  useEffect(() => {
    stateRef.current.finish = finish;
    sceneApiRef.current?.updateFinish(finish);
  }, [finish]);

  // Sync exploded slider
  useEffect(() => {
    stateRef.current.exploded = exploded;
    sceneApiRef.current?.requestRender();
  }, [exploded]);

  // Sync theme
  useEffect(() => {
    stateRef.current.isDark = isDark;
    sceneApiRef.current?.updateTheme(isDark);
  }, [isDark]);

  const applyCameraPreset = (preset) => {
    setCameraPreset(preset);
    const cfg = CAMERA_PRESETS[preset];
    stateRef.current.camTargetPos.set(...cfg.pos);
    stateRef.current.camLookAt.set(...cfg.target);
    stateRef.current.camAnimating = true;
    sceneApiRef.current?.requestRender();
  };

  const resetView = () => {
    setExploded(0);
    applyCameraPreset('overview');
  };

  const toggleSoundscape = () => {
    if (!soundscapeRef.current) {
      soundscapeRef.current = new EngineeringSoundscape();
    }
    if (soundEnabled) {
      soundscapeRef.current.stop();
      setSoundEnabled(false);
    } else {
      const started = soundscapeRef.current.start(activeModel);
      if (started) {
        setSoundEnabled(true);
      }
    }
  };

  const meta = MODEL_DESCRIPTIONS[activeModel];

  return (
    <div className="relative w-full h-[560px] lg:h-[640px] rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-[#E9EEEA] dark:bg-[#0E1714]">
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D model of ${meta.name}`}
      />

      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#E9EEEA] dark:bg-[#0E1714] p-6 text-center">
          <p className="font-display text-lg font-bold text-[#14231F] dark:text-white">
            3D Graphics Context Suspended
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-md">
            Your browser temporarily paused hardware acceleration. Scroll or reload to restore the 3D assembly view.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Spec Bar */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto max-w-md rounded-xl px-4 py-3 border border-neutral-200/80 dark:border-neutral-700/70 bg-white/92 dark:bg-[#13201C]/92">
          <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
            <span className="font-mono font-medium text-[#0E6B53] dark:text-[#5FD1B0]">
              {meta.code}. 3D Assembly
            </span>
            <span aria-hidden="true">·</span>
            <span>{meta.partsCount}</span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold text-[#14231F] dark:text-[#EDF3F0] mt-0.5 leading-snug">
            {meta.name}
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 hidden sm:block">
            {meta.subtitle}
          </p>
        </div>

        {/* Quick Model Soundscape, Ask AI + Reset */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSoundscape}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute ambient soundscape' : 'Enable ambient soundscape'}
            title={soundEnabled ? 'Mute 3D ambient soundscape' : 'Play subtle 3D ambient soundscape'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              soundEnabled
                ? 'bg-[#0E6B53] text-white border-[#0E6B53] hover:bg-[#0A4D3C]'
                : 'bg-white/92 dark:bg-[#13201C]/92 text-[#14231F] dark:text-[#EDF3F0] border-neutral-200/80 dark:border-neutral-700/70 hover:bg-white dark:hover:bg-[#1A2B26]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Soundscape'}</span>
          </button>
          <button
            type="button"
            onClick={() => onAskAiAboutModel(activeModel)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0E6B53] text-white hover:bg-[#0A4D3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ask AI About System</span>
          </button>
          <button
            type="button"
            onClick={resetView}
            title="Reset camera and assembly"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white/92 dark:bg-[#13201C]/92 text-[#14231F] dark:text-[#EDF3F0] border border-neutral-200/80 dark:border-neutral-700/70 hover:bg-white dark:hover:bg-[#1A2B26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div
        className={`absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(940px,94%)] transition-transform duration-200 ${
          dockCollapsed ? 'translate-y-[calc(100%-34px)]' : 'translate-y-0'
        }`}
      >
        <div className="flex justify-center mb-1.5">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg text-xs font-medium bg-white/95 dark:bg-[#13201C]/95 text-[#14231F] dark:text-[#EDF3F0] border border-b-0 border-neutral-200 dark:border-neutral-700 cursor-pointer whitespace-nowrap"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Show 3D Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        <div className="rounded-xl p-3.5 bg-white/95 dark:bg-[#13201C]/95 border border-neutral-200 dark:border-neutral-700 shadow-lg">
          {/* Row 1: Model Switcher Tabs + Camera Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-200/80 dark:border-neutral-800">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#0B1210]">
              {MODEL_TABS.map((tab) => {
                const active = activeModel === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectModel(tab.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#1A2B26] text-[#0E6B53] dark:text-[#5FD1B0] shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-[#14231F] dark:hover:text-white'
                    }`}
                  >
                    {tab.short}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#0B1210]">
              {['overview', 'front', 'top', 'detail'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyCameraPreset(preset)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cameraPreset === preset
                      ? 'bg-[#0E6B53] text-white'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-[#14231F] dark:hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Exploded Assembly Slider + Finish Swatches + Quick Specs */}
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-4 pt-3">
            <div className="md:col-span-5 flex items-center gap-3">
              <Layers className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0] shrink-0" aria-hidden="true" />
              <label htmlFor="exploded-slider" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
                Exploded View
              </label>
              <input
                id="exploded-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={exploded}
                onChange={(e) => setExploded(parseFloat(e.target.value))}
                className="w-full accent-[#0E6B53] cursor-pointer"
              />
              <span className="font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-400 w-9 text-right">
                {Math.round(exploded * 100)}%
              </span>
            </div>

            <div className="md:col-span-4 flex items-center gap-2">
              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
                Finish
              </span>
              <div className="flex items-center gap-1.5">
                {FINISH_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFinish(opt.id)}
                    title={opt.label}
                    aria-label={opt.label}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      finish === opt.id
                        ? 'border-[#0E6B53] bg-[#DDEFE6]/60 dark:bg-[#0E6B53]/25 text-[#14231F] dark:text-white'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span className="hidden lg:inline">{opt.label.split(' ')[1]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 flex items-center justify-end gap-3 text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
              <span>{meta.specs[0].label}:</span>
              <span className="font-semibold text-[#14231F] dark:text-[#EDF3F0]">{meta.specs[0].value}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
