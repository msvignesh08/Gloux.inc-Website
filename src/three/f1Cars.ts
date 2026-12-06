import * as THREE from 'three';

export interface F1CarConfig {
  team: 'ferrari' | 'redbull';
  number: string;
  compound: 'soft' | 'medium';
  laneZ: number;
  initFrac: number;
  speed: number;
  yawBias: number;
}

export const F1_CARS_CONFIG: F1CarConfig[] = [
  { team: 'ferrari', number: '16', compound: 'soft', laneZ: 0.45, initFrac: 0.66, speed: 1.06, yawBias: -0.025 },
  { team: 'redbull', number: '1', compound: 'soft', laneZ: 1.38, initFrac: 0.51, speed: 1.10, yawBias: 0.035 },
  { team: 'ferrari', number: '55', compound: 'medium', laneZ: 0.62, initFrac: 0.27, speed: 1.05, yawBias: -0.015 },
  { team: 'redbull', number: '11', compound: 'medium', laneZ: 1.55, initFrac: 0.09, speed: 1.08, yawBias: 0.022 },
];

export interface F1CarRig {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  wheels: { group: THREE.Group; radius: number }[];
  rainLightMat: THREE.MeshBasicMaterial;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createF1FinDecalTexture(team: 'ferrari' | 'redbull', carNumber: string) {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (team === 'ferrari') {
    ctx.fillStyle = '#c41219';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h);
    ctx.lineTo(w * 0.24, 0);
    ctx.lineTo(w * 0.44, 0);
    ctx.lineTo(w * 0.32, h);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#0c8a43';
    ctx.fillRect(0, 0, w * 0.28, h);
    ctx.fillStyle = '#f5f3ee';
    ctx.fillRect(w * 0.22, 0, w * 0.11, h);
    ctx.fillStyle = '#c41219';
    ctx.fillRect(w * 0.31, 0, w * 0.2, h);
    ctx.restore();

    ctx.save();
    ctx.translate(w * 0.82, h * 0.48);
    ctx.beginPath();
    ctx.moveTo(-26, -34);
    ctx.lineTo(26, -34);
    ctx.lineTo(24, 8);
    ctx.quadraticCurveTo(0, 38, 0, 38);
    ctx.quadraticCurveTo(0, 38, -24, 8);
    ctx.closePath();
    ctx.fillStyle = '#f8d018';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#141414';
    ctx.stroke();
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(0, 2, 7, 15, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 112px "Lato", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(carNumber, w * 0.56, h * 0.56);
  } else {
    ctx.fillStyle = '#0b1636';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#f3b708';
    ctx.beginPath();
    ctx.arc(w * 0.56, h * 0.50, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d4122a';
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * 0.62);
    ctx.quadraticCurveTo(w * 0.46, h * 0.36, w * 0.63, h * 0.44);
    ctx.lineTo(w * 0.76, h * 0.34);
    ctx.lineTo(w * 0.71, h * 0.48);
    ctx.lineTo(w * 0.79, h * 0.54);
    ctx.lineTo(w * 0.65, h * 0.59);
    ctx.lineTo(w * 0.68, h * 0.74);
    ctx.lineTo(w * 0.59, h * 0.62);
    ctx.lineTo(w * 0.46, h * 0.65);
    ctx.lineTo(w * 0.38, h * 0.76);
    ctx.closePath();
    ctx.fill();

    ctx.font = 'italic 900 96px "Lato", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText(carNumber, w * 0.21, h * 0.54);
    ctx.fillStyle = '#d4122a';
    ctx.fillText(carNumber, w * 0.21, h * 0.54);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createF1SidepodDecalTexture(team: 'ferrari' | 'redbull') {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (team === 'ferrari') {
    ctx.fillStyle = '#c41219';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f4f2ed';
    ctx.fillRect(w * 0.14, h * 0.30, w * 0.72, h * 0.18);
    ctx.font = '700 40px "Lato", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f4f2ed';
    ctx.fillText('SCUDERIA', w * 0.50, h * 0.72);
  } else {
    ctx.fillStyle = '#0b1636';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d4122a';
    ctx.fillRect(w * 0.08, h * 0.56, w * 0.84, h * 0.16);
    ctx.fillStyle = '#f3b708';
    ctx.fillRect(w * 0.10, h * 0.48, w * 0.78, h * 0.06);
    ctx.fillStyle = '#f4f2ed';
    ctx.font = 'italic 900 38px "Lato", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RED BULL', w * 0.50, h * 0.28);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createF1ContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 64, 14, 128, 64, 120);
  grad.addColorStop(0, 'rgba(0,0,0,0.88)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.52)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(canvas);
}

export function buildF1Car(
  team: 'ferrari' | 'redbull',
  carNumber: string,
  tireCompound: 'soft' | 'medium',
  shadowTexture: THREE.Texture,
  maxAnisotropy: number
): F1CarRig {
  const disposables: F1CarRig['disposables'] = {
    geometries: [],
    materials: [],
    textures: [],
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    t.anisotropy = maxAnisotropy;
    disposables.textures.push(t);
    return t;
  };

  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const isFerrari = team === 'ferrari';
  const primaryPaintMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isFerrari ? 0xc81219 : 0x0b1636,
      metalness: isFerrari ? 0.18 : 0.24,
      roughness: isFerrari ? 0.18 : 0.42,
      clearcoat: isFerrari ? 0.92 : 0.25,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.35,
    })
  );
  const accentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isFerrari ? 0xf2efe9 : 0xf2b50a,
      metalness: 0.12,
      roughness: 0.26,
      clearcoat: 0.65,
      envMapIntensity: 1.15,
    })
  );
  const secondaryTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isFerrari ? 0x18181c : 0xd4122a,
      metalness: 0.25,
      roughness: 0.36,
    })
  );
  const carbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16181e,
      metalness: 0.32,
      roughness: 0.56,
    })
  );
  const rubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x141518,
      metalness: 0.04,
      roughness: 0.88,
    })
  );
  const rimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262932,
      metalness: 0.82,
      roughness: 0.32,
    })
  );
  const pirelliRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: tireCompound === 'soft' ? 0xe11d48 : 0xfacc15,
    })
  );
  const brakeGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xff5a1f,
    })
  );
  const helmetMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isFerrari ? 0xd91b24 : 0x101c42,
      metalness: 0.35,
      roughness: 0.15,
      clearcoat: 1.0,
    })
  );
  const visorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isFerrari ? 0x182635 : 0xf59e0b,
      metalness: 0.92,
      roughness: 0.08,
      clearcoat: 1.0,
    })
  );

  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const shadowPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.15, 0.92)), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0.03, 0.004, 0);
  root.add(shadowPlane);

  // 1. Carbon Venturi Underfloor & Rear Multi-Strake Diffuser
  const floorShape = new THREE.Shape();
  floorShape.moveTo(-0.78, -0.26);
  floorShape.lineTo(0.28, -0.27);
  floorShape.lineTo(0.46, -0.11);
  floorShape.lineTo(0.46, 0.11);
  floorShape.lineTo(0.28, 0.27);
  floorShape.lineTo(-0.78, 0.26);
  floorShape.closePath();
  const floorGeo = trackGeo(
    new THREE.ExtrudeGeometry(floorShape, { depth: 0.015, bevelEnabled: false })
  );
  floorGeo.rotateX(Math.PI / 2);
  const floorMesh = new THREE.Mesh(floorGeo, carbonMat);
  floorMesh.position.y = 0.044;
  bodyTilt.add(floorMesh);

  [-0.265, 0.265].forEach((fz) => {
    const edgeStrake = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.018, 0.016)), carbonMat);
    edgeStrake.position.set(-0.22, 0.048, fz);
    bodyTilt.add(edgeStrake);
  });

  const diffuser = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.052, 0.36)), carbonMat);
  diffuser.position.set(-0.74, 0.068, 0);
  diffuser.rotation.z = 0.28;
  bodyTilt.add(diffuser);
  [-0.12, -0.04, 0.04, 0.12].forEach((dz) => {
    const fin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.056, 0.01)), carbonMat);
    fin.position.set(-0.75, 0.068, dz);
    bodyTilt.add(fin);
  });

  // 2. Sculpted Monocoque Chassis & Nose Profile
  const chassisShape = new THREE.Shape();
  chassisShape.moveTo(0.92, 0.050);
  chassisShape.lineTo(0.60, 0.105);
  chassisShape.lineTo(0.32, 0.158);
  chassisShape.lineTo(0.16, 0.164);
  chassisShape.lineTo(0.02, 0.140);
  chassisShape.lineTo(-0.08, 0.225);
  chassisShape.lineTo(-0.14, 0.315);
  chassisShape.lineTo(-0.26, 0.295);
  chassisShape.lineTo(-0.56, 0.205);
  chassisShape.lineTo(-0.74, 0.145);
  chassisShape.lineTo(-0.76, 0.080);
  chassisShape.lineTo(-0.62, 0.044);
  chassisShape.lineTo(0.46, 0.044);
  chassisShape.closePath();

  const chassisGeo = trackGeo(
    new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 2,
    })
  );
  chassisGeo.translate(0, 0, -0.07);
  const chassisMesh = new THREE.Mesh(chassisGeo, primaryPaintMat);
  bodyTilt.add(chassisMesh);

  if (!isFerrari) {
    const rbNoseCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.048, 0.105)), accentMat);
    rbNoseCap.position.set(0.77, 0.080, 0);
    rbNoseCap.rotation.z = -0.17;
    bodyTilt.add(rbNoseCap);

    const rbAirboxCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.055, 0.125)), accentMat);
    rbAirboxCap.position.set(-0.15, 0.298, 0);
    rbAirboxCap.rotation.z = 0.08;
    bodyTilt.add(rbAirboxCap);
  } else {
    const ferrariNoseStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.36, 0.012, 0.068)),
      accentMat
    );
    ferrariNoseStripe.position.set(0.70, 0.102, 0);
    ferrariNoseStripe.rotation.z = -0.17;
    bodyTilt.add(ferrariNoseStripe);
  }

  const airboxIntake = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.048, 0.072)), carbonMat);
  airboxIntake.position.set(-0.10, 0.285, 0);
  bodyTilt.add(airboxIntake);

  const finShape = new THREE.Shape();
  finShape.moveTo(-0.18, 0.295);
  finShape.lineTo(-0.62, 0.270);
  finShape.lineTo(-0.70, 0.145);
  finShape.lineTo(-0.20, 0.185);
  finShape.closePath();
  const finGeo = trackGeo(new THREE.ExtrudeGeometry(finShape, { depth: 0.014, bevelEnabled: false }));
  finGeo.translate(0, 0, -0.007);
  const sharkFin = new THREE.Mesh(finGeo, primaryPaintMat);
  bodyTilt.add(sharkFin);

  const finDecalTex = trackTex(createF1FinDecalTexture(team, carNumber));
  const finDecalMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: finDecalTex,
      roughness: 0.35,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  [-0.009, 0.009].forEach((fz) => {
    const decal = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.42, 0.115)), finDecalMat);
    decal.position.set(-0.42, 0.232, fz);
    decal.rotation.y = fz > 0 ? 0 : Math.PI;
    bodyTilt.add(decal);
  });

  // 3. Sculpted Undercut Sidepods
  const podShape = new THREE.Shape();
  podShape.moveTo(0.24, 0.06);
  podShape.quadraticCurveTo(0.20, 0.25, -0.02, 0.255);
  podShape.quadraticCurveTo(-0.32, 0.23, -0.54, 0.11);
  podShape.lineTo(-0.54, 0.05);
  podShape.lineTo(0.24, 0.05);
  podShape.closePath();

  const sidepodDecalTex = trackTex(createF1SidepodDecalTexture(team));
  const sidepodDecalMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: sidepodDecalTex,
      roughness: 0.30,
      metalness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  [-1, 1].forEach((side) => {
    const pGeo = trackGeo(
      new THREE.ExtrudeGeometry(podShape, {
        depth: 0.095,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.012,
        bevelSegments: 2,
      })
    );
    pGeo.rotateX(Math.PI / 2);
    if (side < 0) pGeo.scale(1, 1, -1);
    const podMesh = new THREE.Mesh(pGeo, primaryPaintMat);
    podMesh.position.set(0, 0.155, 0);
    podMesh.rotation.z = -0.045;
    bodyTilt.add(podMesh);

    const inlet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.036, 0.066, 0.11)), carbonMat);
    inlet.position.set(0.235, 0.122, side * 0.165);
    bodyTilt.add(inlet);

    const sDecal = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.50, 0.072)), sidepodDecalMat);
    sDecal.position.set(-0.08, 0.112, side * 0.252);
    sDecal.rotation.y = side > 0 ? 0 : Math.PI;
    bodyTilt.add(sDecal);
  });

  // 4. Cockpit Well, Driver Helmet, Visor & Halo
  const cockpitRecess = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.035, 0.115)), carbonMat);
  cockpitRecess.position.set(0.03, 0.145, 0);
  bodyTilt.add(cockpitRecess);

  const helmet = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 20, 16)), helmetMat);
  helmet.scale.set(1.14, 0.96, 0.95);
  helmet.position.set(0.01, 0.205, 0);
  bodyTilt.add(helmet);

  const visor = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.058, 0.058, 0.024, 18, 1, true, -0.75, 1.5)),
    visorMat
  );
  visor.rotation.y = Math.PI / 2;
  visor.position.set(0.016, 0.208, 0);
  bodyTilt.add(visor);

  const haloCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.045, 0.235, -0.088),
    new THREE.Vector3(0.08, 0.262, -0.076),
    new THREE.Vector3(0.185, 0.255, 0),
    new THREE.Vector3(0.08, 0.262, 0.076),
    new THREE.Vector3(-0.045, 0.235, 0.088),
  ]);
  const haloRing = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(haloCurve, 26, 0.012, 8, false)), carbonMat);
  bodyTilt.add(haloRing);

  const haloStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.009, 0.011, 0.11, 8)), carbonMat);
  haloStem.position.set(0.205, 0.208, 0);
  haloStem.rotation.z = 0.36;
  bodyTilt.add(haloStem);

  // 5. Multi-Element Front Wing
  const fwMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.014, 0.72)), carbonMat);
  fwMain.position.set(0.88, 0.046, 0);
  bodyTilt.add(fwMain);

  const fwFlap1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.012, 0.69)), primaryPaintMat);
  fwFlap1.position.set(0.84, 0.064, 0);
  fwFlap1.rotation.z = 0.20;
  bodyTilt.add(fwFlap1);

  const fwFlap2 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.055, 0.010, 0.64)),
    isFerrari ? accentMat : secondaryTrimMat
  );
  fwFlap2.position.set(0.81, 0.082, 0);
  fwFlap2.rotation.z = 0.32;
  bodyTilt.add(fwFlap2);

  [-0.358, 0.358].forEach((ez) => {
    const endplate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.076, 0.014)), primaryPaintMat);
    endplate.position.set(0.87, 0.074, ez);
    bodyTilt.add(endplate);
    const tipAccent = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.022, 0.016)),
      isFerrari ? accentMat : secondaryTrimMat
    );
    tipAccent.position.set(0.86, 0.104, ez);
    bodyTilt.add(tipAccent);
  });

  // 6. Multi-Element Rear Wing & FIA Rain Light
  const beamWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.012, 0.34)), carbonMat);
  beamWing.position.set(-0.79, 0.145, 0);
  beamWing.rotation.z = 0.18;
  bodyTilt.add(beamWing);

  const rwMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.014, 0.44)), carbonMat);
  rwMain.position.set(-0.82, 0.275, 0);
  rwMain.rotation.z = 0.14;
  bodyTilt.add(rwMain);

  const rwDrs = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.082, 0.013, 0.44)),
    isFerrari ? accentMat : primaryPaintMat
  );
  rwDrs.position.set(-0.85, 0.312, 0);
  rwDrs.rotation.z = 0.42;
  bodyTilt.add(rwDrs);

  if (!isFerrari) {
    const rbWingBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.03, 0.015, 0.442)),
      secondaryTrimMat
    );
    rbWingBar.position.set(-0.86, 0.326, 0);
    rbWingBar.rotation.z = 0.42;
    bodyTilt.add(rbWingBar);
  }

  [-0.222, 0.222].forEach((rz) => {
    const rwPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.17, 0.21, 0.014)), primaryPaintMat);
    rwPlate.position.set(-0.82, 0.235, rz);
    bodyTilt.add(rwPlate);
    const rwEdge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.172, 0.036, 0.016)),
      secondaryTrimMat
    );
    rwEdge.position.set(-0.82, 0.322, rz);
    bodyTilt.add(rwEdge);
  });

  const swanNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.15, 0.018)), carbonMat);
  swanNeck.position.set(-0.76, 0.22, 0);
  swanNeck.rotation.z = 0.25;
  bodyTilt.add(swanNeck);

  const rainLightMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xff2218 }));
  const rainLight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.025, 0.032, 0.024)), rainLightMat);
  rainLight.position.set(-0.81, 0.095, 0);
  bodyTilt.add(rainLight);

  // 7. 4x Pirelli Slick Wheels + Suspension Wishbones + Carbon Brakes
  const wheels: F1CarRig['wheels'] = [];
  const wheelSpecs = [
    { x: 0.56, z: 0.305, r: 0.112, w: 0.106 },
    { x: 0.56, z: -0.305, r: 0.112, w: 0.106 },
    { x: -0.56, z: 0.315, r: 0.120, w: 0.146 },
    { x: -0.56, z: -0.315, r: 0.120, w: 0.146 },
  ];

  wheelSpecs.forEach((ws) => {
    const side = ws.z > 0 ? 1 : -1;
    const wg = new THREE.Group();
    wg.position.set(ws.x, ws.r, ws.z);

    const hw = ws.w * 0.5;
    const tireProfile = [
      new THREE.Vector2(ws.r * 0.58, -hw * 0.92),
      new THREE.Vector2(ws.r * 0.92, -hw),
      new THREE.Vector2(ws.r, -hw * 0.82),
      new THREE.Vector2(ws.r, hw * 0.82),
      new THREE.Vector2(ws.r * 0.92, hw),
      new THREE.Vector2(ws.r * 0.58, hw * 0.92),
    ];
    const tireGeo = trackGeo(new THREE.LatheGeometry(tireProfile, 28));
    tireGeo.rotateX(Math.PI / 2);
    const tireMesh = new THREE.Mesh(tireGeo, rubberMat);
    wg.add(tireMesh);

    const stripeRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(ws.r * 0.78, 0.007, 8, 28)),
      pirelliRingMat
    );
    stripeRing.position.z = side * (hw * 0.93);
    wg.add(stripeRing);

    const rimMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(ws.r * 0.59, ws.r * 0.59, ws.w * 0.94, 20)),
      rimMat
    );
    rimMesh.rotation.x = Math.PI / 2;
    wg.add(rimMesh);

    const lockNut = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.018, 0.018, ws.w * 0.98, 12)),
      secondaryTrimMat
    );
    lockNut.rotation.x = Math.PI / 2;
    wg.add(lockNut);

    const brakeGlow = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(ws.r * 0.42, 0.012, 8, 20)),
      brakeGlowMat
    );
    brakeGlow.position.z = -side * (hw * 0.55);
    wg.add(brakeGlow);

    root.add(wg);
    wheels.push({ group: wg, radius: ws.r });

    const spanZ = Math.abs(ws.z) - 0.08;
    [ws.r + 0.032, ws.r - 0.025].forEach((wy) => {
      [-0.04, 0.04].forEach((dx) => {
        const arm = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.007, 0.007, spanZ, 6)),
          carbonMat
        );
        arm.rotation.x = Math.PI / 2;
        arm.rotation.y = dx * 2.2 * side;
        arm.position.set(ws.x + dx * 0.5, wy, side * (0.08 + spanZ * 0.5));
        bodyTilt.add(arm);
      });
    });
  });

  return { root, bodyTilt, wheels, rainLightMat, disposables };
}
