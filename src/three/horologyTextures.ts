import * as THREE from 'three';

export function createMatteBrushTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#a8a8a8';
  ctx.fillRect(0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = 152 + Math.floor(Math.random() * 44);
    data[i] = n;
    data[i + 1] = n;
    data[i + 2] = n;
    data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let y = 0; y < size; y += 2) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createStopwatchDialTexture() {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.475;

  const dialGrad = ctx.createRadialGradient(cx, cy - radius * 0.08, radius * 0.05, cx, cy, radius);
  dialGrad.addColorStop(0, '#eae5db');
  dialGrad.addColorStop(0.78, '#e3ddd1');
  dialGrad.addColorStop(0.96, '#d7d0c2');
  dialGrad.addColorStop(1, '#c9c1b2');
  ctx.fillStyle = dialGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(30, 30, 32, 0.06)';
  ctx.lineWidth = 2;
  for (let r = radius * 0.15; r < radius * 0.95; r += 18) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const outerTrackR = radius * 0.905;
  const innerTickR = radius * 0.855;
  const majorTickR = radius * 0.825;

  ctx.strokeStyle = '#18191c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(cx, cy, outerTrackR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, innerTickR, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 300; i++) {
    const angle = (i / 300) * Math.PI * 2 - Math.PI / 2;
    const isFiveSec = i % 25 === 0;
    const isOneSec = i % 5 === 0;

    ctx.beginPath();
    const rStart = outerTrackR;
    const rEnd = isFiveSec ? majorTickR : isOneSec ? innerTickR - 10 : innerTickR;
    ctx.moveTo(cx + Math.cos(angle) * rStart, cy + Math.sin(angle) * rStart);
    ctx.lineTo(cx + Math.cos(angle) * rEnd, cy + Math.sin(angle) * rEnd);

    ctx.strokeStyle = isFiveSec && i === 0 ? '#c8232c' : '#16171a';
    ctx.lineWidth = isFiveSec ? 7.5 : isOneSec ? 4.2 : 2.1;
    ctx.stroke();
  }

  const numRadius = radius * 0.685;
  const lumeRadius = radius * 0.802;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let s = 5; s <= 60; s += 5) {
    const angle = (s / 60) * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(angle) * numRadius;
    const ny = cy + Math.sin(angle) * numRadius;

    ctx.font = s === 60 ? '700 106px "Lato", sans-serif' : '700 96px "Lato", sans-serif';
    ctx.fillStyle = s === 60 ? '#c9232b' : '#16171b';
    ctx.fillText(String(s), nx, ny);

    if (s === 60) {
      [-0.045, 0.045].forEach((offset) => {
        const a = angle + offset;
        const lx = cx + Math.cos(a) * (lumeRadius + 6);
        const ly = cy + Math.sin(a) * (lumeRadius + 6);
        ctx.fillStyle = '#a7be8a';
        ctx.strokeStyle = 'rgba(22, 23, 27, 0.42)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(lx, ly, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else {
      const lx = cx + Math.cos(angle) * lumeRadius;
      const ly = cy + Math.sin(angle) * lumeRadius;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillStyle = '#aebf8e';
      ctx.strokeStyle = 'rgba(22, 23, 27, 0.42)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-9, -15, 18, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  const subCy = cy - radius * 0.345;
  const subR = radius * 0.245;

  const subGrad = ctx.createRadialGradient(cx, subCy + 6, subR * 0.1, cx, subCy, subR);
  subGrad.addColorStop(0, '#e6e0d4');
  subGrad.addColorStop(0.86, '#ddd6c8');
  subGrad.addColorStop(1, '#c9c1b2');
  ctx.fillStyle = subGrad;
  ctx.beginPath();
  ctx.arc(cx, subCy, subR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#25262b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, subCy, subR, 0, Math.PI * 2);
  ctx.stroke();

  for (let m = 0; m < 30; m++) {
    const a = (m / 30) * Math.PI * 2 - Math.PI / 2;
    const isThree = m % 3 === 0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (subR * 0.96), subCy + Math.sin(a) * (subR * 0.96));
    ctx.lineTo(
      cx + Math.cos(a) * (subR * (isThree ? 0.80 : 0.87)),
      subCy + Math.sin(a) * (subR * (isThree ? 0.80 : 0.87))
    );
    ctx.strokeStyle = m === 0 ? '#c9232b' : '#1b1c20';
    ctx.lineWidth = isThree ? 3.6 : 2.0;
    ctx.stroke();
  }

  for (let m = 3; m <= 30; m += 3) {
    const a = (m / 30) * Math.PI * 2 - Math.PI / 2;
    const tr = subR * 0.62;
    ctx.font = m === 30 ? '700 38px "Lato", sans-serif' : '700 35px "Lato", sans-serif';
    ctx.fillStyle = m === 30 ? '#c9232b' : '#1b1c20';
    ctx.fillText(String(m), cx + Math.cos(a) * tr, subCy + Math.sin(a) * tr);

    if (m % 15 === 0) {
      const pr = subR * 0.785;
      ctx.fillStyle = '#aebf8e';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * pr, subCy + Math.sin(a) * pr, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#232429';
  ctx.beginPath();
  ctx.arc(cx, subCy, 14, 0, Math.PI * 2);
  ctx.fill();

  const logoY = cy + radius * 0.255;

  ctx.save();
  ctx.translate(cx, logoY);
  ctx.strokeStyle = '#18191d';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-118, -32);
  ctx.lineTo(118, -32);
  ctx.lineTo(118, 12);
  ctx.lineTo(0, 44);
  ctx.lineTo(-118, 12);
  ctx.closePath();
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-110, -25);
  ctx.lineTo(110, -25);
  ctx.lineTo(110, 8);
  ctx.lineTo(0, 36);
  ctx.lineTo(-110, 8);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#15161a';
  ctx.font = '900 46px "Lato", sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText('GLOUX', 4, 2);
  ctx.restore();

  ctx.fillStyle = '#222328';
  ctx.font = 'italic 500 44px "Playfair Display", Georgia, serif';
  ctx.fillText('Chronographe', cx, logoY + 86);

  ctx.fillStyle = '#36383f';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('CAL. GX-01  ·  17 JEWELS', cx, cy + radius * 0.805);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createDialRadiumEmissiveTexture() {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.475;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  const lumeRadius = radius * 0.802;
  const drawRadiumGlow = (x: number, y: number, r: number) => {
    const halo = ctx.createRadialGradient(x, y, r * 0.25, x, y, r * 2.5);
    halo.addColorStop(0, 'rgba(182, 255, 154, 1.0)');
    halo.addColorStop(0.45, 'rgba(116, 240, 128, 0.55)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
    ctx.fill();
  };

  for (let s = 5; s <= 60; s += 5) {
    const angle = (s / 60) * Math.PI * 2 - Math.PI / 2;
    if (s === 60) {
      [-0.045, 0.045].forEach((offset) => {
        const a = angle + offset;
        const lx = cx + Math.cos(a) * (lumeRadius + 6);
        const ly = cy + Math.sin(a) * (lumeRadius + 6);
        drawRadiumGlow(lx, ly, 17);
        ctx.fillStyle = '#c8ffb0';
        ctx.beginPath();
        ctx.arc(lx, ly, 15, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      const lx = cx + Math.cos(angle) * lumeRadius;
      const ly = cy + Math.sin(angle) * lumeRadius;
      drawRadiumGlow(lx, ly, 18);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillStyle = '#c8ffb0';
      ctx.beginPath();
      ctx.roundRect(-8, -14, 16, 28, 7);
      ctx.fill();
      ctx.restore();
    }
  }

  const subCy = cy - radius * 0.345;
  const subR = radius * 0.245;
  [15, 30].forEach((m) => {
    const a = (m / 30) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * (subR * 0.785);
    const py = subCy + Math.sin(a) * (subR * 0.785);
    drawRadiumGlow(px, py, 9);
    ctx.fillStyle = '#c2ffaa';
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPerlageTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8b909a';
  ctx.fillRect(0, 0, size, size);

  const step = 44;
  for (let y = -step; y <= size + step; y += step * 0.72) {
    const rowShift = Math.round(y / (step * 0.72)) % 2 === 0 ? 0 : step * 0.5;
    for (let x = -step; x <= size + step; x += step) {
      const cx = x + rowShift;
      const g = ctx.createRadialGradient(cx, y, 2, cx, y, step * 0.62);
      g.addColorStop(0, 'rgba(218, 224, 234, 0.32)');
      g.addColorStop(0.55, 'rgba(130, 136, 146, 0.14)');
      g.addColorStop(0.88, 'rgba(235, 240, 248, 0.28)');
      g.addColorStop(1, 'rgba(92, 97, 106, 0.16)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, y, step * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, y, step * 0.42, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  return tex;
}

export function createGenevaStripesTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#aeb3bc';
  ctx.fillRect(0, 0, size, size);

  const stripeWidth = 64;
  for (let x = 0; x < size; x += stripeWidth) {
    const grad = ctx.createLinearGradient(x, 0, x + stripeWidth, 0);
    grad.addColorStop(0, '#7c818b');
    grad.addColorStop(0.25, '#b6bbc4');
    grad.addColorStop(0.5, '#c9ced6');
    grad.addColorStop(0.75, '#9ea3ad');
    grad.addColorStop(1, '#777c86');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, stripeWidth, size);

    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1;
    for (let y = -stripeWidth; y < size + stripeWidth; y += 6) {
      ctx.beginPath();
      ctx.arc(x + stripeWidth * 0.5, y, stripeWidth * 0.65, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createCasebackEngravingTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.48;

  const bg = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
  bg.addColorStop(0, '#a8adb5');
  bg.addColorStop(0.65, '#9ea3ac');
  bg.addColorStop(1, '#8c919a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1.5;
  for (let rad = 20; rad < r; rad += 7) {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(30,32,36,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(28,30,34,0.72)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 48px "Lato", sans-serif';
  ctx.fillText('GLOUX', cx, cy - 68);

  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText('CALIBRE GX-01 · 1968', cx, cy + 4);

  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(28,30,34,0.58)';
  ctx.fillText('GENÈVE · 17 JEWELS · SWISS', cx, cy + 56);
  ctx.fillText('SERIE NO. 01 / 50', cx, cy + 104);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWatchContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 240);
  grad.addColorStop(0, 'rgba(0,0,0,0.88)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.42)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(canvas);
}

export function createStudioEnvironment(renderer: THREE.WebGLRenderer) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c1a2e);

  const warmLeftMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.55, 0.92) });
  const warmLeft = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), warmLeftMat);
  warmLeft.position.set(-12, 4.5, 8);
  warmLeft.lookAt(0, 0, 0);
  envScene.add(warmLeft);

  const topStripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.72, 1.68) });
  const topStrip = new THREE.Mesh(new THREE.PlaneGeometry(24, 5.5), topStripMat);
  topStrip.position.set(-2, 13, 6);
  topStrip.lookAt(0, 0, 0);
  envScene.add(topStrip);

  const blueWaterMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.28, 0.58, 0.92) });
  const blueWater = new THREE.Mesh(new THREE.PlaneGeometry(22, 14), blueWaterMat);
  blueWater.position.set(11, -3, 7);
  blueWater.lookAt(0, 0, 0);
  envScene.add(blueWater);

  const lowerBounceMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.20, 0.38, 0.58) });
  const lowerBounce = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), lowerBounceMat);
  lowerBounce.position.set(0, -12, 2);
  lowerBounce.lookAt(0, 0, 0);
  envScene.add(lowerBounce);

  const rearRimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.92, 1.25) });
  const rearRim = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), rearRimMat);
  rearRim.position.set(8, 7, -11);
  rearRim.lookAt(0, 0, 0);
  envScene.add(rearRim);

  const envRT = pmremGenerator.fromScene(envScene, 0.045);
  pmremGenerator.dispose();
  envScene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
  });
  return envRT.texture;
}
