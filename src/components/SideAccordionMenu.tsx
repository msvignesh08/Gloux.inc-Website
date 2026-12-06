import React from 'react';
import { Calendar, ChevronDown, Menu, X } from 'lucide-react';
import { SCENE_CHAPTERS } from '../constants/horology';

export type AccordionSection = 'chapters' | 'controls' | 'specs' | 'atelier' | null;

interface SideAccordionMenuProps {
  sideMenuOpen: boolean;
  setSideMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  openAccordion: AccordionSection;
  setOpenAccordion: React.Dispatch<React.SetStateAction<AccordionSection>>;
  activeScene: number;
  chronoRunning: boolean;
  chronoDisplay: string;
  sideViewMode: boolean;
  onScrollToProgress: (progress: number) => void;
  onStartStop: () => void;
  onReset: () => void;
  onToggleSideProfile: () => void;
  onOpenAcquire: () => void;
  onOpenAppointment: () => void;
}

export const SideAccordionMenu: React.FC<SideAccordionMenuProps> = ({
  sideMenuOpen,
  setSideMenuOpen,
  openAccordion,
  setOpenAccordion,
  activeScene,
  chronoRunning,
  chronoDisplay,
  sideViewMode,
  onScrollToProgress,
  onStartStop,
  onReset,
  onToggleSideProfile,
  onOpenAcquire,
  onOpenAppointment,
}) => {
  return (
    <aside
      data-ui-panel="true"
      className="fixed top-14 sm:top-[64px] left-3 sm:left-5 z-40 pointer-events-auto"
    >
      <button
        onClick={() => setSideMenuOpen((prev) => !prev)}
        className="liquid-glass-light flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#f4f2ed] hover:brightness-110 transition-all cursor-pointer"
        aria-expanded={sideMenuOpen}
        aria-label="Toggle Atelier Navigation Accordion"
      >
        {sideMenuOpen ? (
          <X className="w-3.5 h-3.5 text-[#e3be68]" />
        ) : (
          <Menu className="w-3.5 h-3.5 text-[#e3be68]" />
        )}
        <span className="text-[10px] font-mono-tech tracking-[0.22em] uppercase">
          {sideMenuOpen ? 'CLOSE' : 'INDEX'}
        </span>
        <span className="text-[10px] font-mono-tech text-[#f4f2ed]/60">
          0{activeScene}/08
        </span>
      </button>

      {sideMenuOpen && (
        <div className="liquid-glass mt-2 w-[268px] sm:w-[292px] max-h-[calc(100vh-110px)] overflow-y-auto rounded-2xl p-2.5 space-y-1.5">
          {/* Accordion Section 1: Sequence Chapters */}
          <div className="relative z-10 rounded-xl border border-white/12 bg-white/[0.03] overflow-hidden">
            <button
              onClick={() => setOpenAccordion((prev) => (prev === 'chapters' ? null : 'chapters'))}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <span className="text-[10px] font-mono-tech tracking-[0.2em] uppercase text-[#e3be68]">
                01 // Sequence Chapters
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#f4f2ed]/60 transition-transform duration-200 ${
                  openAccordion === 'chapters' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openAccordion === 'chapters' && (
              <div className="px-2 pb-2.5 pt-0.5 grid grid-cols-1 gap-1 border-t border-white/10">
                {SCENE_CHAPTERS.map((sc) => {
                  const isCurrent = activeScene === sc.id;
                  return (
                    <button
                      key={sc.id}
                      onClick={() => onScrollToProgress(sc.progress)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10px] font-mono-tech tracking-[0.14em] transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#f4f2ed] text-[#06070a] font-semibold'
                          : 'text-[#f4f2ed]/75 hover:bg-white/[0.07] hover:text-[#f4f2ed]'
                      }`}
                    >
                      <span>{sc.label}</span>
                      {isCurrent && <span className="w-1.5 h-1.5 rounded-sm bg-[#c9232b]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Accordion Section 2: Chronograph Controls */}
          <div className="relative z-10 rounded-xl border border-white/12 bg-white/[0.03] overflow-hidden">
            <button
              onClick={() => setOpenAccordion((prev) => (prev === 'controls' ? null : 'controls'))}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <span className="text-[10px] font-mono-tech tracking-[0.2em] uppercase text-[#e3be68]">
                02 // Chronograph Controls
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#f4f2ed]/60 transition-transform duration-200 ${
                  openAccordion === 'controls' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openAccordion === 'controls' && (
              <div className="px-2.5 pb-2.5 pt-2 space-y-2 border-t border-white/10">
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/12">
                  <span className="text-[9px] font-mono-tech tracking-[0.18em] text-[#f4f2ed]/60 uppercase">
                    ELAPSED
                  </span>
                  <span className="text-xs font-mono-tech tracking-[0.16em] text-[#f4f2ed]">
                    {chronoDisplay}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={onStartStop}
                    className="py-2 px-2.5 rounded-lg bg-[#f4f2ed] text-[#111215] text-[10px] font-mono-tech font-medium tracking-[0.14em] uppercase hover:bg-white transition-colors cursor-pointer"
                  >
                    {chronoRunning ? 'STOP' : 'START'}
                  </button>
                  <button
                    onClick={onReset}
                    className="liquid-glass-btn py-2 px-2.5 rounded-lg text-[#f4f2ed] text-[10px] font-mono-tech tracking-[0.14em] uppercase hover:text-[#ff6b72] transition-colors cursor-pointer"
                  >
                    RESET
                  </button>
                </div>
                <button
                  onClick={onToggleSideProfile}
                  className={`w-full py-2 px-2.5 rounded-lg border text-[10px] font-mono-tech tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                    sideViewMode
                      ? 'border-[#e3be68] bg-[#e3be68]/15 text-[#e3be68]'
                      : 'border-white/18 text-[#f4f2ed]/85 hover:border-white/45'
                  }`}
                >
                  {sideViewMode ? 'SWITCH TO FRONT 3/4' : 'INSPECT SIDE FLANK'}
                </button>
              </div>
            )}
          </div>

          {/* Accordion Section 3: Calibre Specifications */}
          <div className="relative z-10 rounded-xl border border-white/12 bg-white/[0.03] overflow-hidden">
            <button
              onClick={() => setOpenAccordion((prev) => (prev === 'specs' ? null : 'specs'))}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <span className="text-[10px] font-mono-tech tracking-[0.2em] uppercase text-[#e3be68]">
                03 // Calibre GX-01 Specs
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#f4f2ed]/60 transition-transform duration-200 ${
                  openAccordion === 'specs' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openAccordion === 'specs' && (
              <div className="px-3 pb-2.5 pt-2 space-y-1.5 border-t border-white/10 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#f4f2ed]/55">Diameter</span>
                  <span className="font-mono-tech text-[#f4f2ed]">52.4 mm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#f4f2ed]/55">Frequency</span>
                  <span className="font-mono-tech text-[#f4f2ed]">18,000 A/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#f4f2ed]/55">Precision</span>
                  <span className="font-mono-tech text-[#f4f2ed]">1/5th Sec</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#f4f2ed]/55">Jewelling</span>
                  <span className="font-mono-tech text-[#f4f2ed]">17 Rubies</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#f4f2ed]/55">Reserve</span>
                  <span className="font-mono-tech text-[#f4f2ed]">42 Hours</span>
                </div>
              </div>
            )}
          </div>

          {/* Accordion Section 4: Atelier & Release */}
          <div className="relative z-10 rounded-xl border border-white/12 bg-white/[0.03] overflow-hidden">
            <button
              onClick={() => setOpenAccordion((prev) => (prev === 'atelier' ? null : 'atelier'))}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <span className="text-[10px] font-mono-tech tracking-[0.2em] uppercase text-[#e3be68]">
                04 // Atelier & Release
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#f4f2ed]/60 transition-transform duration-200 ${
                  openAccordion === 'atelier' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openAccordion === 'atelier' && (
              <div className="px-2.5 pb-2.5 pt-2 space-y-1.5 border-t border-white/10">
                <a
                  href="#engineering"
                  onClick={() => setSideMenuOpen(false)}
                  className="block px-2.5 py-1.5 rounded-lg text-[10px] font-mono-tech tracking-[0.14em] uppercase text-[#f4f2ed]/80 hover:bg-white/[0.07] hover:text-[#f4f2ed]"
                >
                  Mechanical Engineering
                </a>
                <a
                  href="#materials"
                  onClick={() => setSideMenuOpen(false)}
                  className="block px-2.5 py-1.5 rounded-lg text-[10px] font-mono-tech tracking-[0.14em] uppercase text-[#f4f2ed]/80 hover:bg-white/[0.07] hover:text-[#f4f2ed]"
                >
                  Movement Architecture
                </a>
                <a
                  href="#specifications"
                  onClick={() => setSideMenuOpen(false)}
                  className="block px-2.5 py-1.5 rounded-lg text-[10px] font-mono-tech tracking-[0.14em] uppercase text-[#f4f2ed]/80 hover:bg-white/[0.07] hover:text-[#f4f2ed]"
                >
                  Craftsmanship &amp; Specs
                </a>
                <button
                  onClick={onOpenAcquire}
                  className="w-full mt-1 py-2 px-2.5 rounded-lg bg-[#e3be68] text-[#111215] text-[10px] font-mono-tech font-semibold tracking-[0.14em] uppercase hover:bg-[#efd084] transition-colors cursor-pointer"
                >
                  GET THE CHANCE TO OWN ONE
                </button>
              </div>
            )}
          </div>

          {/* Pinned Side Menu Action: Book an Appointment */}
          <button
            onClick={onOpenAppointment}
            className="liquid-glass-btn relative z-10 w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[#f4f2ed] hover:bg-[#f4f2ed] hover:text-[#06070a] text-[10px] font-mono-tech font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>BOOK AN APPOINTMENT</span>
          </button>
        </div>
      )}
    </aside>
  );
};
