import React from 'react';
import { ExternalLink } from 'lucide-react';
import { DEVELOPER_ATTRIBUTION, MOVEMENT_ANNOTATIONS } from '../constants/horology';

interface EditorialSectionsProps {
  onOpenAcquire: () => void;
  onOpenDpdpPreferences: () => void;
}

export const EditorialSections: React.FC<EditorialSectionsProps> = ({
  onOpenAcquire,
  onOpenDpdpPreferences,
}) => {
  return (
    <main className="relative z-30 bg-gradient-to-b from-transparent via-[#08121f]/94 to-[#08121f] pt-24 pb-28 px-5 sm:px-10 lg:px-20">
      <div className="max-w-6xl mx-auto space-y-28 sm:space-y-36">
        {/* SECTION 1: ENGINEERING */}
        <section id="engineering" className="grid md:grid-cols-12 gap-10 items-start pt-12 border-t border-white/12">
          <div className="md:col-span-5">
            <div className="text-[10px] font-mono-tech tracking-[0.3em] text-[#e3be68] uppercase mb-3">
              01 // MECHANICAL ENGINEERING
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl font-normal leading-tight">
              Pure Kinetic Energy, Stored in Tempered Steel.
            </h2>
          </div>
          <div className="md:col-span-7 space-y-5 text-sm sm:text-base text-[#f4f2ed]/75 font-light leading-relaxed">
            <p>
              Every GLOUX Calibre GX-01 stopwatch operates exclusively on mechanical tension. Rotating
              the 12 o’clock knurled crown coils an alloy mainspring inside the brass barrel,
              delivering forty-two hours of calibrated torque across four precision-milled gear stages.
            </p>
            <p>
              Engaging the 10:30 side pusher actuates an internal column-wheel and heart-piece flyback
              lever, returning the central sweep hand instantaneously to the crimson 60 index without
              interrupting balance oscillation.
            </p>
          </div>
        </section>

        {/* SECTION 2: MOVEMENT ARCHITECTURE */}
        <section id="materials" className="border-t border-white/12 pt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <div className="text-[10px] font-mono-tech tracking-[0.3em] text-[#e3be68] uppercase mb-3">
                02 // CALIBRE GX-01 ARCHITECTURE
              </div>
              <h2 className="font-editorial text-3xl sm:text-5xl font-normal">
                Eight Regulated Stages of Motion.
              </h2>
            </div>
            <div className="font-mono-tech text-xs text-[#f4f2ed]/60">
              SWISS LEVER ESCAPEMENT · 17 SYNTHETIC RUBIES
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MOVEMENT_ANNOTATIONS.map((comp, idx) => (
              <div
                key={comp.id}
                className="liquid-glass-light p-6 hover:brightness-110 transition-all rounded-xl"
              >
                <div className="relative z-10 flex items-center justify-between text-[10px] font-mono-tech text-[#e3be68] mb-3">
                  <span>0{idx + 1}</span>
                  <span>{comp.code.split('·')[0]}</span>
                </div>
                <h3 className="relative z-10 font-tech text-sm font-semibold tracking-[0.16em] text-[#f4f2ed] mb-2">
                  {comp.title}
                </h3>
                <p className="relative z-10 text-xs text-[#f4f2ed]/75 leading-relaxed">
                  {comp.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: CRAFTSMANSHIP & SPECIFICATIONS */}
        <section id="specifications" className="grid md:grid-cols-3 gap-8 border-t border-white/12 pt-14">
          <div className="liquid-glass-light p-7 rounded-xl">
            <div className="relative z-10 text-[10px] font-mono-tech tracking-[0.26em] text-[#f4f2ed]/60 mb-3">
              CASEWORK
            </div>
            <h3 className="relative z-10 font-editorial text-2xl text-[#f4f2ed] mb-3">
              Machined &amp; Brushed Horological Chrome
            </h3>
            <p className="relative z-10 text-xs sm:text-sm text-[#f4f2ed]/75 leading-relaxed font-light">
              Each 52.4 mm vintage case pairs mirror-turned chrome bevels with satin-brushed flanks,
              knurled crown teeth, an internal perlage shell, and watertight snap caseback tolerances.
            </p>
          </div>

          <div className="liquid-glass-light p-7 rounded-xl">
            <div className="relative z-10 text-[10px] font-mono-tech tracking-[0.26em] text-[#f4f2ed]/60 mb-3">
              ENAMEL &amp; RADIUM DIAL
            </div>
            <h3 className="relative z-10 font-editorial text-2xl text-[#f4f2ed] mb-3">
              Pad-Printed 1/5th Scale &amp; Radium Lume
            </h3>
            <p className="relative z-10 text-xs sm:text-sm text-[#f4f2ed]/75 leading-relaxed font-light">
              Matte porcelain-eggshell dials carry crisp Arabic numerals, a crimson 60-second zenith,
              and luminous vintage radium indices matched to blued-steel sweep hands.
            </p>
          </div>

          <div className="liquid-glass-light p-7 rounded-xl">
            <div className="relative z-10 text-[10px] font-mono-tech tracking-[0.26em] text-[#f4f2ed]/60 mb-3">
              REGULATION
            </div>
            <h3 className="relative z-10 font-editorial text-2xl text-[#f4f2ed] mb-3">
              Five-Position Chronometer Timing
            </h3>
            <p className="relative z-10 text-xs sm:text-sm text-[#f4f2ed]/75 leading-relaxed font-light">
              Every Nivarox hairspring is poising-adjusted by hand to guarantee isochronous 2.5 Hz
              oscillation across temperature variations.
            </p>
          </div>
        </section>

        {/* SECTION 4: BRAND PHILOSOPHY FINALE & DEVELOPER DEMO CREDIT */}
        <section className="text-center py-16 sm:py-24 border-t border-white/12">
          <div className="text-[10px] font-mono-tech tracking-[0.38em] text-[#e3be68] uppercase mb-4">
            GLOUX.INC · MANIFESTO
          </div>
          <blockquote className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-[#f4f2ed] max-w-4xl mx-auto leading-[1.06]">
            “TIME, ENGINEERED BY HAND.”
          </blockquote>
          <p className="mt-6 text-xs sm:text-sm text-[#f4f2ed]/65 max-w-lg mx-auto leading-relaxed">
            Numbered atelier restoration series. Each instrument is delivered with its original
            drafting specification sheet and five-position timing certificate.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onOpenAcquire}
              className="px-7 py-3.5 rounded-lg bg-[#f4f2ed] text-[#06070a] font-mono-tech text-xs font-medium tracking-[0.24em] uppercase hover:bg-white transition-colors cursor-pointer"
            >
              GET THE CHANCE TO OWN ONE
            </button>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="liquid-glass-btn px-7 py-3.5 rounded-lg text-[#f4f2ed] font-mono-tech text-xs tracking-[0.24em] uppercase hover:brightness-125 transition-all cursor-pointer"
            >
              REPLAY BLUEPRINT SEQUENCE ↑
            </button>
          </div>

          {/* Demo Website & Developer Attribution Plaque */}
          <div className="liquid-glass mt-14 max-w-2xl mx-auto rounded-2xl px-6 py-5 text-center">
            <div className="relative z-10 text-[10px] font-mono-tech tracking-[0.32em] text-[#e3be68] uppercase">
              {DEVELOPER_ATTRIBUTION.demoLabel} · PORTFOLIO SHOWCASE
            </div>
            <p className="relative z-10 font-editorial text-lg sm:text-xl text-[#f4f2ed] mt-1.5">
              Demo Website Crafted by Developer{' '}
              <span className="text-[#e3be68]">{DEVELOPER_ATTRIBUTION.handle}</span>{' '}
              <span className="text-[#f4f2ed]/80">({DEVELOPER_ATTRIBUTION.realName})</span>
            </p>
            <p className="relative z-10 text-[11px] font-mono-tech text-[#f4f2ed]/55 mt-1.5">
              Interactive 3D horology, GLSL optics, WebCrypto AES-256-GCM &amp; DPDP Act 2023 compliance demo.
            </p>
            <div className="relative z-10 mt-4 flex justify-center">
              <a
                href={DEVELOPER_ATTRIBUTION.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[10px] font-mono-tech tracking-[0.22em] uppercase text-[#e3be68] hover:text-[#f4f2ed] hover:brightness-125 transition-all"
              >
                <span>MORE WORKS · VIEW PORTFOLIO</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* Minimal Luxury Footer with Demo Attribution & DPDP Privacy Trigger */}
        <footer className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] font-mono-tech text-[#f4f2ed]/55">
          <div>
            © {new Date().getFullYear()} GLOUX.INC DEMO · BUILT BY{' '}
            <span className="text-[#e3be68]">{DEVELOPER_ATTRIBUTION.handle}</span> (
            {DEVELOPER_ATTRIBUTION.realName})
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={DEVELOPER_ATTRIBUTION.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#e3be68]/40 text-[#e3be68] hover:text-[#f4f2ed] transition-colors"
            >
              PORTFOLIO · MORE WORKS
            </a>
            <span>TLS 1.3 · AES-256-GCM</span>
            <button
              onClick={onOpenDpdpPreferences}
              className="underline decoration-white/30 hover:text-[#e3be68] transition-colors cursor-pointer"
            >
              DPDP LAW &amp; COOKIE CONSENT
            </button>
          </div>
        </footer>
      </div>
    </main>
  );
};
