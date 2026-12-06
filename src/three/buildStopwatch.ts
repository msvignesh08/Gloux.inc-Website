import * as THREE from 'three';
import {
  createCasebackEngravingTexture,
  createDialRadiumEmissiveTexture,
  createGenevaStripesTexture,
  createMatteBrushTexture,
  createPerlageTexture,
  createStopwatchDialTexture,
  createWatchContactShadowTexture,
} from './horologyTextures';
import {
  createChronoHandGeometry,
  createEscapeWheelGeometry,
  createSpiralSpringGeometry,
  createSpokedGearGeometry,
} from './horologyGeometry';

export interface WatchLayerEntry {
  group: THREE.Group;
  assembledZ: number;
  explodedZ: number;
  highlightMeshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>[];
  originalEmissives: THREE.Color[];
}

export interface StopwatchAssembly {
  masterRoot: THREE.Group;
  watchGroup: THREE.Group;
  contactShadowMesh: THREE.Mesh;
  contactShadowMat: THREE.MeshBasicMaterial;
  layers: Record<string, WatchLayerEntry>;
  sweepHandPivot: THREE.Group;
  subdialPivot: THREE.Group;
  balanceGroup: THREE.Group;
  hairspringMesh: THREE.Mesh;
  palletGroup: THREE.Group;
  escapeGroup: THREE.Group;
  fourthGroup: THREE.Group;
  thirdGroup: THREE.Group;
  centerWheelGroup: THREE.Group;
  barrelGroup: THREE.Group;
  movableCrown: THREE.Group;
  movablePusher: THREE.Mesh;
  lumeGlowLight: THREE.PointLight;
  materializationClipPlane: THREE.Plane;
  dispose: () => void;
}

export function buildStopwatchAssembly(scene: THREE.Scene): StopwatchAssembly {
  const dialTexture = createStopwatchDialTexture();
  const dialRadiumTexture = createDialRadiumEmissiveTexture();
  const genevaTexture = createGenevaStripesTexture();
  const perlageTexture = createPerlageTexture();
  const matteBrushTex = createMatteBrushTexture();
  const casebackTexture = createCasebackEngravingTexture();
  const shadowTex = createWatchContactShadowTexture();

  const polishedSilverMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef2f6'),
    metalness: 0.96,
    roughness: 0.10,
    roughnessMap: matteBrushTex,
    bumpMap: matteBrushTex,
    bumpScale: 0.0007,
    clearcoat: 0.35,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.58,
    side: THREE.DoubleSide,
  });

  const brushedSilverMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cfd5de'),
    metalness: 0.92,
    roughness: 0.24,
    roughnessMap: matteBrushTex,
    bumpMap: matteBrushTex,
    bumpScale: 0.0018,
    anisotropy: 0.6,
    clearcoat: 0.12,
    envMapIntensity: 1.25,
    side: THREE.DoubleSide,
  });

  const rhodiumBridgeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8cdd6'),
    map: genevaTexture,
    roughnessMap: genevaTexture,
    metalness: 0.84,
    roughness: 0.26,
    clearcoat: 0.08,
    envMapIntensity: 1.12,
  });

  const perlageMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b6bcc7'),
    map: perlageTexture,
    roughnessMap: perlageTexture,
    bumpMap: perlageTexture,
    bumpScale: 0.0022,
    metalness: 0.86,
    roughness: 0.28,
    envMapIntensity: 1.05,
  });

  const recessMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#5a6270'),
    map: perlageTexture,
    metalness: 0.78,
    roughness: 0.44,
    envMapIntensity: 0.72,
  });

  const caseGasketMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#191b20'),
    roughness: 0.86,
    metalness: 0.05,
  });

  const horologicalBrassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cfa54f'),
    metalness: 0.86,
    roughness: 0.26,
    roughnessMap: matteBrushTex,
    bumpMap: matteBrushTex,
    bumpScale: 0.0016,
    clearcoat: 0.08,
    envMapIntensity: 1.15,
  });

  const temperedSteelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b4bac4'),
    metalness: 0.90,
    roughness: 0.22,
    roughnessMap: matteBrushTex,
    envMapIntensity: 1.20,
  });

  const bluedSteelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1f427a'),
    metalness: 0.82,
    roughness: 0.22,
    clearcoat: 0.25,
    envMapIntensity: 1.08,
  });

  const rubyJewelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#a41945'),
    emissive: new THREE.Color('#22030c'),
    emissiveIntensity: 0.18,
    metalness: 0.06,
    roughness: 0.24,
    transmission: 0.35,
    ior: 1.77,
  });

  const radiumLumeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8e6b4'),
    emissive: new THREE.Color('#8cf784'),
    emissiveIntensity: 1.55,
    roughness: 0.42,
    metalness: 0.04,
  });

  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTexture,
    emissive: new THREE.Color('#90f688'),
    emissiveMap: dialRadiumTexture,
    emissiveIntensity: 1.05,
    roughness: 0.88,
    metalness: 0.0,
    bumpMap: matteBrushTex,
    bumpScale: 0.0016,
  });

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef5fc'),
    metalness: 0.04,
    roughness: 0.05,
    transparent: true,
    opacity: 0.14,
    ior: 1.54,
    reflectivity: 0.78,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    iridescence: 0.55,
    iridescenceIOR: 1.38,
    iridescenceThicknessRange: [140, 420],
    envMapIntensity: 1.55,
    depthWrite: false,
  });

  // Optical Fresnel edge-diffraction shader on the sapphire crystal dome rim
  const crystalDiffractionMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    clipping: true,
    uniforms: {},
    vertexShader: `
      #include <clipping_planes_pars_vertex>
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }
    `,
    fragmentShader: `
      #include <clipping_planes_pars_fragment>
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        #include <clipping_planes_fragment>
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(N, V)), 3.4);
        float angle = atan(vLocalPos.z, vLocalPos.x);
        float phase = angle * 2.0 + vLocalPos.y * 1.4;
        vec3 warmPrism = vec3(1.0, 0.80, 0.48);
        vec3 cyanPrism = vec3(0.45, 0.86, 1.0);
        vec3 violetPrism = vec3(0.76, 0.68, 1.0);
        float m1 = 0.5 + 0.5 * sin(phase);
        float m2 = 0.5 + 0.5 * cos(phase * 1.3 + 1.1);
        vec3 spec = mix(cyanPrism, warmPrism, m1);
        spec = mix(spec, violetPrism, m2 * 0.35);
        float alpha = smoothstep(0.18, 0.92, fresnel) * 0.38;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(spec, alpha);
      }
    `,
  });

  const casebackMat = new THREE.MeshStandardMaterial({
    map: casebackTexture,
    roughness: 0.28,
    metalness: 0.88,
    bumpMap: matteBrushTex,
    bumpScale: 0.0018,
    envMapIntensity: 1.18,
  });

  const materializationClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 3.0);
  const clippableMaterials: THREE.Material[] = [
    polishedSilverMat,
    brushedSilverMat,
    rhodiumBridgeMat,
    perlageMat,
    recessMat,
    caseGasketMat,
    horologicalBrassMat,
    temperedSteelMat,
    bluedSteelMat,
    rubyJewelMat,
    radiumLumeMat,
    dialMat,
    casebackMat,
    crystalMat,
    crystalDiffractionMat,
  ];
  clippableMaterials.forEach((m) => {
    m.clippingPlanes = [materializationClipPlane];
    m.clipShadows = true;
  });

  const masterRoot = new THREE.Group();
  scene.add(masterRoot);

  const watchGroup = new THREE.Group();
  masterRoot.add(watchGroup);

  const tableGroup = new THREE.Group();
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const contactShadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 4.6),
    contactShadowMat
  );
  contactShadowMesh.rotation.x = -Math.PI / 2;
  contactShadowMesh.position.set(0, -1.72, 0);
  tableGroup.add(contactShadowMesh);
  masterRoot.add(tableGroup);

  const CASE_RADIUS = 1.48;
  const layers: Record<string, WatchLayerEntry> = {};

  const registerLayer = (
    name: string,
    group: THREE.Group,
    assembledZ: number,
    explodedZ: number,
    highlightMeshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>[] = []
  ) => {
    group.position.z = assembledZ;
    if (name !== 'crystal') {
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    }
    watchGroup.add(group);
    layers[name] = {
      group,
      assembledZ,
      explodedZ,
      highlightMeshes,
      originalEmissives: highlightMeshes.map((m) =>
        m.material && m.material.emissive ? m.material.emissive.clone() : new THREE.Color(0, 0, 0)
      ),
    };
    return group;
  };

  // LAYER 1: Domed Protective Crystal + Edge Diffraction Rim
  const crystalGroup = new THREE.Group();
  const crystalSphere = new THREE.SphereGeometry(CASE_RADIUS * 1.62, 64, 32, 0, Math.PI * 2, 0, 0.62);
  const crystalMesh = new THREE.Mesh(crystalSphere, crystalMat);
  crystalMesh.rotation.x = Math.PI / 2;
  crystalMesh.position.z = -CASE_RADIUS * 1.32;
  crystalGroup.add(crystalMesh);

  const crystalDiffractionMesh = new THREE.Mesh(crystalSphere, crystalDiffractionMat);
  crystalDiffractionMesh.rotation.x = Math.PI / 2;
  crystalDiffractionMesh.position.z = -CASE_RADIUS * 1.318;
  crystalGroup.add(crystalDiffractionMesh);
  registerLayer('crystal', crystalGroup, 0.25, 2.35);

  // LAYER 2: Outer Matte Stepped Bezel & Rehaut
  const bezelGroup = new THREE.Group();
  const bezelTorus = new THREE.Mesh(
    new THREE.TorusGeometry(CASE_RADIUS * 0.965, 0.085, 32, 96),
    polishedSilverMat
  );
  bezelGroup.add(bezelTorus);
  const bezelStepRing = new THREE.Mesh(
    new THREE.TorusGeometry(CASE_RADIUS * 0.915, 0.028, 20, 96),
    brushedSilverMat
  );
  bezelStepRing.position.z = 0.032;
  bezelGroup.add(bezelStepRing);
  const innerRehaut = new THREE.Mesh(
    new THREE.CylinderGeometry(CASE_RADIUS * 0.915, CASE_RADIUS * 0.895, 0.075, 72, 1, true),
    brushedSilverMat
  );
  innerRehaut.rotation.x = Math.PI / 2;
  innerRehaut.position.z = -0.025;
  bezelGroup.add(innerRehaut);
  registerLayer('bezel', bezelGroup, 0.21, 1.92);

  // LAYER 3: Sculpted Chronograph Sweep & Subdial Hands with Radium Lume
  const handsGroup = new THREE.Group();
  const sweepHandPivot = new THREE.Group();
  const sweepNeedle = new THREE.Mesh(
    createChronoHandGeometry(1.18, 0.34, 0.015, 0.0035, 0.008),
    bluedSteelMat
  );
  sweepNeedle.position.z = 0.008;
  sweepHandPivot.add(sweepNeedle);

  const sweepLumeStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.013, 0.62, 0.005),
    radiumLumeMat
  );
  sweepLumeStrip.position.set(0, 0.54, 0.014);
  sweepHandPivot.add(sweepLumeStrip);

  const sweepLumeTip = new THREE.Mesh(
    createChronoHandGeometry(0.16, 0.02, 0.017, 0.003, 0.005),
    radiumLumeMat
  );
  sweepLumeTip.position.set(0, 0.96, 0.014);
  sweepHandPivot.add(sweepLumeTip);

  const sweepCollet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.064, 0.022, 24),
    temperedSteelMat
  );
  sweepCollet.rotation.x = Math.PI / 2;
  sweepHandPivot.add(sweepCollet);

  const sweepCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.030, 24),
    bluedSteelMat
  );
  sweepCap.rotation.x = Math.PI / 2;
  sweepHandPivot.add(sweepCap);
  handsGroup.add(sweepHandPivot);

  const subdialPivot = new THREE.Group();
  subdialPivot.position.set(0, CASE_RADIUS * 0.90 * 0.345, 0.006);
  const subNeedle = new THREE.Mesh(
    createChronoHandGeometry(0.27, 0.085, 0.012, 0.003, 0.006),
    bluedSteelMat
  );
  subNeedle.position.z = 0.005;
  subdialPivot.add(subNeedle);

  const subLumeInlay = new THREE.Mesh(
    new THREE.BoxGeometry(0.009, 0.16, 0.004),
    radiumLumeMat
  );
  subLumeInlay.position.set(0, 0.15, 0.010);
  subdialPivot.add(subLumeInlay);

  const subCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.036, 0.022, 20),
    temperedSteelMat
  );
  subCap.rotation.x = Math.PI / 2;
  subdialPivot.add(subCap);
  handsGroup.add(subdialPivot);

  const lumeGlowLight = new THREE.PointLight(0x8cf784, 0.0, 1.85, 2.0);
  lumeGlowLight.position.set(0, 0.15, 0.42);
  watchGroup.add(lumeGlowLight);

  registerLayer('hands', handsGroup, 0.175, 1.54);

  // LAYER 4: Eggshell Dial Plate & Physical Subdial Ring
  const dialGroup = new THREE.Group();
  const dialDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(CASE_RADIUS * 0.905, CASE_RADIUS * 0.905, 0.022, 80),
    dialMat
  );
  dialDisc.rotation.x = Math.PI / 2;
  dialDisc.rotation.y = Math.PI / 2;
  dialGroup.add(dialDisc);

  const subdialBezel = new THREE.Mesh(
    new THREE.TorusGeometry(CASE_RADIUS * 0.90 * 0.245, 0.008, 12, 56),
    brushedSilverMat
  );
  subdialBezel.position.set(0, CASE_RADIUS * 0.90 * 0.345, 0.012);
  dialGroup.add(subdialBezel);

  const dialCenterCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.055, 0.026, 24),
    horologicalBrassMat
  );
  dialCenterCollar.rotation.x = Math.PI / 2;
  dialGroup.add(dialCenterCollar);
  registerLayer('dial', dialGroup, 0.145, 1.16);

  // LAYER 5: Upper Movement Bridge, Slotted Screws & Ruby Jewels
  const bridgeGroup = new THREE.Group();
  const bridgeShape = new THREE.Shape();
  bridgeShape.moveTo(-0.55, 0.85);
  bridgeShape.quadraticCurveTo(0.0, 1.05, 0.55, 0.85);
  bridgeShape.quadraticCurveTo(0.75, 0.25, 0.42, -0.35);
  bridgeShape.quadraticCurveTo(0.25, -0.85, -0.32, -0.82);
  bridgeShape.quadraticCurveTo(-0.68, -0.35, -0.55, 0.85);

  const bridgeGeom = new THREE.ExtrudeGeometry(bridgeShape, {
    depth: 0.034,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  const bridgeMesh = new THREE.Mesh(bridgeGeom, rhodiumBridgeMat);
  bridgeGroup.add(bridgeMesh);

  const jewelPositions = [
    [0, 0.52],
    [0, 0.04],
    [-0.18, -0.26],
    [0.14, -0.48],
    [0, -0.82],
  ];
  jewelPositions.forEach(([jx, jy], jIdx) => {
    const chaton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.054, 0.016, 24),
      horologicalBrassMat
    );
    chaton.rotation.x = Math.PI / 2;
    chaton.position.set(jx, jy, 0.032);
    bridgeGroup.add(chaton);

    const ruby = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.019, 20),
      rubyJewelMat
    );
    ruby.rotation.x = Math.PI / 2;
    ruby.position.set(jx, jy, 0.034);
    bridgeGroup.add(ruby);

    if (jIdx === jewelPositions.length - 1) {
      const shockRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.007, 10, 28, Math.PI * 1.65),
        horologicalBrassMat
      );
      shockRing.position.set(jx, jy, 0.039);
      shockRing.rotation.z = 0.5;
      bridgeGroup.add(shockRing);
    }
  });

  const screwPositions = [
    [-0.42, 0.72, 0.4],
    [0.42, 0.70, 1.1],
    [0.34, -0.22, -0.6],
    [-0.38, -0.58, 0.8],
  ];
  screwPositions.forEach(([sx, sy, rot]) => {
    const screwHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.014, 20),
      bluedSteelMat
    );
    screwHead.rotation.x = Math.PI / 2;
    screwHead.position.set(sx, sy, 0.038);
    bridgeGroup.add(screwHead);

    const screwSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.072, 0.009, 0.006),
      temperedSteelMat
    );
    screwSlot.position.set(sx, sy, 0.044);
    screwSlot.rotation.z = rot;
    bridgeGroup.add(screwSlot);
  });
  registerLayer('bridge', bridgeGroup, 0.09, 0.78);

  // LAYER 6: Balance Wheel
  const balanceGroup = new THREE.Group();
  balanceGroup.position.set(0, -0.82, 0.045);
  const balanceRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.022, 16, 64),
    horologicalBrassMat
  );
  balanceGroup.add(balanceRim);
  for (let s = 0; s < 3; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.62, 0.016), horologicalBrassMat);
    spoke.rotation.z = (s * Math.PI) / 3;
    balanceGroup.add(spoke);
  }
  for (let t = 0; t < 12; t++) {
    const a = (t / 12) * Math.PI * 2;
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.032, 10), horologicalBrassMat);
    screw.position.set(Math.cos(a) * 0.345, Math.sin(a) * 0.345, 0);
    screw.rotation.z = a + Math.PI / 2;
    balanceGroup.add(screw);
  }
  const balanceStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 16), temperedSteelMat);
  balanceStaff.rotation.x = Math.PI / 2;
  balanceGroup.add(balanceStaff);
  registerLayer('balanceWheel', balanceGroup, 0.045, 0.44, [balanceRim]);

  // LAYER 7: Hairspring
  const hairspringGroup = new THREE.Group();
  hairspringGroup.position.set(0, -0.82, 0.025);
  const hairspringMesh = new THREE.Mesh(
    createSpiralSpringGeometry(6.2, 0.035, 0.195, 0.018, 0.005),
    bluedSteelMat
  );
  hairspringGroup.add(hairspringMesh);
  registerLayer('hairspring', hairspringGroup, 0.025, 0.22, [hairspringMesh]);

  // LAYER 8: Lever / Pallet Fork
  const palletGroup = new THREE.Group();
  palletGroup.position.set(0, -0.60, 0.01);
  const palletArm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.24, 0.016), temperedSteelMat);
  palletArm.position.y = -0.05;
  palletGroup.add(palletArm);
  const palletYoke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.016), temperedSteelMat);
  palletYoke.position.y = 0.06;
  palletGroup.add(palletYoke);
  [-0.095, 0.095].forEach((px, idx) => {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.048, 0.02), rubyJewelMat);
    stone.position.set(px, 0.08, 0);
    stone.rotation.z = idx === 0 ? 0.28 : -0.28;
    palletGroup.add(stone);
  });
  registerLayer('palletFork', palletGroup, 0.01, -0.02, [palletArm, palletYoke]);

  // LAYER 9: Escape Wheel
  const escapeGroup = new THREE.Group();
  escapeGroup.position.set(0.06, -0.44, -0.005);
  const escapeMesh = new THREE.Mesh(createEscapeWheelGeometry(0.21, 15, 0.018), temperedSteelMat);
  escapeGroup.add(escapeMesh);
  registerLayer('escapeWheel', escapeGroup, -0.005, -0.26, [escapeMesh]);

  // LAYER 10: Fourth Wheel
  const fourthGroup = new THREE.Group();
  fourthGroup.position.set(-0.08, -0.21, -0.02);
  const fourthMesh = new THREE.Mesh(
    createSpokedGearGeometry({ pitchRadius: 0.25, teeth: 48, spokes: 5, thickness: 0.022 }),
    horologicalBrassMat
  );
  fourthGroup.add(fourthMesh);
  const fourthPinion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.048, 16),
    temperedSteelMat
  );
  fourthPinion.rotation.x = Math.PI / 2;
  fourthGroup.add(fourthPinion);
  registerLayer('fourthWheel', fourthGroup, -0.02, -0.52, [fourthMesh]);

  // LAYER 11: Third Wheel
  const thirdGroup = new THREE.Group();
  thirdGroup.position.set(0.08, 0.03, -0.035);
  const thirdMesh = new THREE.Mesh(
    createSpokedGearGeometry({ pitchRadius: 0.26, teeth: 52, spokes: 5, thickness: 0.024 }),
    horologicalBrassMat
  );
  thirdGroup.add(thirdMesh);
  const thirdPinion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.052, 16),
    temperedSteelMat
  );
  thirdPinion.rotation.x = Math.PI / 2;
  thirdGroup.add(thirdPinion);
  registerLayer('thirdWheel', thirdGroup, -0.035, -0.78, [thirdMesh]);

  // LAYER 12: Center Wheel
  const centerWheelGroup = new THREE.Group();
  centerWheelGroup.position.set(-0.04, 0.29, -0.05);
  const centerWheelMesh = new THREE.Mesh(
    createSpokedGearGeometry({ pitchRadius: 0.29, teeth: 56, spokes: 5, thickness: 0.026 }),
    horologicalBrassMat
  );
  centerWheelGroup.add(centerWheelMesh);
  const centerPinion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.064, 0.064, 0.056, 18),
    temperedSteelMat
  );
  centerPinion.rotation.x = Math.PI / 2;
  centerWheelGroup.add(centerPinion);
  registerLayer('centerWheel', centerWheelGroup, -0.05, -1.04, [centerWheelMesh]);

  // LAYER 13: Coiled Blued-Steel Mainspring
  const mainspringGroup = new THREE.Group();
  mainspringGroup.position.set(0, 0.66, -0.068);
  const mainspringCoil = new THREE.Mesh(
    createSpiralSpringGeometry(7.5, 0.07, 0.35, 0.048, 0.011),
    bluedSteelMat
  );
  mainspringGroup.add(mainspringCoil);
  registerLayer('mainspring', mainspringGroup, -0.068, -1.32, [mainspringCoil]);

  // LAYER 14: Mainspring Barrel
  const barrelGroup = new THREE.Group();
  barrelGroup.position.set(0, 0.66, -0.088);
  const barrelGear = new THREE.Mesh(
    createSpokedGearGeometry({
      pitchRadius: 0.43,
      teeth: 76,
      spokes: 0,
      thickness: 0.068,
      boreRadius: 0.055,
    }),
    horologicalBrassMat
  );
  barrelGroup.add(barrelGear);
  const barrelArbor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.11, 24),
    temperedSteelMat
  );
  barrelArbor.rotation.x = Math.PI / 2;
  barrelGroup.add(barrelArbor);
  registerLayer('mainspringBarrel', barrelGroup, -0.088, -1.62, [barrelGear]);

  // LAYER 15: Internal Shell, Perlage Mainplate, Column Wheel & Chrome Case
  const chassisGroup = new THREE.Group();

  const mainplate = new THREE.Mesh(
    new THREE.CylinderGeometry(CASE_RADIUS * 0.855, CASE_RADIUS * 0.855, 0.044, 72),
    perlageMat
  );
  mainplate.rotation.x = Math.PI / 2;
  mainplate.position.z = 0.012;
  chassisGroup.add(mainplate);

  const milledRecesses: Array<[number, number, number, number]> = [
    [0, 0.66, 0.455, 0.024],
    [-0.04, 0.29, 0.315, 0.026],
    [0.08, 0.03, 0.28, 0.028],
    [-0.08, -0.21, 0.27, 0.029],
    [0, -0.82, 0.355, 0.030],
  ];
  milledRecesses.forEach(([rx, ry, rr, rz]) => {
    const pocket = new THREE.Mesh(
      new THREE.CylinderGeometry(rr, rr, 0.016, 48),
      recessMat
    );
    pocket.rotation.x = Math.PI / 2;
    pocket.position.set(rx, ry, rz);
    chassisGroup.add(pocket);

    const pocketRim = new THREE.Mesh(
      new THREE.TorusGeometry(rr, 0.005, 8, 48),
      temperedSteelMat
    );
    pocketRim.position.set(rx, ry, rz + 0.007);
    chassisGroup.add(pocketRim);
  });

  const brassSpacerRing = new THREE.Mesh(
    new THREE.TorusGeometry(CASE_RADIUS * 0.868, 0.032, 18, 84),
    horologicalBrassMat
  );
  brassSpacerRing.position.z = 0.036;
  chassisGroup.add(brassSpacerRing);

  [-1, 1].forEach((sideSign) => {
    const clampX = sideSign * (CASE_RADIUS * 0.855);
    const clampTab = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.068, 0.016),
      temperedSteelMat
    );
    clampTab.position.set(clampX, 0, 0.068);
    chassisGroup.add(clampTab);

    const clampScrew = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.018, 16),
      bluedSteelMat
    );
    clampScrew.rotation.x = Math.PI / 2;
    clampScrew.position.set(clampX - sideSign * 0.02, 0, 0.075);
    chassisGroup.add(clampScrew);
  });

  const columnWheelGroup = new THREE.Group();
  columnWheelGroup.position.set(0.42, 0.34, 0.052);
  const cwBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.112, 0.022, 24),
    temperedSteelMat
  );
  cwBase.rotation.x = Math.PI / 2;
  columnWheelGroup.add(cwBase);

  for (let pIdx = 0; pIdx < 8; pIdx++) {
    const pa = (pIdx / 8) * Math.PI * 2;
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.016, 0.048, 10),
      temperedSteelMat
    );
    pillar.rotation.x = Math.PI / 2;
    pillar.position.set(Math.cos(pa) * 0.074, Math.sin(pa) * 0.074, 0.024);
    columnWheelGroup.add(pillar);
  }
  const cwScrew = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.028, 16),
    bluedSteelMat
  );
  cwScrew.rotation.x = Math.PI / 2;
  cwScrew.position.z = 0.022;
  columnWheelGroup.add(cwScrew);
  chassisGroup.add(columnWheelGroup);

  const heartCam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.074, 0.024, 18),
    temperedSteelMat
  );
  heartCam.rotation.x = Math.PI / 2;
  heartCam.position.set(0, 0, 0.048);
  chassisGroup.add(heartCam);

  const flybackLever = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.036, 0.014),
    temperedSteelMat
  );
  flybackLever.position.set(-0.24, 0.24, 0.056);
  flybackLever.rotation.z = -0.68;
  chassisGroup.add(flybackLever);

  const internalStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.56, 16),
    temperedSteelMat
  );
  internalStem.position.set(0, CASE_RADIUS - 0.28, 0.02);
  chassisGroup.add(internalStem);

  const slidingClutch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.11, 16),
    temperedSteelMat
  );
  slidingClutch.position.set(0, CASE_RADIUS - 0.42, 0.02);
  chassisGroup.add(slidingClutch);

  const pusherAngleRad = THREE.MathUtils.degToRad(42);
  const internalPlunger = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.46, 14),
    temperedSteelMat
  );
  internalPlunger.position.set(
    -Math.sin(pusherAngleRad) * (CASE_RADIUS - 0.24),
    Math.cos(pusherAngleRad) * (CASE_RADIUS - 0.24),
    0.02
  );
  internalPlunger.rotation.z = pusherAngleRad;
  chassisGroup.add(internalPlunger);

  const caseProfilePoints = [
    new THREE.Vector2(CASE_RADIUS * 0.855, 0.04),
    new THREE.Vector2(CASE_RADIUS * 0.885, 0.08),
    new THREE.Vector2(CASE_RADIUS * 0.895, 0.16),
    new THREE.Vector2(CASE_RADIUS * 0.905, 0.26),
    new THREE.Vector2(CASE_RADIUS * 0.975, 0.26),
    new THREE.Vector2(CASE_RADIUS * 1.015, 0.18),
    new THREE.Vector2(CASE_RADIUS * 1.022, -0.05),
    new THREE.Vector2(CASE_RADIUS * 0.985, -0.14),
    new THREE.Vector2(CASE_RADIUS * 0.90, -0.21),
    new THREE.Vector2(0.0, -0.22),
  ];
  const caseBand = new THREE.Mesh(
    new THREE.LatheGeometry(caseProfilePoints, 84),
    polishedSilverMat
  );
  caseBand.rotation.x = Math.PI / 2;
  caseBand.position.z = 0.01;
  chassisGroup.add(caseBand);

  [0.08, 0.115, 0.15].forEach((tz) => {
    const threadRing = new THREE.Mesh(
      new THREE.TorusGeometry(CASE_RADIUS * 0.89, 0.005, 8, 72),
      brushedSilverMat
    );
    threadRing.position.z = tz;
    chassisGroup.add(threadRing);
  });

  const gasketRing = new THREE.Mesh(
    new THREE.TorusGeometry(CASE_RADIUS * 0.882, 0.011, 12, 72),
    caseGasketMat
  );
  gasketRing.position.z = 0.175;
  chassisGroup.add(gasketRing);

  const sideGrooveRing = new THREE.Mesh(
    new THREE.CylinderGeometry(CASE_RADIUS * 1.025, CASE_RADIUS * 1.025, 0.10, 84, 1, true),
    brushedSilverMat
  );
  sideGrooveRing.rotation.x = Math.PI / 2;
  sideGrooveRing.position.z = 0.05;
  chassisGroup.add(sideGrooveRing);

  const casebackMedallion = new THREE.Mesh(
    new THREE.CircleGeometry(CASE_RADIUS * 0.87, 72),
    casebackMat
  );
  casebackMedallion.rotation.y = Math.PI;
  casebackMedallion.position.z = -0.214;
  chassisGroup.add(casebackMedallion);

  const casebackLip = new THREE.Mesh(
    new THREE.TorusGeometry(CASE_RADIUS * 0.91, 0.015, 16, 84),
    brushedSilverMat
  );
  casebackLip.position.z = -0.196;
  chassisGroup.add(casebackLip);

  const crownAssembly = new THREE.Group();
  crownAssembly.position.set(0, CASE_RADIUS, 0.02);

  const stemCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.108, 0.135, 0.17, 28),
    polishedSilverMat
  );
  stemCollar.position.y = 0.08;
  crownAssembly.add(stemCollar);

  [-0.145, 0.145].forEach((bx) => {
    const bowCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.056, 0.13, 20),
      brushedSilverMat
    );
    bowCollar.rotation.z = Math.PI / 2;
    bowCollar.position.set(bx, 0.08, 0);
    crownAssembly.add(bowCollar);
  });

  const movableCrown = new THREE.Group();
  movableCrown.position.y = 0.25;
  const crownProfile = [
    new THREE.Vector2(0.0, 0.13),
    new THREE.Vector2(0.17, 0.125),
    new THREE.Vector2(0.215, 0.095),
    new THREE.Vector2(0.215, -0.085),
    new THREE.Vector2(0.185, -0.115),
    new THREE.Vector2(0.105, -0.12),
    new THREE.Vector2(0.0, -0.12),
  ];
  const crownDrum = new THREE.Mesh(
    new THREE.LatheGeometry(crownProfile, 40),
    polishedSilverMat
  );
  movableCrown.add(crownDrum);

  for (let k = 0; k < 32; k++) {
    const ka = (k / 32) * Math.PI * 2;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.175, 0.02),
      brushedSilverMat
    );
    rib.position.set(Math.cos(ka) * 0.216, 0.005, Math.sin(ka) * 0.216);
    rib.rotation.y = -ka;
    movableCrown.add(rib);
  }
  crownAssembly.add(movableCrown);

  const bowCurvePoints: THREE.Vector3[] = [];
  for (let b = 0; b <= 44; b++) {
    const t = (b / 44) * Math.PI * 1.76 - Math.PI * 0.38;
    const bx = Math.cos(t) * 0.41;
    const by = 0.33 + Math.sin(t) * 0.27;
    bowCurvePoints.push(new THREE.Vector3(bx, by, 0));
  }
  const bowCurve = new THREE.CatmullRomCurve3(bowCurvePoints);
  const bowMesh = new THREE.Mesh(
    new THREE.TubeGeometry(bowCurve, 48, 0.052, 18, false),
    polishedSilverMat
  );
  crownAssembly.add(bowMesh);
  chassisGroup.add(crownAssembly);

  const pusherAssembly = new THREE.Group();
  const pusherAngle = THREE.MathUtils.degToRad(42);
  pusherAssembly.position.set(
    -Math.sin(pusherAngle) * CASE_RADIUS,
    Math.cos(pusherAngle) * CASE_RADIUS,
    0.02
  );
  pusherAssembly.rotation.z = pusherAngle;

  const pusherCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.118, 0.12, 24),
    brushedSilverMat
  );
  pusherCollar.position.y = 0.05;
  pusherAssembly.add(pusherCollar);

  const pusherProfile = [
    new THREE.Vector2(0.0, 0.068),
    new THREE.Vector2(0.105, 0.078),
    new THREE.Vector2(0.138, 0.066),
    new THREE.Vector2(0.138, 0.02),
    new THREE.Vector2(0.122, 0.01),
    new THREE.Vector2(0.138, 0.0),
    new THREE.Vector2(0.138, -0.075),
    new THREE.Vector2(0.088, -0.085),
    new THREE.Vector2(0.0, -0.085),
  ];
  const movablePusher = new THREE.Mesh(
    new THREE.LatheGeometry(pusherProfile, 32),
    polishedSilverMat
  );
  movablePusher.position.y = 0.17;
  pusherAssembly.add(movablePusher);
  chassisGroup.add(pusherAssembly);

  registerLayer('chassis', chassisGroup, -0.11, -1.96);

  const dispose = () => {
    masterRoot.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.geometry) {
        mesh.geometry.dispose();
      }
    });
    clippableMaterials.forEach((m) => m.dispose());
    contactShadowMat.dispose();
    shadowTex.dispose();
    dialTexture.dispose();
    dialRadiumTexture.dispose();
    genevaTexture.dispose();
    perlageTexture.dispose();
    matteBrushTex.dispose();
    casebackTexture.dispose();
  };

  return {
    masterRoot,
    watchGroup,
    contactShadowMesh,
    contactShadowMat,
    layers,
    sweepHandPivot,
    subdialPivot,
    balanceGroup,
    hairspringMesh,
    palletGroup,
    escapeGroup,
    fourthGroup,
    thirdGroup,
    centerWheelGroup,
    barrelGroup,
    movableCrown,
    movablePusher,
    lumeGlowLight,
    materializationClipPlane,
    dispose,
  };
}
