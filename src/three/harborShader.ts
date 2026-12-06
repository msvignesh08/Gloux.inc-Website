export const ATELIER_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

export const ATELIER_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uResolution;
  uniform vec2 uMouse;

  float hash12(vec2 p) {
    vec3 p3  = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;
    vec2 parallax = (uMouse - 0.5) * 0.028;
    vec2 pUv = vUv + parallax * vec2(0.7, 0.35);

    // 1. Twilight Mediterranean Sky with subtle diagonal stripe gradient & warm left sun
    vec3 skyDeep = vec3(0.032, 0.082, 0.165);
    vec3 skyHorizon = vec3(0.082, 0.215, 0.365);
    float skyT = smoothstep(0.46, 0.98, pUv.y);
    vec3 skyCol = mix(skyHorizon, skyDeep, skyT);

    float stripeWave = 0.5 + 0.5 * cos((uv.x * 0.85 + uv.y * 0.25 + parallax.x * 0.3) * 18.0);
    float stripeSoft = smoothstep(0.15, 0.85, stripeWave);
    skyCol = mix(skyCol, skyCol * vec3(1.14, 1.12, 1.08), stripeSoft * 0.28);

    // Distant coastal headland silhouette across the bay (low profile)
    float ridgeNoise = fbm(vec2(pUv.x * 4.2 + 1.3, 0.8)) * 0.065 + fbm(vec2(pUv.x * 11.0, 2.1)) * 0.018;
    float coastHorizon = 0.54;
    float hillMask = 1.0 - smoothstep(coastHorizon + ridgeNoise - 0.008, coastHorizon + ridgeNoise + 0.012, pUv.y);
    float aboveWater = smoothstep(coastHorizon - 0.004, coastHorizon + 0.004, pUv.y);
    vec3 headlandCol = mix(vec3(0.045, 0.105, 0.195), vec3(0.15, 0.18, 0.22), smoothstep(0.6, 0.05, pUv.x));
    skyCol = mix(skyCol, headlandCol, hillMask * aboveWater * 0.72);

    // Warm left-side golden-hour sunlight bloom
    vec2 sunPos = vec2(0.08, 0.64) + parallax * 0.4;
    float sunDist = length((pUv - sunPos) * vec2(aspect.x * 0.75, 1.0));
    float sunGlow = exp(-sunDist * sunDist * 2.8);
    float sunBeam = exp(-pow((pUv.y - 0.58 + (pUv.x - 0.05) * 0.22), 2.0) * 8.0) * smoothstep(0.95, 0.0, pUv.x);
    skyCol += vec3(0.92, 0.60, 0.28) * sunGlow * 0.36;
    skyCol += vec3(0.85, 0.55, 0.25) * sunBeam * 0.14;

    // 2. Shimmering Blue Harbor Waters
    float waterDepth = clamp((coastHorizon - pUv.y) / 0.31, 0.0, 1.0);
    float waveUvY = pUv.y * (18.0 + waterDepth * 26.0);
    float waveN1 = fbm(vec2(pUv.x * 9.0 + uTime * 0.04, waveUvY - uTime * 0.08));
    float waveN2 = noise(vec2(pUv.x * 36.0 - uTime * 0.09, waveUvY * 2.4 + uTime * 0.12));
    float ripple = mix(waveN1, waveN2, 0.42);

    vec3 waterShallow = vec3(0.055, 0.225, 0.395);
    vec3 waterDeep = vec3(0.022, 0.105, 0.235);
    vec3 waterCol = mix(waterShallow, waterDeep, smoothstep(0.05, 0.92, waterDepth));
    waterCol += vec3(0.05, 0.16, 0.26) * smoothstep(0.50, 0.78, ripple) * 0.75;

    float sunPathX = exp(-pow((pUv.x - 0.18 - (ripple - 0.5) * 0.12) * 3.8, 2.0));
    float sparkle = smoothstep(0.64, 0.86, ripple) * sunPathX;
    waterCol += vec3(0.96, 0.68, 0.36) * sparkle * 0.42;
    waterCol += vec3(0.55, 0.42, 0.28) * sunPathX * 0.12;

    float isWater = smoothstep(coastHorizon + 0.006, coastHorizon - 0.006, pUv.y);
    vec3 col = mix(skyCol, waterCol, isWater);

    // 3. Low-Profile Seaside Guardwall & 1980s F1 Circuit Finish Line
    float seaWallY = 0.245 + (pUv.x - 0.5) * 0.015;
    float isTrack = smoothstep(seaWallY + 0.008, seaWallY - 0.008, pUv.y);

    float roadT = clamp((seaWallY - pUv.y) / 0.25, 0.0, 1.0);
    float roadTex = noise(vec2(pUv.x * 60.0, roadT * 28.0));
    vec3 asphalt = mix(vec3(0.048, 0.068, 0.102), vec3(0.032, 0.046, 0.072), roadT);
    asphalt += (roadTex - 0.5) * 0.018;
    asphalt += vec3(0.32, 0.22, 0.13) * exp(-pow((pUv.x - 0.24) * 2.5, 2.0)) * (1.0 - roadT * 0.6) * 0.24;

    float curbBand = smoothstep(0.014, 0.005, abs(pUv.y - seaWallY + 0.007));
    float curbStripes = smoothstep(-0.2, 0.2, sin(pUv.x * 85.0));
    vec3 curbCol = mix(vec3(0.45, 0.11, 0.12), vec3(0.55, 0.52, 0.46), curbStripes);
    asphalt = mix(asphalt, curbCol, curbBand * 0.42);

    float topWhiteLine = smoothstep(0.0045, 0.0012, abs(pUv.y - seaWallY + 0.020));
    float botWhiteLine = smoothstep(0.0055, 0.0015, abs(pUv.y - 0.052));
    asphalt = mix(asphalt, vec3(0.68, 0.66, 0.62), (topWhiteLine + botWhiteLine) * 0.36);

    float finishCenterX = 0.675 - roadT * 0.065;
    float finishHalfW = 0.020 + roadT * 0.016;
    float finishMask = smoothstep(finishHalfW, finishHalfW - 0.004, abs(pUv.x - finishCenterX))
                     * smoothstep(0.06, 0.14, roadT)
                     * smoothstep(0.84, 0.72, roadT);
    float checkU = floor((pUv.x - finishCenterX) / 0.0085);
    float checkV = floor(roadT * 24.0);
    float checker = mod(checkU + checkV, 2.0);
    vec3 finishCol = mix(vec3(0.04, 0.048, 0.065), vec3(0.76, 0.74, 0.68), checker);
    asphalt = mix(asphalt, finishCol, finishMask * 0.56);

    float wallMist = exp(-abs(pUv.y - seaWallY) * 52.0);
    col = mix(col, asphalt, isTrack);
    col += vec3(0.24, 0.34, 0.46) * wallMist * 0.12;

    // 4. Warm Left-Side Atmospheric Light Shaft across the scene
    float heroShift = smoothstep(0.86, 0.98, uProgress);
    vec2 keyPoolCenter = mix(vec2(0.18, 0.56), vec2(0.14, 0.54), heroShift) + parallax * 0.45;
    float keyPoolDist = length((pUv - keyPoolCenter) * vec2(aspect.x * 0.72, 1.05));
    col += vec3(0.36, 0.24, 0.12) * exp(-keyPoolDist * keyPoolDist * 2.1) * 0.45;

    float rightReadability = smoothstep(0.45, 0.88, vUv.x) * heroShift * 0.28;
    col *= (1.0 - rightReadability);

    float vig = smoothstep(1.22, 0.30, length((vUv - 0.5) * vec2(1.06, 1.0)));
    col *= mix(0.56, 1.0, vig);

    float grain = (hash12(vUv * uResolution.xy + fract(uTime) * 19.0) - 0.5) * 0.018;
    col += grain;

    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`;
