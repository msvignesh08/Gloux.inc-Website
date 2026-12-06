import React, { useLayoutEffect, useRef, useState } from 'react';

interface BlueprintProps {
  scrollProgress: number;
  drawProgress: number;
  sheetOpacity: number;
}

const bpClamp01 = (v: number) => Math.max(0, Math.min(1, v));
const bpSmooth = (p: number, a: number, b: number) => {
  const t = bpClamp01((p - a) / Math.max(0.0001, b - a));
  return t * t * (3 - 2 * t);
};

export const EngineeringBlueprintSheet = React.forwardRef<HTMLDivElement, BlueprintProps>(
  ({ scrollProgress, drawProgress, sheetOpacity }, ref) => {
    const strokeDash = Math.max(0, 1 - drawProgress);
    const cardRef = useRef<HTMLDivElement | null>(null);
    const svgBoxRef = useRef<HTMLDivElement | null>(null);

    const [metrics, setMetrics] = useState<{
      baseDialPxR: number;
      dialOffsetInCardY: number;
      cardCenterY: number;
      vw: number;
      vh: number;
    }>({
      baseDialPxR: 120,
      dialOffsetInCardY: 20,
      cardCenterY: 450,
      vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
      vh: typeof window !== 'undefined' ? window.innerHeight : 900,
    });

    useLayoutEffect(() => {
      const measure = () => {
        const card = cardRef.current;
        const svgBox = svgBoxRef.current;
        if (!card || !svgBox) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const cardH = card.offsetHeight;
        const cardCenterY = card.offsetTop + cardH * 0.5;
        const boxW = svgBox.clientWidth;
        const boxH = svgBox.clientHeight;
        const baseSvgScale = Math.min(boxW / 800, boxH / 520);
        const baseDialPxR = 165 * baseSvgScale;
        const boxCenterInCardY = svgBox.offsetTop + boxH * 0.5 - cardH * 0.5;
        const dialOffsetInCardY = boxCenterInCardY + (288 - 260) * baseSvgScale;
        if (baseDialPxR > 10) {
          setMetrics({ baseDialPxR, dialOffsetInCardY, cardCenterY, vw, vh });
        }
      };
      measure();
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }, []);

    const isMob = metrics.vw < 768;
    const approachT = bpSmooth(scrollProgress, 0.13, 0.24);
    const camZ = 9.0 + ((isMob ? 9.6 : 8.4) - 9.0) * approachT;
    const watchY = isMob ? -0.22 : -0.36;
    const tanHalfFov = Math.tan((34 * Math.PI) / 360);
    const halfWorldH = camZ * tanHalfFov;
    const targetDialPxR = metrics.vh * (1.5125 / (2 * halfWorldH));
    const targetDialScreenY = metrics.vh * 0.5 - metrics.vh * (watchY / (2 * halfWorldH));

    const matchScale = metrics.baseDialPxR > 0 ? targetDialPxR / metrics.baseDialPxR : 1.45;
    const matchShiftY =
      targetDialScreenY - (metrics.cardCenterY + metrics.dialOffsetInCardY * matchScale);

    const currentScale = 0.94 + (matchScale - 0.94) * approachT;
    const currentShiftY = matchShiftY * approachT;

    const paperFade = 1 - bpSmooth(scrollProgress, 0.18, 0.255);
    const inkMix = 1 - paperFade;
    const inkR = Math.round(36 + (235 - 36) * inkMix);
    const inkG = Math.round(32 + (229 - 32) * inkMix);
    const inkB = Math.round(28 + (216 - 28) * inkMix);
    const inkColor = `rgb(${inkR}, ${inkG}, ${inkB})`;
    const redColor = inkMix > 0.5 ? '#e24b52' : '#b8292f';

    const matT = bpSmooth(scrollProgress, 0.24, 0.39);
    const genesisZ = isMob ? 9.6 : 8.4;
    const genesisHalfH = genesisZ * tanHalfFov;
    const clipWorldY = watchY - 1.58 + (2.20 + 1.58) * matT;
    const wipeBottomPct =
      scrollProgress >= 0.238
        ? Math.max(0, Math.min(100, ((clipWorldY / genesisHalfH + 1) * 0.5) * 100))
        : 0;
    const scanLineOpacity =
      bpSmooth(scrollProgress, 0.238, 0.26) * (1 - bpSmooth(scrollProgress, 0.37, 0.395));

    return (
      <>
        <div
          ref={ref}
          style={{
            opacity: sheetOpacity,
            clipPath: scrollProgress >= 0.238 ? `inset(0 0 ${wipeBottomPct.toFixed(2)}% 0)` : 'none',
            pointerEvents: 'none',
          }}
          className="fixed inset-0 z-20 flex items-center justify-center p-4 sm:p-8 pt-16 sm:pt-20"
        >
          <div
            ref={cardRef}
            style={{
              transform: `translate3d(0, ${currentShiftY.toFixed(2)}px, 0) scale(${currentScale.toFixed(4)})`,
              transformOrigin: 'center center',
            }}
            className={`relative w-full max-w-[820px] aspect-[4/3] sm:aspect-[16/11] flex flex-col justify-between p-4 sm:p-7 text-[#25221e] will-change-transform ${
              paperFade > 0.02 ? 'overflow-hidden' : 'overflow-visible'
            }`}
          >
            <div
              style={{ opacity: paperFade }}
              className="absolute inset-0 drafting-paper-grain rounded-xl shadow-[0_35px_90px_rgba(0,0,0,0.85)] border border-[#c8bea8] pointer-events-none"
            >
              <div className="absolute inset-2.5 sm:inset-3.5 border border-[#7d7362]/55 pointer-events-none" />
              <div className="absolute inset-3.5 sm:inset-4.5 border border-[#7d7362]/25 pointer-events-none" />
            </div>

            <div
              style={{ opacity: paperFade }}
              className="relative z-10 flex items-start justify-between border-b border-[#7d7362]/45 pb-2 text-[9px] sm:text-[11px] font-mono-tech tracking-[0.16em] uppercase text-[#4a4338]"
            >
              <div>
                <span className="font-semibold text-[#1e1b18]">GLOUX.INC</span> // ATELIER HORLOGER GENÈVE
              </div>
              <div className="hidden sm:block">PROJECTION: ORTHOGRAPHIC FRONT + SECTION A-A</div>
              <div>DWG NO. GX-1968-01</div>
            </div>

            <div
              ref={svgBoxRef}
              className="relative z-10 flex-1 min-h-0 w-full max-h-[380px] flex items-center justify-center my-1"
            >
              <svg viewBox="0 0 800 520" className="w-full h-full overflow-visible" fill="none">
                <defs>
                  <pattern id="draftGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#8a7f6d" strokeWidth="0.35" strokeOpacity="0.32" />
                  </pattern>
                  <pattern id="hatch45" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="0" x2="0" y2="6" stroke="#3c362e" strokeWidth="0.7" strokeOpacity="0.45" />
                  </pattern>
                </defs>

                <rect x="30" y="10" width="740" height="495" fill="url(#draftGrid)" opacity={paperFade} />

                <g
                  stroke={inkMix > 0.5 ? 'rgba(235, 229, 216, 0.32)' : '#6b6152'}
                  strokeWidth="0.8"
                  strokeDasharray="8 4 2 4"
                  opacity={0.7 * (0.35 + 0.65 * paperFade)}
                >
                  <line x1="400" y1="15" x2="400" y2="505" />
                  <line x1="170" y1="288" x2="630" y2="288" />
                  <line x1="400" y1="288" x2="235" y2="105" />
                </g>

                <g
                  stroke="#857a68"
                  strokeWidth="0.6"
                  strokeDasharray="3 3"
                  opacity={0.55 * paperFade}
                >
                  <circle cx="400" cy="288" r="196" />
                  <circle cx="400" cy="112" r="68" />
                  <circle cx="400" cy="238" r="44" />
                </g>

                <g stroke={inkColor} strokeLinecap="round" strokeLinejoin="round">
                  <path
                    d="M 358 124 C 340 98, 355 54, 400 54 C 445 54, 460 98, 442 124"
                    strokeWidth="2.4"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={strokeDash * 0.45}
                  />
                  <path
                    d="M 368 122 C 353 100, 364 65, 400 65 C 436 65, 447 100, 432 122"
                    strokeWidth="1.6"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={strokeDash * 0.45}
                  />

                  <rect x="387" y="112" width="26" height="15" strokeWidth="1.8" fill="#efe8d8" fillOpacity={paperFade} />
                  <rect x="378" y="84" width="44" height="28" rx="2" strokeWidth="2.2" fill="#f3ede0" fillOpacity={paperFade} />
                  {[-16, -11, -6, -1, 4, 9, 14, 18].map((dx, idx) => (
                    <line key={idx} x1={400 + dx} y1="85" x2={400 + dx} y2="111" strokeWidth="1.1" />
                  ))}

                  <g transform="translate(400, 288) rotate(-42)">
                    <rect x="-11" y="-179" width="22" height="14" strokeWidth="1.8" fill="#efe8d8" fillOpacity={paperFade} />
                    <rect x="-15" y="-199" width="30" height="20" rx="2" strokeWidth="2.1" fill="#f3ede0" fillOpacity={paperFade} />
                    <line x1="-15" y1="-194" x2="15" y2="-194" strokeWidth="1" />
                  </g>

                  <circle
                    cx="400"
                    cy="288"
                    r="165"
                    strokeWidth="2.6"
                    fill="#f6f1e6"
                    fillOpacity={paperFade}
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={strokeDash * 0.3}
                  />
                  <circle cx="400" cy="288" r="153" strokeWidth="1.6" />
                  <circle cx="400" cy="288" r="145" strokeWidth="1.1" />

                  {Array.from({ length: 60 }).map((_, i) => {
                    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
                    const isMajor = i % 5 === 0;
                    const r1 = 145;
                    const r2 = isMajor ? 131 : 137;
                    return (
                      <line
                        key={i}
                        x1={400 + Math.cos(a) * r1}
                        y1={288 + Math.sin(a) * r1}
                        x2={400 + Math.cos(a) * r2}
                        y2={288 + Math.sin(a) * r2}
                        stroke={i === 0 ? redColor : inkColor}
                        strokeWidth={isMajor ? '2.1' : '0.95'}
                      />
                    );
                  })}

                  {[60, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((num, idx) => {
                    const a = (idx / 12) * Math.PI * 2 - Math.PI / 2;
                    const nr = 113;
                    return (
                      <text
                        key={num}
                        x={400 + Math.cos(a) * nr}
                        y={288 + Math.sin(a) * nr + 5}
                        textAnchor="middle"
                        fill={num === 60 ? redColor : inkColor}
                        stroke="none"
                        fontSize={num === 60 ? '18' : '16'}
                        fontFamily="'Lato', sans-serif"
                        fontWeight="700"
                      >
                        {num}
                      </text>
                    );
                  })}

                  <circle cx="400" cy="238" r="36" strokeWidth="1.3" />
                  {Array.from({ length: 10 }).map((_, i) => {
                    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
                    return (
                      <line
                        key={i}
                        x1={400 + Math.cos(a) * 36}
                        y1={238 + Math.sin(a) * 36}
                        x2={400 + Math.cos(a) * 30}
                        y2={238 + Math.sin(a) * 30}
                        stroke={i === 0 ? redColor : inkColor}
                        strokeWidth="1.2"
                      />
                    );
                  })}
                  <line x1="400" y1="242" x2="400" y2="208" strokeWidth="2.2" />
                  <circle cx="400" cy="238" r="3.5" fill={inkColor} />

                  <polygon points="366,322 434,322 434,335 400,344 366,335" strokeWidth="1.3" fill="none" />
                  <text
                    x="400"
                    y="334"
                    textAnchor="middle"
                    fill={inkColor}
                    stroke="none"
                    fontSize="11"
                    fontFamily="'Lato', sans-serif"
                    fontWeight="900"
                    letterSpacing="2"
                  >
                    GLOUX
                  </text>
                  <text
                    x="400"
                    y="357"
                    textAnchor="middle"
                    fill={inkColor}
                    stroke="none"
                    fontSize="11"
                    fontFamily="'Playfair Display', serif"
                    fontStyle="italic"
                    opacity="0.88"
                  >
                    Chronographe
                  </text>

                  <g transform="translate(400, 288) rotate(109.2)">
                    <line x1="0" y1="28" x2="0" y2="-135" strokeWidth="2.2" />
                    <circle cx="0" cy="0" r="6" fill={inkColor} />
                  </g>

                  <path
                    d="M 538 205 A 165 165 0 0 1 515 405"
                    stroke={inkColor}
                    strokeWidth="11"
                    strokeDasharray="2 4"
                    opacity={0.45 * paperFade * (1 - strokeDash * 0.7)}
                  />
                </g>

                <g
                  stroke="#4d4539"
                  strokeWidth="0.95"
                  fill="#3c352c"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="10"
                  opacity={Math.min(1, 0.35 + drawProgress * 0.85) * paperFade}
                >
                  <line x1="175" y1="54" x2="385" y2="54" strokeDasharray="3 3" />
                  <line x1="175" y1="453" x2="385" y2="453" strokeDasharray="3 3" />
                  <line x1="185" y1="54" x2="185" y2="453" />
                  <polygon points="185,54 182,62 188,62" />
                  <polygon points="185,453 182,445 188,445" />
                  <text x="174" y="254" transform="rotate(-90 174 254)" textAnchor="middle" stroke="none">
                    H 68.40 MM (OVER BOW)
                  </text>

                  <line x1="235" y1="305" x2="235" y2="482" strokeDasharray="3 3" />
                  <line x1="565" y1="305" x2="565" y2="482" strokeDasharray="3 3" />
                  <line x1="235" y1="474" x2="565" y2="474" />
                  <polygon points="235,474 243,471 243,477" />
                  <polygon points="565,474 557,471 557,477" />
                  <text x="400" y="491" textAnchor="middle" stroke="none">
                    Ø 52.40 MM · 316L POLISHED CASE
                  </text>

                  <polyline points="424,95 615,95 632,95" fill="none" />
                  <circle cx="424" cy="95" r="2.5" />
                  <text x="638" y="92" stroke="none">CROWN WIND / START-STOP</text>
                  <text x="638" y="105" stroke="none" fontSize="8.5" opacity="0.75">KNURLED Ø 7.8 MM</text>

                  <polyline points="274,149 125,149 105,149" fill="none" />
                  <circle cx="274" cy="149" r="2.5" />
                  <text x="98" y="146" textAnchor="end" stroke="none">FLYBACK RESET PUSHER</text>
                  <text x="98" y="159" textAnchor="end" stroke="none" fontSize="8.5" opacity="0.75">AXIS 318° · STROKE 1.4 MM</text>

                  <polyline points="546,215 615,182 632,182" fill="none" />
                  <circle cx="546" cy="215" r="2.5" />
                  <text x="638" y="179" stroke="none">STEPPED BEZEL PROFILE</text>
                  <text x="638" y="192" stroke="none" fontSize="8.5" opacity="0.75">DOMED MINERAL CRYSTAL</text>

                  <polyline points="434,330 615,355 632,355" fill="none" />
                  <circle cx="434" cy="330" r="2.5" />
                  <text x="638" y="352" stroke="none">ENAMEL DIAL · 1/5 SEC</text>
                  <text x="638" y="365" stroke="none" fontSize="8.5" opacity="0.75">CALIBRE GX-01 · 18,000 A/H</text>
                </g>
              </svg>
            </div>

            <div
              style={{ opacity: paperFade }}
              className="relative z-10 grid grid-cols-3 sm:grid-cols-4 border-t border-[#7d7362]/45 pt-2 text-[9px] sm:text-[10px] font-mono-tech text-[#4a4338]"
            >
              <div>
                <span className="opacity-65 block">CALIBRE</span>
                <span className="font-semibold text-[#1e1b18]">GX-01 MANUAL</span>
              </div>
              <div>
                <span className="opacity-65 block">SCALE</span>
                <span className="font-semibold text-[#1e1b18]">2 : 1 (MM)</span>
              </div>
              <div className="hidden sm:block">
                <span className="opacity-65 block">MATERIAL</span>
                <span className="font-semibold text-[#1e1b18]">AG-925 / 316L</span>
              </div>
              <div className="text-right">
                <span className="opacity-65 block">STATUS</span>
                <span className="font-semibold text-[#b8292f]">APPROVED FOR MILLING</span>
              </div>
            </div>
          </div>
        </div>

        {scanLineOpacity > 0.01 && (
          <div
            style={{
              bottom: `${wipeBottomPct.toFixed(2)}%`,
              opacity: scanLineOpacity,
            }}
            className="fixed left-1/2 -translate-x-1/2 z-30 w-[min(68vh,86vw)] pointer-events-none"
          >
            <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#ffdfa8] to-transparent shadow-[0_0_16px_rgba(255,216,145,0.9)]" />
          </div>
        )}
      </>
    );
  }
);
