import * as THREE from "three";
function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(15, 23, 42, 0.45)");
    grad.addColorStop(0.55, "rgba(15, 23, 42, 0.18)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function createRadialGridTexture(maxAniso) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    ctx.strokeStyle = "rgba(20, 184, 166, 0.25)";
    ctx.lineWidth = 1.5;
    for (const r of [60, 115, 170, 225]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const ang = i * Math.PI / 6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 40, cy + Math.sin(ang) * 40);
      ctx.lineTo(cx + Math.cos(ang) * 235, cy + Math.sin(ang) * 235);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}
function createVitalsDisplayTexture(maxAniso) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0B1320";
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = "#134E4A";
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, 484, 292);
    ctx.fillStyle = "#2DD4BF";
    ctx.font = "600 20px monospace";
    ctx.fillText("SAHULAT CLINICAL TELEMETRY", 34, 52);
    ctx.fillStyle = "#94A3B8";
    ctx.font = "500 16px sans-serif";
    ctx.fillText("BLOOD PRESSURE", 34, 96);
    ctx.fillText("SPO2 / PULSE", 280, 96);
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "700 44px monospace";
    ctx.fillText("118/76", 34, 148);
    ctx.fillText("99% \xB7 72", 280, 148);
    ctx.strokeStyle = "#14B8A6";
    ctx.lineWidth = 3;
    ctx.beginPath();
    const baseline = 225;
    for (let x = 34; x <= 474; x += 6) {
      const t = (x - 34) / 440;
      const pulse = Math.exp(-Math.pow((t * 4 - 1.2) * 8, 2)) * -42 + Math.exp(-Math.pow((t * 4 - 2.6) * 8, 2)) * -36 + Math.sin(t * 24) * 4;
      const y = baseline + pulse;
      if (x === 34) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = "#5EEAD4";
    ctx.font = "500 15px monospace";
    ctx.fillText("E2EE CHANNEL: ECDH P-256 VERIFIED", 34, 282);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}
function createSolarCellTexture(maxAniso) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0F1E36";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#38BDF8";
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}
function createMaterialBundle(isSoftwareGl, maxAniso) {
  const solarTex = createSolarCellTexture(maxAniso);
  const vitalsTex = createVitalsDisplayTexture(maxAniso);
  const gridTex = createRadialGridTexture(maxAniso);
  const travertine = new THREE.MeshStandardMaterial({
    color: 15196888,
    roughness: 0.78,
    metalness: 0.04
  });
  const slateWall = new THREE.MeshStandardMaterial({
    color: 15857145,
    roughness: 0.68,
    metalness: 0.05
  });
  const oakFloor = new THREE.MeshStandardMaterial({
    color: 12753775,
    roughness: 0.62,
    metalness: 0.02
  });
  const roofMetal = new THREE.MeshStandardMaterial({
    color: 3359061,
    roughness: 0.34,
    metalness: 0.72
  });
  const brushedTitanium = new THREE.MeshPhysicalMaterial({
    color: 13358561,
    roughness: 0.22,
    metalness: 0.9,
    anisotropy: isSoftwareGl ? 0 : 0.75,
    anisotropyRotation: Math.PI / 4
  });
  const emeraldCeramic = new THREE.MeshPhysicalMaterial({
    color: 1013358,
    roughness: 0.24,
    metalness: 0.15,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12
  });
  const copperPipe = new THREE.MeshStandardMaterial({
    color: 12744777,
    roughness: 0.28,
    metalness: 0.88
  });
  const architecturalGlass = new THREE.MeshPhysicalMaterial({
    color: 14412542,
    roughness: 0.08,
    metalness: 0,
    transmission: isSoftwareGl ? 0 : 0.85,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 1,
    ior: 1.5,
    thickness: 0.4,
    clearcoat: 1
  });
  const solarPanel = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.2,
    metalness: 0.45
  });
  const vitalsScreen = new THREE.MeshStandardMaterial({
    map: vitalsTex,
    emissive: 889992,
    emissiveMap: vitalsTex,
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.1
  });
  const gridFloor = new THREE.MeshStandardMaterial({
    map: gridTex,
    roughness: 0.45,
    metalness: 0.35,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const darkRubber = new THREE.MeshStandardMaterial({
    color: 1976635,
    roughness: 0.86,
    metalness: 0.08
  });
  const allMaterials = [
    travertine,
    slateWall,
    oakFloor,
    roofMetal,
    brushedTitanium,
    emeraldCeramic,
    copperPipe,
    architecturalGlass,
    solarPanel,
    vitalsScreen,
    gridFloor,
    darkRubber
  ];
  const allTextures = [solarTex, vitalsTex, gridTex];
  return {
    travertine,
    slateWall,
    oakFloor,
    roofMetal,
    brushedTitanium,
    emeraldCeramic,
    copperPipe,
    architecturalGlass,
    solarPanel,
    vitalsScreen,
    gridFloor,
    darkRubber,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      allTextures.forEach((t) => t.dispose());
    }
  };
}
export {
  createContactShadowTexture,
  createMaterialBundle,
  createRadialGridTexture,
  createSolarCellTexture,
  createVitalsDisplayTexture
};
