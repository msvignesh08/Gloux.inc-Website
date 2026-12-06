import * as THREE from 'three';

export function createChronoHandGeometry(
  tipLength: number,
  tailLength: number,
  baseHalfWidth: number,
  tipHalfWidth: number,
  thickness = 0.008
) {
  const shape = new THREE.Shape();
  shape.moveTo(-tipHalfWidth, tipLength);
  shape.lineTo(tipHalfWidth, tipLength);
  shape.lineTo(baseHalfWidth, 0.03);
  shape.lineTo(baseHalfWidth * 1.15, -tailLength * 0.55);
  shape.quadraticCurveTo(baseHalfWidth * 1.9, -tailLength * 0.85, 0, -tailLength);
  shape.quadraticCurveTo(-baseHalfWidth * 1.9, -tailLength * 0.85, -baseHalfWidth * 1.15, -tailLength * 0.55);
  shape.lineTo(-baseHalfWidth, 0.03);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0012,
    bevelSegments: 1,
  });
  geom.translate(0, 0, -thickness / 2);
  return geom;
}

export function createSpokedGearGeometry({
  pitchRadius = 0.4,
  teeth = 48,
  toothDepth = 0.026,
  thickness = 0.032,
  spokes = 5,
  rimWidth = 0.055,
  hubRadius = 0.085,
  boreRadius = 0.028,
}: {
  pitchRadius?: number;
  teeth?: number;
  toothDepth?: number;
  thickness?: number;
  spokes?: number;
  rimWidth?: number;
  hubRadius?: number;
  boreRadius?: number;
}) {
  const shape = new THREE.Shape();
  const outerR = pitchRadius + toothDepth * 0.5;
  const rootR = pitchRadius - toothDepth * 0.5;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.36;
    const a3 = a0 + step * 0.64;
    const a4 = a0 + step * 0.78;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  if (boreRadius > 0) {
    const boreHole = new THREE.Path();
    boreHole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
    shape.holes.push(boreHole);
  }

  const innerRimR = rootR - rimWidth;
  if (spokes > 0 && innerRimR > hubRadius + 0.025) {
    const spokeAngle = (Math.PI * 2) / spokes;
    const halfSpoke = Math.min(0.11, spokeAngle * 0.22);
    for (let s = 0; s < spokes; s++) {
      const startA = s * spokeAngle + halfSpoke;
      const endA = (s + 1) * spokeAngle - halfSpoke;
      if (endA <= startA + 0.05) continue;

      const cutout = new THREE.Path();
      cutout.absarc(0, 0, innerRimR, startA, endA, false);
      cutout.absarc(0, 0, hubRadius, endA, startA, true);
      cutout.closePath();
      shape.holes.push(cutout);
    }
  }

  const extrudeSettings = {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 24,
  };
  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geom.translate(0, 0, -thickness / 2);
  return geom;
}

export function createEscapeWheelGeometry(radius = 0.24, teeth = 15, thickness = 0.022) {
  const shape = new THREE.Shape();
  const rootR = radius * 0.74;
  const tipR = radius;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const aBase = a0 + step * 0.15;
    const aTipLead = a0 + step * 0.56;
    const aTipTrail = a0 + step * 0.68;
    const aBack = a0 + step * 0.42;

    const x0 = Math.cos(a0) * rootR;
    const y0 = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);

    shape.lineTo(Math.cos(aBase) * rootR, Math.sin(aBase) * rootR);
    shape.lineTo(Math.cos(aTipLead) * tipR, Math.sin(aTipLead) * tipR);
    shape.lineTo(Math.cos(aTipTrail) * (tipR * 0.97), Math.sin(aTipTrail) * (tipR * 0.97));
    shape.lineTo(Math.cos(aBack) * (rootR * 1.04), Math.sin(aBack) * (rootR * 1.04));
  }
  shape.closePath();

  const spokes = 4;
  const spokeStep = (Math.PI * 2) / spokes;
  for (let s = 0; s < spokes; s++) {
    const sa = s * spokeStep + 0.16;
    const ea = (s + 1) * spokeStep - 0.16;
    const hole = new THREE.Path();
    hole.absarc(0, 0, rootR * 0.84, sa, ea, false);
    hole.absarc(0, 0, 0.055, ea, sa, true);
    hole.closePath();
    shape.holes.push(hole);
  }

  const bore = new THREE.Path();
  bore.absarc(0, 0, 0.022, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 1,
  });
  geom.translate(0, 0, -thickness / 2);
  return geom;
}

export function createSpiralSpringGeometry(
  turns = 6.5,
  innerR = 0.045,
  outerR = 0.25,
  height = 0.028,
  radialThick = 0.006
) {
  const segments = 260;
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = t * turns * Math.PI * 2;
    const r = innerR + t * (outerR - innerR);
    points.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, 0));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const tube = new THREE.TubeGeometry(curve, segments, radialThick * 0.5, 6, false);
  tube.scale(1, 1, height / radialThick);
  return tube;
}
