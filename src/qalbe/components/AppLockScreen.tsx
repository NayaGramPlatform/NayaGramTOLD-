import React, { useState } from 'react';
import { Delete, Fingerprint, Lock } from 'lucide-react';
import { hashPin, toBnDigits, triggerHaptic } from '../storage/localVault';

interface AppLockScreenProps {
  pinHash: string;
  biometricEnabled: boolean;
  onUnlock: () => void;
}

export const AppLockScreen: React.FC<AppLockScreenProps> = ({
  pinHash,
  biometricEnabled,
  onUnlock,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [bioMsg, setBioMsg] = useState('');

  const handleDigit = async (digit: string) => {
    triggerHaptic(20);
    setError('');
    const next = (pin + digit).slice(0, 4);
    setPin(next);
    if (next.length === 4) {
      const hashed = await hashPin(next);
      if (hashed === pinHash) {
        triggerHaptic([35, 30, 55]);
        onUnlock();
      } else {
        triggerHaptic([120, 40, 120]);
        setError('ভুল পিন — অনুগ্রহ করে আবার চেষ্টা করুন');
        setPin('');
      }
    }
  };

  const handleBackspace = () => {
    triggerHaptic(15);
    setPin((p) => p.slice(0, -1));
  };

  const handleBiometric = async () => {
    setBioMsg('');
    if (typeof navigator === 'undefined' || !navigator.credentials || !window.PublicKeyCredential) {
      setBioMsg('এই ব্রাউজারে বায়োমেট্রিক সমর্থিত নয় — পিন ব্যবহার করুন।');
      return;
    }
    try {
      const challenge = new Uint8Array(16);
      crypto.getRandomValues(challenge);
      await navigator.credentials.get({
        publicKey: {
          challenge,
          userVerification: 'preferred',
          timeout: 30000,
        },
      });
      onUnlock();
    } catch {
      setBioMsg('বায়োমেট্রিক যাচাই সম্পন্ন হয়নি — ৪ সংখ্যার পিন দিন।');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#081A36] via-[#0B2A4A] to-[#083C46] px-6 py-10 text-white">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-white p-1.5 shadow-xl shadow-cyan-500/20 ring-2 ring-cyan-300/60">
          <img
            src="/pwa-512x512.png"
            alt="Qalbe Salim Logo"
            className="h-full w-full rounded-full object-contain"
          />
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 text-cyan-300">
          <Lock className="h-4 w-4" />
          <span className="text-sm font-semibold">ক্বালবে সালীম সুরক্ষিত</span>
        </div>
        <h1 className="mt-1 text-xl font-bold text-white">আপনার ৪ সংখ্যার পিন দিন</h1>

        <div className="mt-6 flex items-center justify-center gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-4 w-4 rounded-full border-2 transition-all ${
                pin.length > idx
                  ? 'scale-110 border-cyan-300 bg-emerald-400'
                  : 'border-sky-400/50 bg-transparent'
              }`}
            />
          ))}
        </div>

        {error && <p className="mt-4 text-xs font-medium text-sky-200">{error}</p>}
        {bioMsg && <p className="mt-3 text-xs text-cyan-200">{bioMsg}</p>}

        <div className="mt-8 grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="flex min-h-[60px] items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-xl font-bold text-white backdrop-blur-md transition-transform hover:bg-white/18 active:scale-95"
            >
              {toBnDigits(d)}
            </button>
          ))}

          {biometricEnabled ? (
            <button
              type="button"
              onClick={handleBiometric}
              className="flex min-h-[60px] items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/20 text-cyan-200 transition-transform hover:bg-cyan-500/30 active:scale-95"
              aria-label="ফিঙ্গারপ্রিন্ট আনলক"
            >
              <Fingerprint className="h-6 w-6" />
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="flex min-h-[60px] items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-xl font-bold text-white backdrop-blur-md transition-transform hover:bg-white/18 active:scale-95"
          >
            {toBnDigits('0')}
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            className="flex min-h-[60px] items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-sky-100 transition-transform hover:bg-white/18 active:scale-95"
            aria-label="মুছুন"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
