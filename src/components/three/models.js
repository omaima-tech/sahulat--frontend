import * as THREE from "three";
function tagExplode(obj, x, y, z) {
  obj.userData.basePos = obj.position.clone();
  obj.userData.explodeOffset = new THREE.Vector3(x, y, z);
  return obj;
}
function buildSmartHomeModel(mats) {
  const root = new THREE.Group();
  const geometries = [];
  const animatedParts = [];
  const track = (g) => {
    geometries.push(g);
    return g;
  };
  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.22, 2.6)), mats.travertine);
  plinth.position.set(0, 0.11, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  root.add(tagExplode(plinth, 0, -0.15, 0));
  const oakDeck = new THREE.Mesh(track(new THREE.BoxGeometry(2.85, 0.08, 2.15)), mats.oakFloor);
  oakDeck.position.set(-0.1, 0.26, 0);
  oakDeck.receiveShadow = true;
  root.add(tagExplode(oakDeck, 0, 0.05, 0));
  const wallGroup = new THREE.Group();
  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.85, 1.35, 0.14)), mats.slateWall);
  backWall.position.set(-0.1, 0.97, -1);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  const sideWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.35, 2.15)), mats.slateWall);
  sideWall.position.set(-1.45, 0.97, 0);
  sideWall.castShadow = true;
  sideWall.receiveShadow = true;
  const interiorDivider = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.1, 1.15, 1.25)),
    mats.travertine
  );
  interiorDivider.position.set(-0.15, 0.87, -0.35);
  interiorDivider.castShadow = true;
  wallGroup.add(backWall, sideWall, interiorDivider);
  root.add(tagExplode(wallGroup, 0, 0.35, 0));
  const bayWindow = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.06, 1.15, 1.85)),
    mats.architecturalGlass
  );
  bayWindow.position.set(1.26, 0.88, -0.05);
  bayWindow.renderOrder = 2;
  root.add(tagExplode(bayWindow, 0.55, 0.25, 0));
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-1.65, 0);
  roofShape.lineTo(0, 0.72);
  roofShape.lineTo(1.65, 0);
  roofShape.lineTo(1.5, -0.08);
  roofShape.lineTo(0, 0.58);
  roofShape.lineTo(-1.5, -0.08);
  roofShape.closePath();
  const roofGeo = track(
    new THREE.ExtrudeGeometry(roofShape, {
      depth: 2.38,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03
    })
  );
  roofGeo.center();
  const roofMesh = new THREE.Mesh(roofGeo, mats.roofMetal);
  roofMesh.position.set(-0.08, 1.98, 0);
  roofMesh.castShadow = true;
  root.add(tagExplode(roofMesh, 0, 1.15, 0));
  const solarFrame = new THREE.Group();
  const frameBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.15, 0.05, 1.45)),
    mats.brushedTitanium
  );
  const panelSurface = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.06, 0.06, 1.36)),
    mats.solarPanel
  );
  panelSurface.position.y = 0.01;
  solarFrame.add(frameBase, panelSurface);
  solarFrame.position.set(0.68, 2.08, 0.05);
  solarFrame.rotation.z = -0.4;
  solarFrame.castShadow = true;
  root.add(tagExplode(solarFrame, 0.35, 1.55, 0));
  const hvacGroup = new THREE.Group();
  const hvacCabinet = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.54, 0.72, 0.62)),
    mats.brushedTitanium
  );
  hvacCabinet.position.set(0, 0.36, 0);
  hvacCabinet.castShadow = true;
  const hvacRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.19, 0.025, 12, 28)),
    mats.emeraldCeramic
  );
  hvacRing.position.set(0.28, 0.42, 0);
  hvacRing.rotation.y = Math.PI / 2;
  const fanHub = new THREE.Group();
  fanHub.position.set(0.27, 0.42, 0);
  const hubCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16)),
    mats.darkRubber
  );
  hubCore.rotation.z = Math.PI / 2;
  fanHub.add(hubCore);
  const bladeGeo = track(new THREE.BoxGeometry(0.015, 0.16, 0.045));
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(bladeGeo, mats.roofMetal);
    const angle = i * Math.PI / 2;
    blade.position.set(0, Math.cos(angle) * 0.09, Math.sin(angle) * 0.09);
    blade.rotation.x = angle;
    fanHub.add(blade);
  }
  animatedParts.push(fanHub);
  hvacGroup.add(hvacCabinet, hvacRing, fanHub);
  hvacGroup.position.set(1.42, 0.22, 0.65);
  root.add(tagExplode(hvacGroup, 0.75, 0.15, 0.35));
  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.25, 0.45, 0.65),
    new THREE.Vector3(0.95, 0.45, 0.65),
    new THREE.Vector3(0.85, 0.85, 0.2),
    new THREE.Vector3(-0.08, 1.15, -0.35)
  ]);
  const pipeMesh = new THREE.Mesh(
    track(new THREE.TubeGeometry(pipeCurve, 24, 0.032, 10, false)),
    mats.copperPipe
  );
  pipeMesh.castShadow = true;
  root.add(tagExplode(pipeMesh, 0.3, 0.55, 0.15));
  return {
    group: root,
    animatedParts,
    disposeGeometries: () => geometries.forEach((g) => g.dispose())
  };
}
function buildClinicalKitModel(mats) {
  const root = new THREE.Group();
  const geometries = [];
  const animatedParts = [];
  const track = (g) => {
    geometries.push(g);
    return g;
  };
  const baseChassis = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 0.42, 1.85)),
    mats.brushedTitanium
  );
  baseChassis.position.set(0, 0.21, 0);
  baseChassis.castShadow = true;
  baseChassis.receiveShadow = true;
  root.add(tagExplode(baseChassis, 0, -0.1, 0));
  const bumperGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 0.46, 18));
  for (const [bx, bz] of [
    [-1.25, -0.88],
    [1.25, -0.88],
    [-1.25, 0.88],
    [1.25, 0.88]
  ]) {
    const bumper = new THREE.Mesh(bumperGeo, mats.darkRubber);
    bumper.position.set(bx, 0.23, bz);
    bumper.castShadow = true;
    root.add(bumper);
  }
  const trayGroup = new THREE.Group();
  const trayBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.2, 0.16, 1.45)),
    mats.slateWall
  );
  const trayAccent = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.65, 0.08, 0.12)),
    mats.emeraldCeramic
  );
  trayAccent.position.set(0, 0.02, 0.76);
  const vialGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 16));
  for (let i = 0; i < 4; i++) {
    const vial = new THREE.Mesh(vialGeo, mats.architecturalGlass);
    vial.rotation.z = Math.PI / 2;
    vial.position.set(-0.6 + i * 0.4, 0.14, 0.25);
    const cap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16)),
      mats.emeraldCeramic
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.set(-0.42 + i * 0.4, 0.14, 0.25);
    trayGroup.add(vial, cap);
  }
  trayGroup.add(trayBase, trayAccent);
  trayGroup.position.set(0, 0.48, 0);
  root.add(tagExplode(trayGroup, 0, 0.25, 0.95));
  const lidGroup = new THREE.Group();
  const lidBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.55, 0.24, 1.8)),
    mats.emeraldCeramic
  );
  lidBody.castShadow = true;
  lidGroup.add(lidBody);
  const screenMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.65, 0.04, 1.05)),
    mats.vitalsScreen
  );
  screenMesh.position.set(-0.18, 0.13, 0);
  lidGroup.add(screenMesh);
  const glassCover = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.72, 0.03, 1.12)),
    mats.architecturalGlass
  );
  glassCover.position.set(-0.18, 0.165, 0);
  glassCover.renderOrder = 2;
  lidGroup.add(glassCover);
  lidGroup.position.set(0, 0.72, -0.04);
  lidGroup.rotation.x = -0.12;
  root.add(tagExplode(lidGroup, 0, 0.95, -0.2));
  const lathePoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.2, 0),
    new THREE.Vector2(0.22, 0.04),
    new THREE.Vector2(0.14, 0.09),
    new THREE.Vector2(0.06, 0.14),
    new THREE.Vector2(0.06, 0.2),
    new THREE.Vector2(0, 0.2)
  ];
  const chestPiece = new THREE.Mesh(
    track(new THREE.LatheGeometry(lathePoints, 28)),
    mats.brushedTitanium
  );
  chestPiece.position.set(0.85, 0.86, 0.35);
  chestPiece.castShadow = true;
  root.add(tagExplode(chestPiece, 0.5, 1.2, 0.3));
  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.85, 0.98, 0.35),
    new THREE.Vector3(1.05, 1.12, 0),
    new THREE.Vector3(0.85, 1.24, -0.45),
    new THREE.Vector3(0.55, 1.06, -0.52)
  ]);
  const stethTube = new THREE.Mesh(
    track(new THREE.TubeGeometry(tubeCurve, 28, 0.032, 10, false)),
    mats.darkRubber
  );
  stethTube.castShadow = true;
  root.add(tagExplode(stethTube, 0.5, 1.2, 0.3));
  const beaconRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.14, 0.024, 12, 24)),
    mats.copperPipe
  );
  beaconRing.position.set(0.85, 0.86, -0.45);
  beaconRing.rotation.x = Math.PI / 2;
  animatedParts.push(beaconRing);
  root.add(tagExplode(beaconRing, 0.5, 1.15, -0.25));
  return {
    group: root,
    animatedParts,
    disposeGeometries: () => geometries.forEach((g) => g.dispose())
  };
}
function buildDispatchHubModel(mats) {
  const root = new THREE.Group();
  const geometries = [];
  const animatedParts = [];
  const track = (g) => {
    geometries.push(g);
    return g;
  };
  const pedestal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.75, 1.9, 0.16, 48)),
    mats.darkRubber
  );
  pedestal.position.y = 0.08;
  pedestal.receiveShadow = true;
  pedestal.castShadow = true;
  root.add(tagExplode(pedestal, 0, -0.15, 0));
  const gridPlate = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.68, 1.68, 0.02, 48)),
    mats.gridFloor
  );
  gridPlate.position.y = 0.175;
  gridPlate.receiveShadow = true;
  root.add(tagExplode(gridPlate, 0, -0.12, 0));
  const vaultColumn = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.42, 0.54, 0.95, 24)),
    mats.brushedTitanium
  );
  vaultColumn.position.y = 0.65;
  vaultColumn.castShadow = true;
  root.add(tagExplode(vaultColumn, 0, 0.25, 0));
  const vaultCore = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.38, 1)),
    mats.emeraldCeramic
  );
  vaultCore.position.y = 1.48;
  vaultCore.castShadow = true;
  animatedParts.push(vaultCore);
  root.add(tagExplode(vaultCore, 0, 0.85, 0));
  const innerRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.68, 0.032, 14, 48)),
    mats.copperPipe
  );
  innerRing.position.y = 1.48;
  innerRing.rotation.x = Math.PI / 3;
  animatedParts.push(innerRing);
  root.add(tagExplode(innerRing, 0, 0.95, 0));
  const outerRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.18, 0.038, 14, 56)),
    mats.brushedTitanium
  );
  outerRing.position.y = 0.85;
  outerRing.rotation.x = Math.PI / 2;
  root.add(tagExplode(outerRing, 0, 0.45, 0));
  const nodeGeo = track(new THREE.CylinderGeometry(0.15, 0.18, 0.34, 16));
  const beaconGeo = track(new THREE.OctahedronGeometry(0.09, 0));
  for (let i = 0; i < 6; i++) {
    const ang = i * Math.PI * 2 / 6;
    const r = 1.18;
    const x = Math.cos(ang) * r;
    const z = Math.sin(ang) * r;
    const nodeGroup = new THREE.Group();
    const tower = new THREE.Mesh(nodeGeo, i % 2 === 0 ? mats.emeraldCeramic : mats.slateWall);
    tower.position.y = 0.17;
    tower.castShadow = true;
    const cap = new THREE.Mesh(beaconGeo, mats.copperPipe);
    cap.position.y = 0.44;
    nodeGroup.add(tower, cap);
    nodeGroup.position.set(x, 0.18, z);
    root.add(tagExplode(nodeGroup, Math.cos(ang) * 0.55, 0.25, Math.sin(ang) * 0.55));
    const conduitCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x * 0.38, 0.65, z * 0.38),
      new THREE.Vector3(x * 0.7, 0.45, z * 0.7),
      new THREE.Vector3(x, 0.32, z)
    ]);
    const conduit = new THREE.Mesh(
      track(new THREE.TubeGeometry(conduitCurve, 14, 0.018, 8, false)),
      mats.copperPipe
    );
    root.add(tagExplode(conduit, Math.cos(ang) * 0.22, 0.12, Math.sin(ang) * 0.22));
  }
  const glassDome = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.86, 0.96, 0.12, 36)),
    mats.architecturalGlass
  );
  glassDome.position.y = 2.02;
  glassDome.renderOrder = 2;
  root.add(tagExplode(glassDome, 0, 1.35, 0));
  return {
    group: root,
    animatedParts,
    disposeGeometries: () => geometries.forEach((g) => g.dispose())
  };
}
export {
  buildClinicalKitModel,
  buildDispatchHubModel,
  buildSmartHomeModel
};
