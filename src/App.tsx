/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronDown } from 'lucide-react';
import { MOVEMENT_ANNOTATIONS, SCENE_CHAPTERS } from './constants/horology';
import { ATELIER_FRAGMENT_SHADER, ATELIER_VERTEX_SHADER } from './three/harborShader';
import { createStudioEnvironment } from './three/horologyTextures';
import { buildF1Car, createF1ContactShadowTexture, F1_CARS_CONFIG } from './three/f1Cars';
import { buildStopwatchAssembly } from './three/buildStopwatch';
import { EngineeringBlueprintSheet } from './components/EngineeringBlueprintSheet';
import { AccordionSection, SideAccordionMenu } from './components/SideAccordionMenu';
import { AtelierModals } from './components/AtelierModals';
import { EditorialSections } from './components/EditorialSections';
import { DpdpCookieConsent } from './components/DpdpCookieConsent';
import {
  clearDpdpConsent,
  DpdpConsentRecord,
  loadEncryptedDpdpConsent,
  saveEncryptedDpdpConsent,
} from './utils/cryptoSecurity';

export default function App() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const annotationCardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const stateRef = useRef<{
    progress: number;
    targetProgress: number;
    mouseX: number;
    mouseY: number;
    targetMouseX: number;
    targetMouseY: number;
    dragRotX: number;
    dragRotY: number;
    targetDragRotX: number;
    targetDragRotY: number;
    isDragging: boolean;
    lastDragX: number;
    lastDragY: number;
    sideProfileActive: boolean;
    chronoRunning: boolean;
    chronoElapsed: number;
    crownPress: number;
    crownPressTarget: number;
    pusherPress: number;
    pusherPressTarget: number;
    highlightedPart: string | null;
  }>({
    progress: 0,
    targetProgress: 0,
    mouseX: 0.5,
    mouseY: 0.5,
    targetMouseX: 0.5,
    targetMouseY: 0.5,
    dragRotX: 0,
    dragRotY: 0,
    targetDragRotX: 0,
    targetDragRotY: 0,
    isDragging: false,
    lastDragX: 0,
    lastDragY: 0,
    sideProfileActive: false,
    chronoRunning: true,
    chronoElapsed: 18.2,
    crownPress: 0,
    crownPressTarget: 0,
    pusherPress: 0,
    pusherPressTarget: 0,
    highlightedPart: null,
  });

  const [isLoaded, setIsLoaded] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeScene, setActiveScene] = useState(1);
  const [chronoRunning, setChronoRunning] = useState(true);
  const [chronoDisplay, setChronoDisplay] = useState('00:18.2');
  const [sideViewMode, setSideViewMode] = useState(false);
  const [highlightedPart, setHighlightedPart] = useState<string | null>(null);
  const [calloutCoords, setCalloutCoords] = useState<Record<string, { x: number; y: number }>>({});
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<AccordionSection>('chapters');
  const [appointmentOpen, setAppointmentOpen] = useState(false);

  // DPDP Act 2023 & AES-256-GCM Encrypted Cookie Consent State
  const [dpdpBannerOpen, setDpdpBannerOpen] = useState(false);
  const [dpdpModalOpen, setDpdpModalOpen] = useState(false);
  const [dpdpConsent, setDpdpConsent] = useState<DpdpConsentRecord | null>(null);

  useEffect(() => {
    let mounted = true;
    loadEncryptedDpdpConsent().then((record) => {
      if (!mounted) return;
      if (record && record.dpdpAccepted) {
        setDpdpConsent(record);
        setDpdpBannerOpen(false);
      } else {
        setDpdpBannerOpen(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persistConsent = useCallback(async (preferences: boolean) => {
    const nextRecord: DpdpConsentRecord = {
      essential: true,
      preferences,
      dpdpAccepted: true,
      updatedAt: new Date().toISOString(),
      jurisdiction: 'IN-DPDP-2023',
    };
    await saveEncryptedDpdpConsent(nextRecord);
    setDpdpConsent(nextRecord);
    setDpdpBannerOpen(false);
    setDpdpModalOpen(false);
  }, []);

  const handleWithdrawDpdp = useCallback(async () => {
    await clearDpdpConsent();
    setDpdpConsent(null);
    setDpdpModalOpen(false);
    setDpdpBannerOpen(true);
  }, []);

  // Hardened Text Copy, Cut, Selection & Context-Menu Protection (preserving form inputs)
  useEffect(() => {
    const isEditable = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return Boolean(el && el.closest('input, textarea, [contenteditable="true"]'));
    };

    const preventCopyAction = (e: Event) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
    };

    const preventCopyShortcut = (e: KeyboardEvent) => {
      if (isEditable(e.target)) return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (mod && (key === 'c' || key === 'x' || key === 'a' || key === 'u' || key === 's' || key === 'p')) {
        e.preventDefault();
      }
      if (e.key === 'F12' || (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c'))) {
        e.preventDefault();
      }
    };

    document.addEventListener('copy', preventCopyAction);
    document.addEventListener('cut', preventCopyAction);
    document.addEventListener('contextmenu', preventCopyAction);
    document.addEventListener('selectstart', preventCopyAction);
    document.addEventListener('dragstart', preventCopyAction);
    document.addEventListener('keydown', preventCopyShortcut);

    return () => {
      document.removeEventListener('copy', preventCopyAction);
      document.removeEventListener('cut', preventCopyAction);
      document.removeEventListener('contextmenu', preventCopyAction);
      document.removeEventListener('selectstart', preventCopyAction);
      document.removeEventListener('dragstart', preventCopyAction);
      document.removeEventListener('keydown', preventCopyShortcut);
    };
  }, []);

  const toggleSideProfile = useCallback(() => {
    const next = !stateRef.current.sideProfileActive;
    stateRef.current.sideProfileActive = next;
    stateRef.current.targetDragRotY = next ? 0.92 : 0;
    stateRef.current.targetDragRotX = next ? 0.04 : 0;
    setSideViewMode(next);
  }, []);

  useEffect(() => {
    stateRef.current.highlightedPart = highlightedPart;
  }, [highlightedPart]);

  const handleStartStop = useCallback(() => {
    stateRef.current.chronoRunning = !stateRef.current.chronoRunning;
    setChronoRunning(stateRef.current.chronoRunning);
    stateRef.current.crownPressTarget = 1;
    setTimeout(() => {
      stateRef.current.crownPressTarget = 0;
    }, 150);
  }, []);

  const handleReset = useCallback(() => {
    stateRef.current.chronoRunning = false;
    stateRef.current.chronoElapsed = 0;
    setChronoRunning(false);
    setChronoDisplay('00:00.0');
    stateRef.current.pusherPressTarget = 1;
    setTimeout(() => {
      stateRef.current.pusherPressTarget = 0;
    }, 160);
  }, []);

  const scrollToProgress = useCallback((targetProg: number) => {
    if (!scrollContainerRef.current) return;
    const rect = scrollContainerRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY + rect.top;
    const maxScroll = scrollContainerRef.current.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: scrollTop + maxScroll * targetProg,
      behavior: 'smooth',
    });
  }, []);

  // Master Three.js + 3-Pass Render Stage + Scroll Choreography Engine
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    mount.appendChild(renderer.domElement);

    // PASS 1: Mediterranean Harbor & 1980 F1 Finish Line Backdrop
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    };
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMaterial = new THREE.ShaderMaterial({
      vertexShader: ATELIER_VERTEX_SHADER,
      fragmentShader: ATELIER_FRAGMENT_SHADER,
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const bgQuad = new THREE.Mesh(bgGeo, bgMaterial);
    bgScene.add(bgQuad);

    // PASS 2: 3D Formula 1 Harbor Circuit (Ferrari & Red Bull)
    const envTexture = createStudioEnvironment(renderer);
    const f1TrackScene = new THREE.Scene();
    f1TrackScene.environment = envTexture;

    const f1TrackCamera = new THREE.PerspectiveCamera(26, width / height, 0.1, 100);
    f1TrackCamera.position.set(0, 2.35, 14.0);
    f1TrackCamera.lookAt(0, 1.85, 0);

    const f1HemiLight = new THREE.HemisphereLight(0x9bc4ec, 0x101c2d, 0.85);
    f1TrackScene.add(f1HemiLight);

    const f1SunLight = new THREE.DirectionalLight(0xffcf91, 2.8);
    f1SunLight.position.set(-8.5, 4.8, 5.2);
    f1TrackScene.add(f1SunLight);

    const f1RimLight = new THREE.DirectionalLight(0x70a6dc, 1.15);
    f1RimLight.position.set(6.0, 2.4, -4.5);
    f1TrackScene.add(f1RimLight);

    const carShadowTex = createF1ContactShadowTexture();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const f1CarEntries = F1_CARS_CONFIG.map((cfg) => {
      const rig = buildF1Car(cfg.team, cfg.number, cfg.compound, carShadowTex, maxAniso);
      f1TrackScene.add(rig.root);
      return { ...cfg, rig };
    });

    // PASS 3: Hero 3D Stopwatch Scene & Warm Left Key Lighting
    const scene = new THREE.Scene();
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    scene.add(new THREE.AmbientLight(0x283a52, 0.42));
    scene.add(new THREE.HemisphereLight(0x9bc4ec, 0x162d47, 0.58));

    const keyLight = new THREE.DirectionalLight(0xffcf91, 2.45);
    keyLight.position.set(-5.8, 3.6, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -2.6;
    keyLight.shadow.camera.right = 2.6;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -2.6;
    keyLight.shadow.bias = -0.00035;
    keyLight.shadow.normalBias = 0.015;
    keyLight.shadow.radius = 2.6;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimWarmLight = new THREE.DirectionalLight(0xffb566, 0.95);
    rimWarmLight.position.set(-6.5, 1.2, -3.2);
    scene.add(rimWarmLight);

    const rimCoolLight = new THREE.DirectionalLight(0x5b92cb, 0.65);
    rimCoolLight.position.set(5.8, -1.8, 3.2);
    scene.add(rimCoolLight);

    const movementFillLight = new THREE.PointLight(0xffdcb0, 0.72, 10);
    movementFillLight.position.set(-2.2, 0.6, 3.6);
    scene.add(movementFillLight);

    // Warm Golden Dust Particles
    const DUST_COUNT = 240;
    const dustPositions = new Float32Array(DUST_COUNT * 3);
    const dustSeeds = new Float32Array(DUST_COUNT);
    const dustSizes = new Float32Array(DUST_COUNT);
    const dustSpeeds = new Float32Array(DUST_COUNT);
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 10.5;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.2;
      dustPositions[i * 3 + 2] = -1.2 + Math.random() * 5.6;
      dustSeeds[i] = Math.random();
      dustSizes[i] = 10.0 + Math.random() * 24.0;
      dustSpeeds[i] = 0.45 + Math.random() * 0.95;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeeds, 1));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
    dustGeo.setAttribute('aSpeed', new THREE.BufferAttribute(dustSpeeds, 1));

    const dustUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    };
    const dustMat = new THREE.ShaderMaterial({
      uniforms: dustUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSeed;
        attribute float aSize;
        attribute float aSpeed;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vWarmth;
        varying float vAlpha;

        void main() {
          vec3 p = position;
          float t = uTime * aSpeed;
          p.x += sin(t * 0.42 + aSeed * 19.0) * 0.35 + (fract(aSeed + uTime * 0.014 * aSpeed) - 0.5) * 1.4;
          p.y += cos(t * 0.36 + aSeed * 27.0) * 0.25 + (fract(aSeed * 1.7 + uTime * 0.018 * aSpeed) - 0.5) * 0.9;
          p.z += sin(t * 0.28 + aSeed * 11.0) * 0.22;

          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPos;
          gl_PointSize = aSize * uPixelRatio * (5.2 / max(1.5, -mvPos.z));

          vWarmth = smoothstep(3.8, -3.5, p.x);
          float twinkle = 0.45 + 0.55 * sin(uTime * (1.2 + aSpeed * 1.4) + aSeed * 43.0);
          float edgeFade = smoothstep(5.4, 2.2, abs(p.x)) * smoothstep(3.3, 1.4, abs(p.y));
          vAlpha = twinkle * edgeFade;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying float vWarmth;
        varying float vAlpha;

        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float core = smoothstep(0.48, 0.06, d);
          float halo = smoothstep(0.50, 0.0, d) * 0.35;
          vec3 warmGold = vec3(1.0, 0.82, 0.52);
          vec3 coolMist = vec3(0.66, 0.82, 0.96);
          vec3 col = mix(coolMist, warmGold, 0.35 + 0.65 * vWarmth);
          float alpha = (core * 0.65 + halo) * vAlpha * uOpacity * (0.45 + 0.55 * vWarmth);
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    dustPoints.frustumCulled = false;
    scene.add(dustPoints);

    // 15-Layer Precision Stopwatch Assembly
    const sw = buildStopwatchAssembly(scene);

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const smoothRange = (p: number, start: number, end: number) => {
      const t = clamp01((p - start) / Math.max(0.0001, end - start));
      return t * t * (3 - 2 * t);
    };

    const updateScrollTarget = () => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const maxScroll = Math.max(1, container.offsetHeight - window.innerHeight);
      stateRef.current.targetProgress = clamp01(-rect.top / maxScroll);
    };

    updateScrollTarget();
    window.addEventListener('scroll', updateScrollTarget, { passive: true });

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, form, [data-ui-panel]')) return;
      stateRef.current.isDragging = true;
      stateRef.current.lastDragX = e.clientX;
      stateRef.current.lastDragY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.targetMouseX = e.clientX / Math.max(1, window.innerWidth);
      stateRef.current.targetMouseY = 1.0 - e.clientY / Math.max(1, window.innerHeight);

      if (stateRef.current.isDragging) {
        const dx = e.clientX - stateRef.current.lastDragX;
        const dy = e.clientY - stateRef.current.lastDragY;
        stateRef.current.lastDragX = e.clientX;
        stateRef.current.lastDragY = e.clientY;
        stateRef.current.targetDragRotY += dx * 0.0085;
        stateRef.current.targetDragRotX = THREE.MathUtils.clamp(
          stateRef.current.targetDragRotX + dy * 0.006,
          -0.85,
          0.85
        );
      }
    };

    const onPointerUp = () => {
      stateRef.current.isDragging = false;
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      f1TrackCamera.aspect = width / height;
      f1TrackCamera.updateProjectionMatrix();
      renderer.setSize(width, height);
      bgUniforms.uResolution.value.set(width, height);
      updateScrollTarget();
    };
    window.addEventListener('resize', onResize);

    setTimeout(() => setIsLoaded(true), 320);

    let rafId: number;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    let lastHudClockUpdate = 0;
    let lastUiSync = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const scrubEase = 1 - Math.exp(-dt * 8.5);
      stateRef.current.progress +=
        (stateRef.current.targetProgress - stateRef.current.progress) * scrubEase;
      if (Math.abs(stateRef.current.targetProgress - stateRef.current.progress) < 0.0001) {
        stateRef.current.progress = stateRef.current.targetProgress;
      }
      const p = stateRef.current.progress;

      const now = performance.now();
      if (now - lastUiSync > 28 || p <= 0.005 || p >= 0.995) {
        lastUiSync = now;
        setScrollProgress(p);

        let sceneNum = 1;
        if (p < 0.14) sceneNum = 1;
        else if (p < 0.25) sceneNum = 2;
        else if (p < 0.40) sceneNum = 3;
        else if (p < 0.52) sceneNum = 4;
        else if (p < 0.66) sceneNum = 5;
        else if (p < 0.79) sceneNum = 6;
        else if (p < 0.90) sceneNum = 7;
        else sceneNum = 8;
        setActiveScene(sceneNum);
      }

      stateRef.current.mouseX += (stateRef.current.targetMouseX - stateRef.current.mouseX) * 0.06;
      stateRef.current.mouseY += (stateRef.current.targetMouseY - stateRef.current.mouseY) * 0.06;
      stateRef.current.dragRotX += (stateRef.current.targetDragRotX - stateRef.current.dragRotX) * 0.1;
      stateRef.current.dragRotY += (stateRef.current.targetDragRotY - stateRef.current.dragRotY) * 0.1;
      stateRef.current.crownPress +=
        (stateRef.current.crownPressTarget - stateRef.current.crownPress) * 0.22;
      stateRef.current.pusherPress +=
        (stateRef.current.pusherPressTarget - stateRef.current.pusherPress) * 0.22;

      bgUniforms.uTime.value = elapsed;
      bgUniforms.uProgress.value = p;
      bgUniforms.uMouse.value.set(stateRef.current.mouseX, stateRef.current.mouseY);
      dustUniforms.uTime.value = elapsed;
      dustUniforms.uOpacity.value = smoothRange(p, 0.23, 0.36) * 0.92;

      const oscFreq = 2.5 * Math.PI * 2;
      sw.balanceGroup.rotation.z = Math.sin(elapsed * oscFreq) * 1.15;
      const breath = 1.0 + Math.sin(elapsed * oscFreq) * 0.045;
      sw.hairspringMesh.scale.set(breath, breath, 1);
      sw.palletGroup.rotation.z = Math.tanh(Math.sin(elapsed * oscFreq) * 3.0) * 0.14;

      if (stateRef.current.chronoRunning) {
        stateRef.current.chronoElapsed += dt;
        const beatStep = Math.floor(stateRef.current.chronoElapsed * 5) / 5;
        const smoothSweep = THREE.MathUtils.lerp(stateRef.current.chronoElapsed, beatStep, 0.35);

        sw.sweepHandPivot.rotation.z = -(smoothSweep / 60) * Math.PI * 2;
        sw.subdialPivot.rotation.z = -(stateRef.current.chronoElapsed / 1800) * Math.PI * 2;

        sw.escapeGroup.rotation.z = -smoothSweep * 1.4;
        sw.fourthGroup.rotation.z = -smoothSweep * 0.35;
        sw.thirdGroup.rotation.z = smoothSweep * 0.14;
        sw.centerWheelGroup.rotation.z = -smoothSweep * 0.05;
        sw.barrelGroup.rotation.z = smoothSweep * 0.015;

        if (elapsed - lastHudClockUpdate > 0.08) {
          lastHudClockUpdate = elapsed;
          const totalSec = stateRef.current.chronoElapsed % 3600;
          const mins = Math.floor(totalSec / 60);
          const secs = Math.floor(totalSec % 60);
          const tenths = Math.floor((totalSec * 10) % 10);
          setChronoDisplay(
            `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`
          );
        }
      } else if (stateRef.current.chronoElapsed === 0) {
        const tau = Math.PI * 2;
        const wrapShortest = (ang: number) => (((ang % tau) + tau + Math.PI) % tau) - Math.PI;
        const curSweep = wrapShortest(sw.sweepHandPivot.rotation.z);
        const curSub = wrapShortest(sw.subdialPivot.rotation.z);
        sw.sweepHandPivot.rotation.z =
          Math.abs(curSweep) < 0.002 ? 0 : THREE.MathUtils.damp(curSweep, 0, 22, dt);
        sw.subdialPivot.rotation.z =
          Math.abs(curSub) < 0.002 ? 0 : THREE.MathUtils.damp(curSub, 0, 22, dt);
      }

      sw.movableCrown.position.y = 0.25 - stateRef.current.crownPress * 0.065;
      sw.movablePusher.position.y = 0.17 - stateRef.current.pusherPress * 0.055;

      const isMobile = width < 768;
      const materializeT = smoothRange(p, 0.24, 0.39);
      const baseRiseY = isMobile
        ? -0.22
        : THREE.MathUtils.lerp(-0.36 * (1 - smoothRange(p, 0.40, 0.52)), -0.28, smoothRange(p, 0.40, 0.52));
      sw.materializationClipPlane.constant = THREE.MathUtils.lerp(
        baseRiseY - 1.58,
        baseRiseY + 2.20,
        materializeT
      );
      sw.watchGroup.visible = p > 0.238;
      sw.lumeGlowLight.intensity = materializeT * 0.42;

      const benchShadowOpacity =
        smoothRange(p, 0.38, 0.46) * (1 - smoothRange(p, 0.50, 0.56)) * 0.72 +
        smoothRange(p, 0.88, 0.96) * 0.58;
      sw.contactShadowMat.opacity = benchShadowOpacity;
      sw.contactShadowMesh.scale.setScalar(1.0 + smoothRange(p, 0.42, 0.52) * 0.28);

      const explodeOut = smoothRange(p, 0.52, 0.66);
      const reassembleIn = smoothRange(p, 0.79, 0.90);
      const explodeFactor = explodeOut * (1.0 - reassembleIn);

      Object.keys(sw.layers).forEach((key) => {
        const layer = sw.layers[key];
        layer.group.position.z = THREE.MathUtils.lerp(
          layer.assembledZ,
          layer.explodedZ,
          explodeFactor
        );

        const isHighlighted = stateRef.current.highlightedPart === key;
        layer.highlightMeshes.forEach((mesh, idx) => {
          if (mesh.material && mesh.material.emissive) {
            if (isHighlighted) {
              mesh.material.emissive.setHex(0xc89d4c);
              mesh.material.emissiveIntensity = 0.28;
            } else {
              mesh.material.emissive.copy(layer.originalEmissives[idx]);
              mesh.material.emissiveIntensity = key === 'palletFork' ? 0.08 : 0.0;
            }
          }
        });
      });

      const aspect = Math.max(0.6, width / Math.max(1, height));
      const heroSettleT = smoothRange(p, 0.89, 0.98);
      const heroScale = THREE.MathUtils.lerp(1.0, isMobile ? 0.68 : 0.80, heroSettleT);
      sw.watchGroup.scale.setScalar(heroScale);

      const camApproachZ = THREE.MathUtils.lerp(9.0, isMobile ? 9.6 : 8.4, smoothRange(p, 0.13, 0.24));
      const targetExplodeZ = isMobile ? 10.6 : Math.max(9.0, 11.4 / Math.max(1.15, aspect));
      const camExplodeZ = THREE.MathUtils.lerp(camApproachZ, targetExplodeZ, explodeFactor);
      const targetHeroZ = isMobile ? 10.6 : Math.max(9.5, 11.6 / Math.max(1.25, aspect));
      const camFinalZ = THREE.MathUtils.lerp(camExplodeZ, targetHeroZ, heroSettleT);
      camera.position.set(0, 0, camFinalZ);

      const halfWorldW = camFinalZ * Math.tan(THREE.MathUtils.degToRad(34 * 0.5)) * aspect;
      const safeLeftOffset = isMobile ? 0 : Math.max(0, Math.min(2.15, halfWorldW - 2.35));

      const targetX = THREE.MathUtils.lerp(0, -safeLeftOffset, heroSettleT);
      const settledY = isMobile ? 0.26 : -0.48;
      const targetY = THREE.MathUtils.lerp(baseRiseY, settledY, heroSettleT);

      const floatY = Math.sin(elapsed * 1.3) * 0.025 * smoothRange(p, 0.42, 0.50);
      sw.masterRoot.position.set(targetX, targetY + floatY, 0);
      sw.contactShadowMesh.position.y = THREE.MathUtils.lerp(-1.68, -1.36, heroSettleT);

      keyLight.position.set(sw.masterRoot.position.x - 5.8, sw.masterRoot.position.y + 3.6, 4.4);
      keyLight.target.position.copy(sw.masterRoot.position);
      keyLight.target.updateMatrixWorld();

      const pointerTiltX = (stateRef.current.mouseY - 0.5) * 0.18 * smoothRange(p, 0.40, 0.48);
      const pointerTiltY = (stateRef.current.mouseX - 0.5) * 0.24 * smoothRange(p, 0.40, 0.48);

      const s4RotY = Math.sin(smoothRange(p, 0.40, 0.52) * Math.PI) * 1.12;
      const s4RotX = -Math.sin(smoothRange(p, 0.40, 0.52) * Math.PI) * 0.16;

      const s5RotY = explodeFactor * (isMobile ? 0.65 : 0.84);
      const s5RotX = explodeFactor * -0.18;

      const s8RotY = heroSettleT * 0.52 + Math.sin(elapsed * 0.55) * 0.05 * heroSettleT;
      const s8RotX = heroSettleT * -0.07 + Math.cos(elapsed * 0.45) * 0.03 * heroSettleT;

      sw.watchGroup.rotation.x = s4RotX + s5RotX + s8RotX + pointerTiltX + stateRef.current.dragRotX;
      sw.watchGroup.rotation.y = s4RotY + s5RotY + s8RotY + pointerTiltY + stateRef.current.dragRotY;
      sw.watchGroup.rotation.z = Math.sin(elapsed * 0.4) * 0.015 * heroSettleT;

      if (p > 0.62 && p < 0.81) {
        const nextCoords: Record<string, { x: number; y: number }> = {};
        MOVEMENT_ANNOTATIONS.forEach((item) => {
          const lyr = sw.layers[item.id];
          if (lyr) {
            lyr.group.getWorldPosition(projVec);
            projVec.project(camera);
            nextCoords[item.id] = {
              x: (projVec.x * 0.5 + 0.5) * width,
              y: (-projVec.y * 0.5 + 0.5) * height,
            };
          }
        });
        setCalloutCoords(nextCoords);
      }

      const trackAspect = Math.max(0.55, width / Math.max(1, height));
      const trackHalfW = 13.0 * Math.tan(THREE.MathUtils.degToRad(13)) * trackAspect;
      const trackSpan = Math.max(14.0, trackHalfW * 2 + 3.6);
      const trackCarScale = width < 768 ? 0.66 : 1.0;
      const rainPulse = 0.35 + 0.65 * Math.max(0, Math.sin(elapsed * 9.0));

      f1CarEntries.forEach((car, idx) => {
        const loopPos = (car.initFrac + (elapsed * car.speed) / trackSpan) % 1.0;
        const worldX = -trackSpan * 0.5 + loopPos * trackSpan;
        const weaveZ = Math.sin(elapsed * 0.65 + idx * 1.9) * 0.08;
        car.rig.root.position.set(worldX, 0, car.laneZ + weaveZ);
        car.rig.root.scale.setScalar(trackCarScale);
        car.rig.root.rotation.y = car.yawBias + Math.cos(elapsed * 0.65 + idx * 1.9) * 0.015;
        car.rig.bodyTilt.position.y = Math.sin(elapsed * 28.0 + idx * 2.1) * 0.0018;
        car.rig.rainLightMat.color.setRGB(0.25 + 0.75 * rainPulse, 0.04, 0.03);
        car.rig.wheels.forEach((w) => {
          w.group.rotation.z -= ((car.speed * 7.2) / w.radius) * dt;
        });
      });

      renderer.autoClear = false;
      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      renderer.render(f1TrackScene, f1TrackCamera);
      renderer.clearDepth();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      f1CarEntries.forEach((car) => {
        car.rig.disposables.geometries.forEach((g) => g.dispose());
        car.rig.disposables.materials.forEach((m) => m.dispose());
        car.rig.disposables.textures.forEach((t) => t.dispose());
      });
      sw.dispose();
      bgGeo.dispose();
      bgMaterial.dispose();
      carShadowTex.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      envTexture.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const smoothStep = (p: number, a: number, b: number) => {
    const t = clamp01((p - a) / Math.max(0.0001, b - a));
    return t * t * (3 - 2 * t);
  };

  const blueprintDrawProgress = smoothStep(scrollProgress, 0.0, 0.14);
  const blueprintOpacity =
    scrollProgress < 0.375 ? 1 : 1 - smoothStep(scrollProgress, 0.375, 0.398);

  const annotationsOpacity =
    smoothStep(scrollProgress, 0.65, 0.68) * (1 - smoothStep(scrollProgress, 0.77, 0.80));
  const annotationsRevealCount = Math.floor(smoothStep(scrollProgress, 0.66, 0.75) * 8.99);

  const heroCopyOpacity = smoothStep(scrollProgress, 0.90, 0.96);

  return (
    <div className="relative min-h-screen text-[#f4f2ed] selection:bg-transparent">
      {/* PRELOADER CURTAIN */}
      <div
        className={`fixed inset-0 z-50 bg-[#06070a] flex flex-col items-center justify-center transition-opacity duration-700 pointer-events-none ${
          isLoaded ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="text-xs font-mono-tech tracking-[0.38em] text-[#f4f2ed]/60 mb-3">
          CALIBRE GX-01 · GENÈVE
        </div>
        <div className="font-editorial text-3xl sm:text-4xl tracking-[0.18em] text-[#f4f2ed]">
          GLOUX.INC
        </div>
        <div className="mt-6 w-40 h-[1px] bg-white/15 overflow-hidden">
          <div className="h-full bg-[#f4f2ed] w-full animate-pulse" />
        </div>
      </div>

      {/* FIXED TOP LUXURY NAVIGATION BAR */}
      <header className="fixed top-0 left-0 right-0 z-40 pl-3 pr-4 sm:pl-5 sm:pr-7 py-3.5 sm:py-4 flex items-center justify-between pointer-events-none">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="pointer-events-auto flex items-center gap-2 group"
        >
          <span className="w-2 h-2 rounded-full bg-[#c9232b] group-hover:scale-125 transition-transform" />
          <span className="font-tech font-semibold tracking-[0.24em] text-sm sm:text-base text-[#f4f2ed]">
            GLOUX.INC
          </span>
        </a>

        <button
          onClick={() => setSideMenuOpen((prev) => !prev)}
          className="liquid-glass-light hidden md:flex items-center gap-2.5 rounded-xl px-3.5 py-1.5 pointer-events-auto hover:brightness-115 transition-all cursor-pointer"
        >
          <span className="relative z-10 text-[10px] font-mono-tech tracking-[0.2em] text-[#e3be68]">
            {SCENE_CHAPTERS.find((s) => s.id === activeScene)?.label ?? '01 · BLUEPRINT'}
          </span>
          <ChevronDown
            className={`relative z-10 w-3.5 h-3.5 text-[#f4f2ed]/75 transition-transform duration-200 ${
              sideMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div className="pointer-events-auto flex items-center gap-4">
          <span className="hidden sm:inline-block font-mono-tech text-[11px] tracking-[0.18em] text-[#f4f2ed]/70">
            {Math.round(scrollProgress * 100)
              .toString()
              .padStart(3, '0')}
            %
          </span>
          <button
            onClick={() => {
              setInquirySent(false);
              setInquiryOpen(true);
            }}
            className="liquid-glass-btn px-4 py-2 rounded-lg text-[11px] font-mono-tech tracking-[0.2em] uppercase hover:bg-[#f4f2ed] hover:text-[#06070a] transition-colors cursor-pointer"
          >
            ACQUIRE
          </button>
        </div>
      </header>

      {/* LEFT-SIDE COLLAPSIBLE ACCORDION NAVIGATION MENU */}
      <SideAccordionMenu
        sideMenuOpen={sideMenuOpen}
        setSideMenuOpen={setSideMenuOpen}
        openAccordion={openAccordion}
        setOpenAccordion={setOpenAccordion}
        activeScene={activeScene}
        chronoRunning={chronoRunning}
        chronoDisplay={chronoDisplay}
        sideViewMode={sideViewMode}
        onScrollToProgress={scrollToProgress}
        onStartStop={handleStartStop}
        onReset={handleReset}
        onToggleSideProfile={toggleSideProfile}
        onOpenAcquire={() => {
          setInquirySent(false);
          setInquiryOpen(true);
          setSideMenuOpen(false);
        }}
        onOpenAppointment={() => {
          setAppointmentOpen(true);
          setSideMenuOpen(false);
        }}
      />

      {/* PINNED 3D WEBGL + SHADER VIEWPORT */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-10 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* SCENE 01–03: ENGINEERING BLUEPRINT DRAFTING SHEET */}
      {blueprintOpacity > 0.01 && (
        <EngineeringBlueprintSheet
          scrollProgress={scrollProgress}
          drawProgress={blueprintDrawProgress}
          sheetOpacity={blueprintOpacity}
        />
      )}

      {/* Scene 01 Initial Scroll Prompt */}
      {scrollProgress < 0.08 && (
        <div
          style={{ opacity: 1 - scrollProgress / 0.08 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none"
        >
          <span className="liquid-glass-light text-[10px] font-mono-tech tracking-[0.32em] uppercase text-[#f4f2ed]/90 px-4 py-1.5 rounded-lg">
            SCROLL TO ENGINEER · SCENE 01 / 08
          </span>
        </div>
      )}

      {/* SCENE-SPECIFIC MINIMAL CAPTIONS */}
      {scrollProgress >= 0.27 && scrollProgress <= 0.40 && (
        <div
          style={{
            opacity: smoothStep(scrollProgress, 0.27, 0.31) * (1 - smoothStep(scrollProgress, 0.37, 0.40)),
          }}
          className="fixed bottom-8 sm:bottom-10 left-4 right-4 sm:left-10 sm:right-auto z-30 max-w-sm pointer-events-none"
        >
          <div className="text-[10px] font-mono-tech tracking-[0.28em] text-[#e3be68] mb-1">
            03 // MATERIALIZATION
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#f4f2ed]">
            From Graphite Line to Chrome.
          </h2>
        </div>
      )}

      {scrollProgress >= 0.41 && scrollProgress <= 0.52 && (
        <div
          style={{
            opacity: smoothStep(scrollProgress, 0.41, 0.44) * (1 - smoothStep(scrollProgress, 0.49, 0.52)),
          }}
          className="fixed bottom-8 sm:bottom-10 left-4 right-4 sm:left-10 sm:right-auto z-30 max-w-sm pointer-events-none"
        >
          <div className="text-[10px] font-mono-tech tracking-[0.28em] text-[#f4f2ed]/65 mb-1">
            04 // SIDE PROFILE
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#f4f2ed]">
            52.4 mm Stepped Architecture.
          </h2>
        </div>
      )}

      {scrollProgress >= 0.54 && scrollProgress <= 0.65 && (
        <div
          style={{
            opacity: smoothStep(scrollProgress, 0.54, 0.57) * (1 - smoothStep(scrollProgress, 0.62, 0.65)),
          }}
          className="fixed bottom-8 sm:bottom-10 left-4 right-4 sm:left-10 sm:right-auto z-30 max-w-md pointer-events-none"
        >
          <div className="text-[10px] font-mono-tech tracking-[0.28em] text-[#e3be68] mb-1">
            05 // EXPLODED CALIBRE
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#f4f2ed]">
            Fifteen Precision Layers.
          </h2>
        </div>
      )}

      {scrollProgress >= 0.80 && scrollProgress <= 0.89 && (
        <div
          style={{
            opacity: smoothStep(scrollProgress, 0.80, 0.82) * (1 - smoothStep(scrollProgress, 0.86, 0.89)),
          }}
          className="fixed bottom-8 sm:bottom-10 left-4 right-4 sm:left-10 sm:right-auto z-30 max-w-sm pointer-events-none"
        >
          <div className="text-[10px] font-mono-tech tracking-[0.28em] text-[#e3be68] mb-1">
            07 // REASSEMBLY
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#f4f2ed]">
            Seating the Swiss Lever Train.
          </h2>
        </div>
      )}

      {/* SCENE 06: CLEAN COMPONENT ANNOTATIONS + 3D LEADER LINES */}
      {annotationsOpacity > 0.01 && (
        <div
          style={{ opacity: annotationsOpacity }}
          className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
        >
          <div className="absolute top-14 sm:top-16 left-1/2 -translate-x-1/2 max-w-[90vw] text-center">
            <span className="liquid-glass-light text-[10px] font-mono-tech tracking-[0.28em] uppercase text-[#e3be68] px-3.5 py-1.5 rounded-lg inline-block">
              06 // MOVEMENT ANATOMY
            </span>
          </div>

          <svg className="hidden md:block absolute inset-0 w-full h-full">
            {MOVEMENT_ANNOTATIONS.map((item, index) => {
              if (index >= annotationsRevealCount) return null;
              const pt = calloutCoords[item.id];
              if (!pt) return null;

              const isLeft = item.side === 'left';
              const cardRect = annotationCardRefs.current[item.id]?.getBoundingClientRect();
              const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
              const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

              const targetX =
                cardRect && cardRect.width > 0
                  ? isLeft
                    ? cardRect.right + 4
                    : cardRect.left - 4
                  : isLeft
                  ? Math.min(pt.x - 45, vw * 0.25)
                  : Math.max(pt.x + 45, vw * 0.75);

              const targetY =
                cardRect && cardRect.height > 0
                  ? cardRect.top + cardRect.height * 0.5
                  : Math.max(120, Math.min(vh - 48, (item.topPct / 100) * vh + 18));

              const elbowX = isLeft ? targetX + 20 : targetX - 20;
              const isActive = highlightedPart === item.id;

              return (
                <g key={item.id}>
                  <polyline
                    points={`${pt.x},${pt.y} ${elbowX},${targetY} ${targetX},${targetY}`}
                    fill="none"
                    stroke={isActive ? '#e3be68' : 'rgba(244, 242, 237, 0.34)'}
                    strokeWidth={isActive ? '1.6' : '1'}
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? '4.5' : '3'}
                    fill={isActive ? '#f4f2ed' : '#e3be68'}
                  />
                </g>
              );
            })}
          </svg>

          {/* Compact Viewport-Bounded Info Rails (Main Title + 1-Line Summary Only) */}
          {(['left', 'right'] as const).map((side) => {
            const sideItems = MOVEMENT_ANNOTATIONS.filter((item) => item.side === side);
            const isLeft = side === 'left';
            return (
              <div
                key={side}
                className={`hidden md:flex fixed ${
                  isLeft ? 'top-[108px] left-4 lg:left-8' : 'top-[124px] right-4 lg:right-8'
                } bottom-5 w-[195px] lg:w-[228px] flex-col justify-between gap-2 overflow-y-auto py-1 pointer-events-none`}
              >
                {sideItems.map((item) => {
                  const globalIdx = MOVEMENT_ANNOTATIONS.findIndex((m) => m.id === item.id);
                  const visible = globalIdx < annotationsRevealCount;
                  const isActive = highlightedPart === item.id;

                  return (
                    <div
                      key={item.id}
                      ref={(el) => {
                        annotationCardRefs.current[item.id] = el;
                      }}
                      onMouseEnter={() => setHighlightedPart(item.id)}
                      onMouseLeave={() => setHighlightedPart(null)}
                      style={{
                        opacity: visible ? 1 : 0,
                        transform: visible
                          ? 'translateY(0px)'
                          : `translateY(8px) translateX(${isLeft ? '-10px' : '10px'})`,
                      }}
                      className={`liquid-glass-light pointer-events-auto shrink-0 ${
                        isLeft ? 'text-left' : 'text-right'
                      } px-3.5 py-2.5 rounded-xl transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'brightness-125 shadow-[0_0_24px_rgba(227,190,104,0.22)]'
                          : 'hover:brightness-115'
                      }`}
                    >
                      <div className="relative z-10 text-[11px] font-tech font-semibold tracking-[0.15em] text-[#e3be68]">
                        {item.title}
                      </div>
                      <p className="relative z-10 text-[11px] text-[#f4f2ed]/80 leading-snug mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            );
          })}

          <div className="md:hidden fixed bottom-4 left-3 right-3 flex gap-2.5 overflow-x-auto pb-1 pointer-events-auto">
            {MOVEMENT_ANNOTATIONS.map((item, index) => {
              if (index >= Math.max(2, annotationsRevealCount)) return null;
              const isActive = highlightedPart === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setHighlightedPart(isActive ? null : item.id)}
                  className={`liquid-glass-light flex-shrink-0 w-52 text-left px-3.5 py-2.5 rounded-xl ${
                    isActive ? 'brightness-125' : ''
                  }`}
                >
                  <div className="relative z-10 text-[10px] font-tech font-semibold tracking-[0.16em] text-[#e3be68]">
                    {item.title}
                  </div>
                  <p className="relative z-10 text-[11px] text-[#f4f2ed]/80 mt-0.5 leading-snug">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SCENE 08: FINAL HERO PRESENTATION (CLEAN LIQUID GLASS + EDGE DIFFRACTION) */}
      {heroCopyOpacity > 0.01 && (
        <div
          style={{ opacity: heroCopyOpacity }}
          className="fixed inset-0 z-30 pointer-events-none flex items-end md:items-center justify-center md:justify-end pt-16 pb-4 sm:px-8 lg:px-14 px-4 md:pt-20 md:pb-6"
        >
          <div className="liquid-glass pointer-events-auto w-full md:w-[44%] lg:w-[40%] max-w-lg max-h-[calc(100vh-92px)] overflow-y-auto p-5 sm:p-7 rounded-2xl">
            <div className="relative z-10 flex items-center justify-between gap-2 mb-2.5">
              <span className="text-[10px] font-mono-tech tracking-[0.26em] uppercase text-[#e3be68]">
                CALIBRE GX-01
              </span>
              <span className="liquid-glass-light text-[11px] font-mono-tech tracking-[0.14em] text-[#f4f2ed] px-2.5 py-0.5 rounded-md">
                {chronoDisplay}
              </span>
            </div>

            <h1 className="relative z-10 font-editorial text-3xl sm:text-4xl lg:text-[46px] leading-[1.05] font-normal text-[#f4f2ed] tracking-[-0.01em]">
              Time, Engineered <span className="italic text-[#e8e2d5]">by Hand.</span>
            </h1>

            <p className="relative z-10 mt-3 text-xs sm:text-sm text-[#f4f2ed]/80 leading-relaxed font-light">
              1968 mechanical split-fifth chronograph in 52.4 mm chrome with glowing radium indices and a 17-jewel manual movement.
            </p>

            <div className="relative z-10 grid grid-cols-3 gap-3 my-5 py-3 border-y border-white/14 text-left">
              <div>
                <div className="text-[9px] font-mono-tech tracking-[0.2em] text-[#f4f2ed]/55 uppercase">
                  RATE
                </div>
                <div className="text-xs sm:text-sm font-mono-tech text-[#f4f2ed] mt-0.5">
                  18,000 A/h
                </div>
              </div>
              <div>
                <div className="text-[9px] font-mono-tech tracking-[0.2em] text-[#f4f2ed]/55 uppercase">
                  PRECISION
                </div>
                <div className="text-xs sm:text-sm font-mono-tech text-[#f4f2ed] mt-0.5">
                  1/5th Sec
                </div>
              </div>
              <div>
                <div className="text-[9px] font-mono-tech tracking-[0.2em] text-[#f4f2ed]/55 uppercase">
                  RESERVE
                </div>
                <div className="text-xs sm:text-sm font-mono-tech text-[#f4f2ed] mt-0.5">
                  42 Hours
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleStartStop}
                className="flex-1 min-w-[120px] py-2.5 px-4 rounded-lg bg-[#f4f2ed] text-[#111215] font-mono-tech text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-white transition-all cursor-pointer"
              >
                {chronoRunning ? 'STOP' : 'START'}
              </button>
              <button
                onClick={handleReset}
                className="liquid-glass-btn py-2.5 px-4 rounded-lg text-[#f4f2ed] font-mono-tech text-[11px] tracking-[0.2em] uppercase hover:text-[#ff6b72] transition-all cursor-pointer"
              >
                RESET
              </button>
              <button
                onClick={toggleSideProfile}
                className={`py-2.5 px-4 rounded-lg border font-mono-tech text-[11px] tracking-[0.18em] uppercase transition-all cursor-pointer ${
                  sideViewMode
                    ? 'border-[#e3be68] bg-[#e3be68]/18 text-[#e3be68]'
                    : 'liquid-glass-btn border-transparent text-[#f4f2ed]/90 hover:brightness-120'
                }`}
              >
                {sideViewMode ? 'FRONT' : 'SIDE VIEW'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 900VH PINNED SCROLL DRIVER TRACK */}
      <div
        id="top"
        ref={scrollContainerRef}
        className="relative w-full h-[900vh] z-0 pointer-events-none"
      />

      {/* BELOW-FOLD EDITORIAL SECTIONS + DEMO ATTRIBUTION + DPDP FOOTER */}
      <EditorialSections
        onOpenAcquire={() => {
          setInquirySent(false);
          setInquiryOpen(true);
        }}
        onOpenDpdpPreferences={() => setDpdpModalOpen(true)}
      />

      {/* CHANCE TO OWN & APPOINTMENT MODALS */}
      <AtelierModals
        inquiryOpen={inquiryOpen}
        inquirySent={inquirySent}
        appointmentOpen={appointmentOpen}
        onCloseInquiry={() => setInquiryOpen(false)}
        onSubmitInquirySuccess={() => setInquirySent(true)}
        onCloseAppointment={() => setAppointmentOpen(false)}
        onOpenPrivacy={() => {
          setInquiryOpen(false);
          setDpdpModalOpen(true);
        }}
      />

      {/* DPDP ACT 2023 & COOKIE CONSENT BANNER / PREFERENCE CENTER */}
      <DpdpCookieConsent
        bannerOpen={dpdpBannerOpen}
        modalOpen={dpdpModalOpen}
        currentConsent={dpdpConsent}
        onAcceptAll={() => persistConsent(true)}
        onRejectOptional={() => persistConsent(false)}
        onSavePreferences={(pref) => persistConsent(pref)}
        onWithdrawConsent={handleWithdrawDpdp}
        onOpenModal={() => setDpdpModalOpen(true)}
        onCloseModal={() => setDpdpModalOpen(false)}
      />
    </div>
  );
}
