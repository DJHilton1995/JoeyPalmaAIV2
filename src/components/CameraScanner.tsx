import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, ScanFace, ShieldCheck, AlertTriangle, RefreshCw } from 'lucide-react';

interface CameraScannerProps {
  onCapture: (base64Image: string, publicRegenerableConsent: boolean) => void;
  onClose: () => void;
  publicRegenerable?: boolean;
  onTogglePublicRegenerable?: (enabled: boolean) => void;
}

export default function CameraScanner({
  onCapture,
  onClose,
  publicRegenerable = false,
  onTogglePublicRegenerable
}: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState('');
  const [consentPublicRegen, setConsentPublicRegen] = useState<boolean>(publicRegenerable);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    async function setupCamera() {
      try {
        activeStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = activeStream;
        }
      } catch {
        setError('Camera hardware access unavailable or denied by browser permissions.');
      }
    }
    setupCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleToggleConsent = (nextVal: boolean) => {
    setConsentPublicRegen(nextVal);
    onTogglePublicRegenerable?.(nextVal);
  };

  const takePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg', 0.92);
      onCapture(base64, consentPublicRegen);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-[#0b0818] border border-[#00f0ff]/40 rounded-xl overflow-hidden max-w-lg w-full shadow-[0_0_40px_rgba(0,240,255,0.15)]">
        <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center bg-[#110c24]">
          <div className="flex items-center gap-2.5 text-[#00f0ff] font-mono text-xs uppercase tracking-wider font-semibold">
            <ScanFace className="w-4 h-4 text-[#ff007f]" />
            <span>Biometric Facial Likeness Scanner (AAA Protocol)</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {error ? (
            <div className="text-rose-400 font-mono text-xs p-6 text-center bg-rose-950/30 border border-rose-500/30 rounded-lg">
              {error}
            </div>
          ) : (
            <div className="relative rounded-lg overflow-hidden border border-[#00f0ff]/30 bg-black aspect-video w-full flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 border border-[#00f0ff]/25 m-4 rounded pointer-events-none">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#00f0ff]" />
                <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#00f0ff]" />
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#ff007f]" />
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#ff007f]" />
              </div>
            </div>
          )}

          {/* Mandatory AGENTS.md Social Media Self-Uploader & Facial Scanner Protocol Controls */}
          <div className="bg-[#130d26] border border-white/10 rounded-lg p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#00f0ff] shrink-0" />
                <span className="text-xs font-semibold text-white">
                  Public Regenerable Likeness Permission
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleToggleConsent(!consentPublicRegen)}
                className={`px-3 py-1 rounded text-[11px] font-mono font-semibold uppercase transition cursor-pointer border ${
                  consentPublicRegen
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                }`}
              >
                {consentPublicRegen ? 'PUBLIC REGEN: GRANTED' : 'PUBLIC REGEN: REVOKED'}
              </button>
            </div>

            <div className="flex items-start gap-2 bg-amber-950/40 border border-amber-500/30 rounded p-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-200/90 leading-relaxed font-mono">
                Revocation of public regenerable permission will stop new generations, but will not delete or remove photos that others have already generated of you.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            {consentPublicRegen && (
              <button
                type="button"
                onClick={() => handleToggleConsent(false)}
                className="px-3.5 py-2 rounded-lg border border-rose-500/40 bg-rose-950/40 text-rose-300 hover:bg-rose-900/50 text-xs font-mono flex items-center gap-1.5 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Revoke Permission
              </button>
            )}
            <button
              type="button"
              disabled={!!error}
              onClick={takePhoto}
              className="px-5 py-2.5 bg-gradient-to-r from-[#00f0ff] to-[#ff007f] text-black font-mono font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all rounded-lg flex items-center gap-2 cursor-pointer disabled:opacity-40"
            >
              <Camera className="w-4 h-4" />
              Verify & Capture Scan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
