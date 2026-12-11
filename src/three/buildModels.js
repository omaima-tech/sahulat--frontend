import * as THREE from 'three';

function createDisplayTexture(title, metricA, metricB, maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0A1714';
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = '#1E5B48';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 292);

    ctx.fillStyle = '#8BC4AE';
    ctx.font = '600 20px monospace';
    ctx.fillText(title, 34, 58);

    ctx.fillStyle = '#F5F7F4';
    ctx.font = '700 64px sans-serif';
    ctx.fillText(metricA, 34, 152);

    ctx.fillStyle = '#F4A93C';
    ctx.font = '600 28px monospace';
    ctx.fillText(metricB, 34, 212);

    const bars = [0.45, 0.62, 0.78, 0.91, 0.84, 0.96, 0.88];
    bars.forEach((val, idx) => {
      ctx.fillStyle = idx === 5 ? '#F4A93C' : '#0E6B53';
      const bh = Math.round(val * 48);
      ctx.fillRect(34 + idx * 64, 280 - bh, 42, bh);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createGaugeTexture(label, reading, maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#101C19';
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2B5B4D';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 112, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    ctx.strokeStyle = '#F4A93C';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 112, Math.PI * 0.75, Math.PI * 1.78);
    ctx.stroke();

    ctx.fillStyle = '#DDEFE6';
    ctx.font = '600 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, 128, 92);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 42px sans-serif';
    ctx.fillText(reading, 128, 150);

    ctx.fillStyle = '#9BB8AD';
    ctx.font = '500 16px monospace';
    ctx.fillText('NOMINAL', 128, 192);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createRoundedBoxGeometry(w, h, d, r = 0.08) {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.moveTo(-hw, -h / 2);
  shape.lineTo(hw, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
  shape.lineTo(w / 2, hh);
  shape.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
  shape.lineTo(-hw, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh);
  shape.lineTo(-w / 2, -hh);
  shape.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

export function getFinishValues(preset) {
  switch (preset) {
    case 'brass':
      return { color: 0xc98f3a, roughness: 0.24, metalness: 0.88 };
    case 'titanium':
      return { color: 0xa6b2b0, roughness: 0.28, metalness: 0.86 };
    case 'obsidian':
    default:
      return { color: 0x26322f, roughness: 0.52, metalness: 0.45 };
  }
}

export function buildEngineeringModel(modelId, finish, maxAnisotropy, isSoftwareGl) {
  const group = new THREE.Group();
  const parts = [];
  const accentMaterials = [];
  const animatedSpinners = [];
  const geometries = [];
  const materials = [];
  const textures = [];

  const registerPart = (object, explodeVec) => {
    parts.push({
      object,
      basePos: object.position.clone(),
      explodeVec,
    });
  };

  const finishCfg = getFinishValues(finish);

  const matteChassisMat = new THREE.MeshStandardMaterial({
    color: 0x1c2623,
    roughness: 0.72,
    metalness: 0.18,
  });
  const emeraldCoatMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e6b53,
    roughness: 0.34,
    metalness: 0.22,
    clearcoat: 0.65,
    clearcoatRoughness: 0.25,
  });
  const accentMetalMat = new THREE.MeshStandardMaterial({
    color: finishCfg.color,
    roughness: finishCfg.roughness,
    metalness: finishCfg.metalness,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb86d43,
    roughness: 0.22,
    metalness: 0.9,
  });
  const darkSlateMat = new THREE.MeshStandardMaterial({
    color: 0x2a3330,
    roughness: 0.82,
    metalness: 0.08,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ec,
    roughness: 0.08,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.82,
    transparent: true,
    opacity: isSoftwareGl ? 0.35 : 0.96,
    ior: 1.52,
    thickness: 0.3,
  });

  accentMaterials.push(accentMetalMat);
  materials.push(matteChassisMat, emeraldCoatMat, accentMetalMat, copperMat, darkSlateMat, glassMat);

  if (modelId === 'solar-grid') {
    const backGeo = createRoundedBoxGeometry(3.2, 3.6, 0.14, 0.1);
    geometries.push(backGeo);
    const backplate = new THREE.Mesh(backGeo, darkSlateMat);
    backplate.position.set(0, 1.85, -0.55);
    backplate.castShadow = true;
    backplate.receiveShadow = true;
    group.add(backplate);
    registerPart(backplate, new THREE.Vector3(0, 0, -0.85));

    const bodyGeo = createRoundedBoxGeometry(2.1, 2.5, 0.55, 0.12);
    geometries.push(bodyGeo);
    const body = new THREE.Mesh(bodyGeo, matteChassisMat);
    body.position.set(0, 2.05, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    registerPart(body, new THREE.Vector3(0, 0.1, 0));

    const finGeo = new THREE.BoxGeometry(0.05, 2.2, 0.28);
    geometries.push(finGeo);
    const finCount = 24;
    const fins = new THREE.InstancedMesh(finGeo, accentMetalMat, finCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < finCount; i++) {
      const x = -0.95 + (i / (finCount - 1)) * 1.9;
      dummy.position.set(x, 2.05, -0.34);
      dummy.updateMatrix();
      fins.setMatrixAt(i, dummy.matrix);
    }
    fins.computeBoundingSphere();
    fins.castShadow = true;
    group.add(fins);
    registerPart(fins, new THREE.Vector3(0, 0, -0.48));

    const bezelGeo = createRoundedBoxGeometry(1.75, 2.05, 0.08, 0.08);
    geometries.push(bezelGeo);
    const bezel = new THREE.Mesh(bezelGeo, emeraldCoatMat);
    bezel.position.set(0, 2.08, 0.31);
    bezel.castShadow = true;
    group.add(bezel);
    registerPart(bezel, new THREE.Vector3(0, 0, 0.55));

    const screenTex = createDisplayTexture('SAHULAT HYBRID 8K', '8.2 kW', '98% SOC · 8ms', maxAnisotropy);
    textures.push(screenTex);
    const screenGeo = new THREE.PlaneGeometry(1.18, 0.74);
    geometries.push(screenGeo);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      roughness: 0.25,
      metalness: 0.1,
      emissive: new THREE.Color(0x16382d),
      emissiveMap: screenTex,
      emissiveIntensity: 0.45,
    });
    materials.push(screenMat);
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 2.38, 0.37);
    group.add(screen);
    registerPart(screen, new THREE.Vector3(0, 0.15, 0.9));

    const glassCoverGeo = createRoundedBoxGeometry(1.28, 0.84, 0.04, 0.04);
    geometries.push(glassCoverGeo);
    const glassCover = new THREE.Mesh(glassCoverGeo, glassMat);
    glassCover.position.set(0, 2.38, 0.41);
    group.add(glassCover);
    registerPart(glassCover, new THREE.Vector3(0, 0.15, 1.25));

    const busGroup = new THREE.Group();
    busGroup.position.set(0, 1.48, 0.38);
    const barGeo = new THREE.BoxGeometry(0.18, 0.68, 0.06);
    geometries.push(barGeo);
    [-0.45, 0, 0.45].forEach((bx) => {
      const bar = new THREE.Mesh(barGeo, copperMat);
      bar.position.set(bx, 0, 0);
      bar.castShadow = true;
      busGroup.add(bar);
    });
    group.add(busGroup);
    registerPart(busGroup, new THREE.Vector3(0, -0.15, 0.95));

    const switchGroup = new THREE.Group();
    switchGroup.position.set(0.65, 0.78, 0.36);
    const dialBaseGeo = new THREE.CylinderGeometry(0.18, 0.2, 0.12, 24);
    const dialKnobGeo = new THREE.BoxGeometry(0.08, 0.28, 0.1);
    geometries.push(dialBaseGeo, dialKnobGeo);
    const dialBase = new THREE.Mesh(dialBaseGeo, accentMetalMat);
    dialBase.rotation.x = Math.PI / 2;
    const dialKnob = new THREE.Mesh(dialKnobGeo, emeraldCoatMat);
    dialKnob.position.z = 0.08;
    dialKnob.rotation.z = Math.PI / 6;
    switchGroup.add(dialBase, dialKnob);
    group.add(switchGroup);
    registerPart(switchGroup, new THREE.Vector3(0.4, -0.25, 0.75));

    const batteryGeo = createRoundedBoxGeometry(2.15, 0.65, 0.62, 0.1);
    geometries.push(batteryGeo);
    const battery = new THREE.Mesh(batteryGeo, darkSlateMat);
    battery.position.set(0, 0.36, 0.02);
    battery.castShadow = true;
    battery.receiveShadow = true;
    group.add(battery);
    registerPart(battery, new THREE.Vector3(0, -0.3, 0.2));

    const tubePointsL = [
      new THREE.Vector3(-0.7, 0.68, 0.05),
      new THREE.Vector3(-0.7, 0.9, 0.15),
      new THREE.Vector3(-0.6, 1.1, 0.05),
    ];
    const curveL = new THREE.CatmullRomCurve3(tubePointsL);
    const tubeGeoL = new THREE.TubeGeometry(curveL, 20, 0.055, 12, false);
    const tubePointsR = [
      new THREE.Vector3(0.0, 0.68, 0.05),
      new THREE.Vector3(0.0, 0.88, 0.18),
      new THREE.Vector3(0.0, 1.12, 0.05),
    ];
    const curveR = new THREE.CatmullRomCurve3(tubePointsR);
    const tubeGeoR = new THREE.TubeGeometry(curveR, 20, 0.055, 12, false);
    geometries.push(tubeGeoL, tubeGeoR);
    const tubeL = new THREE.Mesh(tubeGeoL, accentMetalMat);
    const tubeR = new THREE.Mesh(tubeGeoR, copperMat);
    group.add(tubeL, tubeR);
    registerPart(tubeL, new THREE.Vector3(-0.45, -0.1, 0.35));
    registerPart(tubeR, new THREE.Vector3(0.25, -0.1, 0.35));
  } else if (modelId === 'hvac-core') {
    const baseGeo = createRoundedBoxGeometry(2.8, 0.18, 1.5, 0.06);
    geometries.push(baseGeo);
    const base = new THREE.Mesh(baseGeo, darkSlateMat);
    base.position.set(0, 0.14, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);
    registerPart(base, new THREE.Vector3(0, -0.35, 0));

    const shellGeo = createRoundedBoxGeometry(2.6, 1.85, 1.35, 0.1);
    geometries.push(shellGeo);
    const shell = new THREE.Mesh(shellGeo, matteChassisMat);
    shell.position.set(0, 1.18, 0);
    shell.castShadow = true;
    shell.receiveShadow = true;
    group.add(shell);
    registerPart(shell, new THREE.Vector3(0, 0.15, -0.35));

    const coilPts = [];
    for (let i = 0; i <= 80; i++) {
      const t = (i / 80) * Math.PI * 10;
      coilPts.push(new THREE.Vector3(0.68 + Math.cos(t) * 0.32, 0.55 + (i / 80) * 1.2, Math.sin(t) * 0.32));
    }
    const coilCurve = new THREE.CatmullRomCurve3(coilPts);
    const coilGeo = new THREE.TubeGeometry(coilCurve, 96, 0.035, 10, false);
    geometries.push(coilGeo);
    const coilMesh = new THREE.Mesh(coilGeo, copperMat);
    coilMesh.castShadow = true;
    group.add(coilMesh);
    registerPart(coilMesh, new THREE.Vector3(0.85, 0.2, 0.3));

    const lathePts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.28, 0),
      new THREE.Vector2(0.3, 0.15),
      new THREE.Vector2(0.28, 0.72),
      new THREE.Vector2(0.18, 0.86),
      new THREE.Vector2(0.01, 0.88),
    ];
    const compGeo = new THREE.LatheGeometry(lathePts, 28);
    geometries.push(compGeo);
    const comp = new THREE.Mesh(compGeo, emeraldCoatMat);
    comp.position.set(-0.68, 0.32, -0.08);
    comp.castShadow = true;
    group.add(comp);
    registerPart(comp, new THREE.Vector3(-0.75, 0.1, 0.2));

    const fanGroup = new THREE.Group();
    fanGroup.position.set(-0.35, 1.25, 0.72);
    const hubGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 24);
    geometries.push(hubGeo);
    const hub = new THREE.Mesh(hubGeo, accentMetalMat);
    hub.rotation.x = Math.PI / 2;
    fanGroup.add(hub);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.quadraticCurveTo(0.18, 0.22, 0.14, 0.54);
    bladeShape.lineTo(-0.08, 0.56);
    bladeShape.quadraticCurveTo(-0.1, 0.22, 0, 0);
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    geometries.push(bladeGeo);
    for (let i = 0; i < 8; i++) {
      const blade = new THREE.Mesh(bladeGeo, accentMetalMat);
      const angle = (i / 8) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.z = angle;
      blade.position.y = 0.16;
      blade.rotation.y = 0.42;
      pivot.add(blade);
      fanGroup.add(pivot);
    }
    group.add(fanGroup);
    animatedSpinners.push(fanGroup);
    registerPart(fanGroup, new THREE.Vector3(-0.2, 0.1, 0.9));

    const shroudGeo = new THREE.TorusGeometry(0.74, 0.055, 16, 48);
    geometries.push(shroudGeo);
    const shroud = new THREE.Mesh(shroudGeo, emeraldCoatMat);
    shroud.position.set(-0.35, 1.25, 0.74);
    group.add(shroud);
    registerPart(shroud, new THREE.Vector3(-0.2, 0.1, 1.15));

    const slatGeo = new THREE.BoxGeometry(2.35, 0.04, 0.18);
    geometries.push(slatGeo);
    const slatCount = 5;
    const slats = new THREE.InstancedMesh(slatGeo, accentMetalMat, slatCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < slatCount; i++) {
      dummy.position.set(0, 2.24 + i * 0.09, 0);
      dummy.updateMatrix();
      slats.setMatrixAt(i, dummy.matrix);
    }
    slats.computeBoundingSphere();
    group.add(slats);
    registerPart(slats, new THREE.Vector3(0, 0.72, 0));

    const sensorTex = createDisplayTexture('AIRFLOW TELEMETRY', '24 dBA', '480 CFM · INV', maxAnisotropy);
    textures.push(sensorTex);
    const sensorGeo = createRoundedBoxGeometry(0.75, 0.45, 0.08, 0.04);
    geometries.push(sensorGeo);
    const sensorBox = new THREE.Mesh(sensorGeo, darkSlateMat);
    sensorBox.position.set(0.78, 1.25, 0.71);
    const faceGeo = new THREE.PlaneGeometry(0.64, 0.34);
    geometries.push(faceGeo);
    const faceMat = new THREE.MeshStandardMaterial({
      map: sensorTex,
      emissive: 0x16382d,
      emissiveMap: sensorTex,
      emissiveIntensity: 0.45,
    });
    materials.push(faceMat);
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.z = 0.06;
    sensorBox.add(face);
    group.add(sensorBox);
    registerPart(sensorBox, new THREE.Vector3(0.55, 0, 0.95));
  } else if (modelId === 'hydro-array') {
    const panelGeo = createRoundedBoxGeometry(3.4, 2.75, 0.14, 0.08);
    geometries.push(panelGeo);
    const panel = new THREE.Mesh(panelGeo, darkSlateMat);
    panel.position.set(0, 1.5, -0.45);
    panel.receiveShadow = true;
    panel.castShadow = true;
    group.add(panel);
    registerPart(panel, new THREE.Vector3(0, 0, -0.75));

    const blockGeo = createRoundedBoxGeometry(2.35, 0.36, 0.36, 0.06);
    geometries.push(blockGeo);
    const manifold = new THREE.Mesh(blockGeo, accentMetalMat);
    manifold.position.set(0, 0.85, 0);
    manifold.castShadow = true;
    group.add(manifold);
    registerPart(manifold, new THREE.Vector3(0, -0.2, 0.5));

    const vesselPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.24, 0),
      new THREE.Vector2(0.26, 0.08),
      new THREE.Vector2(0.26, 1.05),
      new THREE.Vector2(0.2, 1.22),
      new THREE.Vector2(0.11, 1.26),
      new THREE.Vector2(0.11, 1.35),
      new THREE.Vector2(0.01, 1.35),
    ];
    const vesselGeo = new THREE.LatheGeometry(vesselPts, 28);
    geometries.push(vesselGeo);
    [-0.95, 0.95].forEach((vx, idx) => {
      const vessel = new THREE.Mesh(vesselGeo, idx === 0 ? emeraldCoatMat : matteChassisMat);
      vessel.position.set(vx, 1.05, -0.04);
      vessel.castShadow = true;
      group.add(vessel);
      registerPart(vessel, new THREE.Vector3(idx === 0 ? -0.65 : 0.65, 0.25, 0.25));
    });

    const gaugeLabels = [
      { title: 'INLET', val: '4.2 BAR', x: -0.52 },
      { title: 'OUTLET', val: '3.8 BAR', x: 0 },
      { title: 'TDS PPM', val: '112 PPM', x: 0.52 },
    ];
    const gaugeBodyGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.14, 28);
    const dialGeo = new THREE.CircleGeometry(0.18, 28);
    geometries.push(gaugeBodyGeo, dialGeo);

    gaugeLabels.forEach((g, idx) => {
      const gaugeGroup = new THREE.Group();
      gaugeGroup.position.set(g.x, 1.78, 0.12);
      const bodyMesh = new THREE.Mesh(gaugeBodyGeo, matteChassisMat);
      bodyMesh.rotation.x = Math.PI / 2;
      const gTex = createGaugeTexture(g.title, g.val, maxAnisotropy);
      textures.push(gTex);
      const dMat = new THREE.MeshStandardMaterial({
        map: gTex,
        roughness: 0.25,
        emissive: 0x102821,
        emissiveMap: gTex,
        emissiveIntensity: 0.4,
      });
      materials.push(dMat);
      const dialMesh = new THREE.Mesh(dialGeo, dMat);
      dialMesh.position.z = 0.075;
      gaugeGroup.add(bodyMesh, dialMesh);
      group.add(gaugeGroup);
      registerPart(gaugeGroup, new THREE.Vector3((idx - 1) * 0.22, 0.42, 0.95));
    });

    const pipePaths = [
      [
        new THREE.Vector3(-0.95, 2.4, -0.04),
        new THREE.Vector3(-0.95, 2.65, -0.04),
        new THREE.Vector3(0.95, 2.65, -0.04),
        new THREE.Vector3(0.95, 2.4, -0.04),
      ],
      [new THREE.Vector3(-0.52, 1.03, 0), new THREE.Vector3(-0.52, 1.56, 0.1)],
      [new THREE.Vector3(0, 1.03, 0), new THREE.Vector3(0, 1.56, 0.1)],
      [new THREE.Vector3(0.52, 1.03, 0), new THREE.Vector3(0.52, 1.56, 0.1)],
    ];
    pipePaths.forEach((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const pGeo = new THREE.TubeGeometry(curve, 24, 0.045, 12, false);
      geometries.push(pGeo);
      const pipe = new THREE.Mesh(pGeo, copperMat);
      pipe.castShadow = true;
      group.add(pipe);
      registerPart(pipe, new THREE.Vector3(0, idx === 0 ? 0.65 : 0.2, 0.4));
    });

    const actGeo = createRoundedBoxGeometry(0.24, 0.24, 0.24, 0.04);
    geometries.push(actGeo);
    [-0.78, -0.26, 0.26, 0.78].forEach((ax, idx) => {
      const act = new THREE.Mesh(actGeo, emeraldCoatMat);
      act.position.set(ax, 0.52, 0.18);
      act.castShadow = true;
      group.add(act);
      registerPart(act, new THREE.Vector3((idx - 1.5) * 0.15, -0.42, 0.72));
    });
  } else {
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0xd9d2c5,
      roughness: 0.78,
      metalness: 0.04,
    });
    const oakMat = new THREE.MeshStandardMaterial({
      color: 0x8b5e3c,
      roughness: 0.62,
      metalness: 0.05,
    });
    const solarCellMat = new THREE.MeshPhysicalMaterial({
      color: 0x102533,
      roughness: 0.18,
      metalness: 0.4,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    materials.push(plinthMat, oakMat, solarCellMat);

    const plinthGeo = createRoundedBoxGeometry(3.8, 0.24, 2.8, 0.05);
    geometries.push(plinthGeo);
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.set(0, 0.14, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    group.add(plinth);
    registerPart(plinth, new THREE.Vector3(0, -0.45, 0));

    const wallGeo = createRoundedBoxGeometry(3.4, 1.85, 0.22, 0.04);
    geometries.push(wallGeo);
    const wall = new THREE.Mesh(wallGeo, plinthMat);
    wall.position.set(0, 1.18, -1.1);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
    registerPart(wall, new THREE.Vector3(0, 0.1, -0.75));

    const slatGeo = new THREE.BoxGeometry(0.06, 1.72, 0.08);
    geometries.push(slatGeo);
    const slatCount = 26;
    const oakSlats = new THREE.InstancedMesh(slatGeo, oakMat, slatCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < slatCount; i++) {
      const sx = -1.55 + (i / (slatCount - 1)) * 3.1;
      dummy.position.set(sx, 1.18, -0.94);
      dummy.updateMatrix();
      oakSlats.setMatrixAt(i, dummy.matrix);
    }
    oakSlats.computeBoundingSphere();
    oakSlats.castShadow = true;
    group.add(oakSlats);
    registerPart(oakSlats, new THREE.Vector3(0, 0.1, -0.35));

    const glassWallGeo = new THREE.BoxGeometry(2.4, 1.78, 0.05);
    const glassSideGeo = new THREE.BoxGeometry(0.05, 1.78, 1.8);
    geometries.push(glassWallGeo, glassSideGeo);
    const glassFront = new THREE.Mesh(glassWallGeo, glassMat);
    glassFront.position.set(-0.35, 1.15, 0.85);
    const glassSide = new THREE.Mesh(glassSideGeo, glassMat);
    glassSide.position.set(0.85, 1.15, -0.05);
    group.add(glassFront, glassSide);
    registerPart(glassFront, new THREE.Vector3(-0.25, 0.15, 0.8));
    registerPart(glassSide, new THREE.Vector3(0.75, 0.15, 0.2));

    const roofGeo = createRoundedBoxGeometry(3.85, 0.18, 2.75, 0.06);
    geometries.push(roofGeo);
    const roof = new THREE.Mesh(roofGeo, matteChassisMat);
    roof.position.set(0, 2.16, -0.05);
    roof.castShadow = true;
    roof.receiveShadow = true;
    group.add(roof);
    registerPart(roof, new THREE.Vector3(0, 0.7, 0));

    const pvGeo = createRoundedBoxGeometry(0.8, 0.05, 1.35, 0.02);
    geometries.push(pvGeo);
    const pvCount = 4;
    const pvArray = new THREE.InstancedMesh(pvGeo, solarCellMat, pvCount);
    for (let i = 0; i < pvCount; i++) {
      dummy.position.set(-1.32 + i * 0.88, 2.44, -0.15);
      dummy.rotation.set(0.24, 0, 0);
      dummy.updateMatrix();
      pvArray.setMatrixAt(i, dummy.matrix);
    }
    pvArray.computeBoundingSphere();
    pvArray.castShadow = true;
    group.add(pvArray);
    registerPart(pvArray, new THREE.Vector3(0, 1.25, 0));

    const louverGroup = new THREE.Group();
    louverGroup.position.set(1.32, 2.12, 0.25);
    const louverGeo = new THREE.BoxGeometry(0.95, 0.06, 0.12);
    geometries.push(louverGeo);
    for (let i = 0; i < 6; i++) {
      const lMesh = new THREE.Mesh(louverGeo, accentMetalMat);
      lMesh.position.set(0, 0, -0.75 + i * 0.3);
      louverGroup.add(lMesh);
    }
    group.add(louverGroup);
    registerPart(louverGroup, new THREE.Vector3(0.7, 0.75, 0.4));

    const poolGeo = new THREE.BoxGeometry(1.0, 0.06, 1.9);
    geometries.push(poolGeo);
    const pool = new THREE.Mesh(poolGeo, emeraldCoatMat);
    pool.position.set(1.32, 0.28, 0.15);
    group.add(pool);
    registerPart(pool, new THREE.Vector3(0.45, -0.2, 0.35));
  }

  return {
    group,
    parts,
    accentMaterials,
    animatedSpinners,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
