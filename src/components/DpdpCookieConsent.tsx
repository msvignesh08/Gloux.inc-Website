import React, { useState } from 'react';
import { Cookie, Lock, ShieldCheck, X } from 'lucide-react';
import { DEVELOPER_ATTRIBUTION } from '../constants/horology';
import { DpdpConsentRecord } from '../utils/cryptoSecurity';

interface DpdpCookieConsentProps {
  bannerOpen: boolean;
  modalOpen: boolean;
  currentConsent: DpdpConsentRecord | null;
  onAcceptAll: () => void;
  onRejectOptional: () => void;
  onSavePreferences: (preferences: boolean) => void;
  onWithdrawConsent: () => void;
  onOpenModal: () => void;
  onCloseModal: () => void;
}

export const DpdpCookieConsent: React.FC<DpdpCookieConsentProps> = ({
  bannerOpen,
  modalOpen,
  currentConsent,
  onAcceptAll,
  onRejectOptional,
  onSavePreferences,
  onWithdrawConsent,
  onOpenModal,
  onCloseModal,
}) => {
  const [prefEnabled, setPrefEnabled] = useState<boolean>(currentConsent?.preferences ?? false);

  return (
    <>
      {/* Bottom Liquid-Glass DPDP & Cookie Notice Banner */}
      {bannerOpen && !modalOpen && (
        <div
          data-ui-panel="true"
          className="fixed bottom-4 left-3 right-3 sm:left-6 sm:right-6 z-40 flex justify-center pointer-events-none"
        >
          <div className="liquid-glass pointer-events-auto w-full max-w-3xl rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="relative z-10 space-y-1 max-w-xl">
              <div className="flex items-center gap-2 text-[10px] font-mono-tech tracking-[0.2em] text-[#e3be68] uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>DPDP ACT 2023 · AES-256-GCM &amp; TLS 1.3</span>
              </div>
              <p className="text-xs text-[#f4f2ed]/80 leading-snug">
                Essential storage and optional preferences are AES-256 encrypted under India DPDP compliance.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-2 w-full md:w-auto justify-end shrink-0">
              <button
                onClick={onOpenModal}
                className="liquid-glass-btn px-3 py-1.5 rounded-lg text-[10px] font-mono-tech tracking-[0.14em] uppercase text-[#f4f2ed]/90 hover:text-white cursor-pointer"
              >
                MANAGE
              </button>
              <button
                onClick={onRejectOptional}
                className="liquid-glass-btn px-3 py-1.5 rounded-lg text-[10px] font-mono-tech tracking-[0.14em] uppercase text-[#f4f2ed]/90 hover:text-white cursor-pointer"
              >
                ESSENTIAL
              </button>
              <button
                onClick={onAcceptAll}
                className="px-3.5 py-1.5 rounded-lg bg-[#e3be68] text-[#090b10] text-[10px] font-mono-tech font-semibold tracking-[0.14em] uppercase hover:bg-[#f0cd79] transition-colors cursor-pointer"
              >
                ACCEPT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full DPDP Act 2023 & Cookie Preference Center Modal */}
      {modalOpen && (
        <div
          data-ui-panel="true"
          onClick={onCloseModal}
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass relative w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl p-6 sm:p-8"
          >
            <button
              onClick={onCloseModal}
              className="relative z-10 absolute top-4 right-5 text-[#f4f2ed]/65 hover:text-white cursor-pointer"
              aria-label="Close DPDP & Cookie Settings"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative z-10 flex items-center gap-2 text-[10px] font-mono-tech tracking-[0.26em] text-[#e3be68] uppercase mb-2">
              <Cookie className="w-3.5 h-3.5" />
              <span>DPDP ACT 2023 · PRIVACY &amp; COOKIE GOVERNANCE</span>
            </div>
            <h3 className="relative z-10 font-editorial text-2xl sm:text-3xl text-[#f4f2ed]">
              Data Principal Consent Center
            </h3>
            <p className="relative z-10 text-xs text-[#f4f2ed]/75 mt-2.5 leading-relaxed">
              Prepared for <strong className="text-[#f4f2ed]">{DEVELOPER_ATTRIBUTION.handle}</strong> ({DEVELOPER_ATTRIBUTION.realName}). Consent choices and optional demo inputs are encrypted locally using{' '}
              <span className="text-[#8de8ff]">WebCrypto AES-256-GCM</span> and transmitted solely under{' '}
              <span className="text-[#8de8ff]">TLS 1.3 / HSTS</span>.
            </p>

            <div className="relative z-10 mt-5 space-y-3">
              {/* Strictly Necessary */}
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/12">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-tech font-semibold tracking-[0.1em] uppercase text-[#f4f2ed]">
                    01. Essential Security &amp; Session Vault
                  </span>
                  <span className="text-[10px] font-mono-tech text-[#8de8ff] uppercase">
                    ALWAYS ACTIVE
                  </span>
                </div>
                <p className="text-[11px] text-[#f4f2ed]/65 mt-1.5 leading-relaxed">
                  Stores your DPDP consent receipt and cryptographic AES-256-GCM salt locally to enforce privacy preferences.
                </p>
              </div>

              {/* Optional Preferences */}
              <label className="block p-3.5 rounded-xl bg-white/[0.04] border border-white/12 cursor-pointer">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-tech font-semibold tracking-[0.1em] uppercase text-[#f4f2ed]">
                    02. Interactive Atelier Preferences
                  </span>
                  <input
                    type="checkbox"
                    checked={prefEnabled}
                    onChange={(e) => setPrefEnabled(e.target.checked)}
                    className="accent-[#e3be68] w-4 h-4"
                  />
                </div>
                <p className="text-[11px] text-[#f4f2ed]/65 mt-1.5 leading-relaxed">
                  Optional setting for remembering scene inspection state and UI viewing preferences. Zero third-party ad trackers.
                </p>
              </label>

              {/* Statutory DPDP Rights Notice */}
              <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono-tech tracking-[0.18em] text-[#e3be68] uppercase">
                  <Lock className="w-3 h-3" />
                  <span>YOUR RIGHTS UNDER INDIA DPDP ACT 2023</span>
                </div>
                <p className="text-[11px] text-[#f4f2ed]/65 leading-relaxed">
                  Right to access processed summary, right to correction and erasure of local encrypted records, right to grievance redressal, and right to withdraw consent cleanly at any time.
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={onWithdrawConsent}
                className="px-3.5 py-2.5 rounded-lg border border-red-400/35 text-red-300 text-[10px] font-mono-tech tracking-[0.16em] uppercase hover:bg-red-500/15 transition-colors cursor-pointer"
              >
                WITHDRAW &amp; ERASE
              </button>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => onSavePreferences(prefEnabled)}
                  className="liquid-glass-btn px-4 py-2.5 rounded-lg text-[#f4f2ed] text-[10px] font-mono-tech tracking-[0.16em] uppercase cursor-pointer"
                >
                  SAVE CHOICES
                </button>
                <button
                  type="button"
                  onClick={onAcceptAll}
                  className="px-4 py-2.5 rounded-lg bg-[#e3be68] text-[#090b10] text-[10px] font-mono-tech font-semibold tracking-[0.16em] uppercase hover:bg-[#f0cd79] transition-colors cursor-pointer"
                >
                  ACCEPT ALL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
