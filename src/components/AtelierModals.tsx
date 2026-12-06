import React, { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { DEVELOPER_ATTRIBUTION } from '../constants/horology';
import { Aes256Envelope, encryptPayloadAes256 } from '../utils/cryptoSecurity';

interface AtelierModalsProps {
  inquiryOpen: boolean;
  inquirySent: boolean;
  appointmentOpen: boolean;
  onCloseInquiry: () => void;
  onSubmitInquirySuccess: () => void;
  onCloseAppointment: () => void;
  onOpenPrivacy: () => void;
}

export const AtelierModals: React.FC<AtelierModalsProps> = ({
  inquiryOpen,
  inquirySent,
  appointmentOpen,
  onCloseInquiry,
  onSubmitInquirySuccess,
  onCloseAppointment,
  onOpenPrivacy,
}) => {
  const [collectorName, setCollectorName] = useState('');
  const [collectorEmail, setCollectorEmail] = useState('');
  const [dpdpConsentChecked, setDpdpConsentChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [encryptedReceipt, setEncryptedReceipt] = useState<Aes256Envelope | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dpdpConsentChecked) return;
    setSubmitting(true);
    const envelope = await encryptPayloadAes256({
      collectorName: collectorName.trim(),
      collectorEmail: collectorEmail.trim(),
      series: 'GLOUX-CAL-GX01-2026',
      dpdpConsent: true,
    });
    setEncryptedReceipt(envelope);
    setSubmitting(false);
    onSubmitInquirySuccess();
  };

  return (
    <>
      {inquiryOpen && (
        <div
          data-ui-panel="true"
          onClick={onCloseInquiry}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass relative w-full max-w-md p-7 sm:p-9 rounded-2xl"
          >
            <button
              onClick={onCloseInquiry}
              className="relative z-10 absolute top-4 right-5 text-xs font-mono-tech text-[#f4f2ed]/65 hover:text-white cursor-pointer"
            >
              [ESC]
            </button>

            <div className="relative z-10 text-[10px] font-mono-tech tracking-[0.28em] text-[#e3be68] uppercase mb-2">
              GLOUX.INC PRIVATE ATELIER · DEMO
            </div>
            <h3 className="relative z-10 font-editorial text-3xl text-[#f4f2ed]">
              Get Your Chance to Own One
            </h3>

            {inquirySent ? (
              <div className="relative z-10 mt-6 py-5 border-t border-white/12">
                <p className="text-sm text-[#8de8ff] font-mono-tech flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span>ENTRY REGISTERED (AES-256-GCM SEALED).</span>
                </p>
                <p className="text-xs text-[#f4f2ed]/75 mt-2 leading-relaxed">
                  Our Geneva concierge will reach out if your serial slot for the Calibre GX-01
                  restoration release is selected.
                </p>
                {encryptedReceipt && (
                  <div className="mt-3 p-2.5 rounded-lg bg-black/35 border border-white/12 text-[10px] font-mono-tech text-[#f4f2ed]/65 space-y-1">
                    <div>CIPHER: {encryptedReceipt.algorithm} · {encryptedReceipt.transport}</div>
                    <div>SHA-256 SEAL: {encryptedReceipt.digest}</div>
                  </div>
                )}
                <button
                  onClick={onCloseInquiry}
                  className="mt-6 w-full py-3 rounded-lg bg-[#f4f2ed] text-[#06070a] font-mono-tech text-xs tracking-[0.22em] uppercase cursor-pointer"
                >
                  RETURN TO INSTRUMENT
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="relative z-10 mt-5 space-y-4">
                <p className="text-xs text-[#f4f2ed]/75 leading-relaxed">
                  Enter for your chance to get one of the 50 numbered 2026 Calibre GX-01 restoration pieces.
                </p>
                <div>
                  <label className="block text-[10px] font-mono-tech tracking-[0.2em] text-[#f4f2ed]/65 mb-1.5">
                    COLLECTOR NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={collectorName}
                    onChange={(e) => setCollectorName(e.target.value)}
                    placeholder="Henri de Saint-Exupéry"
                    className="w-full rounded-lg bg-white/[0.06] border border-white/18 px-3.5 py-2.5 text-sm text-[#f4f2ed] focus:outline-none focus:border-[#e3be68]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono-tech tracking-[0.2em] text-[#f4f2ed]/65 mb-1.5">
                    PRIVATE EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    value={collectorEmail}
                    onChange={(e) => setCollectorEmail(e.target.value)}
                    placeholder="collector@domain.ch"
                    className="w-full rounded-lg bg-white/[0.06] border border-white/18 px-3.5 py-2.5 text-sm text-[#f4f2ed] focus:outline-none focus:border-[#e3be68]"
                  />
                </div>

                {/* DPDP Act 2023 Explicit Purpose Consent */}
                <label className="flex items-start gap-2.5 text-[11px] text-[#f4f2ed]/70 leading-snug cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={dpdpConsentChecked}
                    onChange={(e) => setDpdpConsentChecked(e.target.checked)}
                    className="mt-0.5 accent-[#e3be68]"
                  />
                  <span>
                    I consent under the India DPDP Act 2023 to process this demo submission strictly for
                    allocation simulation.{' '}
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="underline text-[#e3be68] hover:text-white cursor-pointer"
                    >
                      DPDP Notice
                    </button>
                  </span>
                </label>

                <div className="flex items-center gap-1.5 text-[10px] font-mono-tech text-[#f4f2ed]/55">
                  <Lock className="w-3 h-3 text-[#8de8ff]" />
                  <span>Protected via WebCrypto AES-256-GCM &amp; TLS 1.3</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-lg bg-[#f4f2ed] text-[#06070a] font-mono-tech text-xs font-medium tracking-[0.22em] uppercase hover:bg-white transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'ENCRYPTING...' : 'ENTER FOR YOUR CHANCE'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {appointmentOpen && (
        <div
          data-ui-panel="true"
          onClick={onCloseAppointment}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass relative w-full max-w-md p-7 sm:p-9 rounded-2xl"
          >
            <button
              onClick={onCloseAppointment}
              className="relative z-10 absolute top-4 right-5 text-xs font-mono-tech text-[#f4f2ed]/65 hover:text-white cursor-pointer"
            >
              [ESC]
            </button>

            <div className="relative z-10 text-[10px] font-mono-tech tracking-[0.28em] text-[#e3be68] uppercase mb-2">
              GLOUX.INC GENÈVE · ATELIER VISITS
            </div>
            <h3 className="relative z-10 font-editorial text-3xl text-[#f4f2ed]">
              Book an Appointment
            </h3>
            <p className="relative z-10 text-sm text-[#f4f2ed]/85 mt-4 leading-relaxed">
              Private salon appointments will be available soon.
            </p>
            <p className="relative z-10 text-xs text-[#f4f2ed]/65 mt-2 leading-relaxed">
              We are preparing our 2026 Geneva viewing calendar for hands-on inspections of the
              Calibre GX-01 chronograph series.
            </p>
            <div className="relative z-10 mt-4 pt-3 border-t border-white/10 text-[10px] font-mono-tech text-[#f4f2ed]/50">
              {DEVELOPER_ATTRIBUTION.creditLine}
            </div>
            <button
              onClick={onCloseAppointment}
              className="relative z-10 mt-5 w-full py-3.5 rounded-lg bg-[#f4f2ed] text-[#06070a] font-mono-tech text-xs font-medium tracking-[0.22em] uppercase hover:bg-white transition-colors cursor-pointer"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </>
  );
};
