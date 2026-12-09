import React, { useEffect, useState } from 'react';
import { Compass, Navigation, X } from 'lucide-react';
import { toBnDigits, triggerHaptic } from '../storage/localVault';

interface QiblaCity {
  nameBn: string;
  lat: number;
  lon: number;
}

const OFFLINE_CITIES: QiblaCity[] = [
  { nameBn: 'ঢাকা', lat: 23.8103, lon: 90.4125 },
  { nameBn: 'চট্টগ্রাম', lat: 22.3569, lon: 91.7832 },
  { nameBn: 'সিলেট', lat: 24.8949, lon: 91.8687 },
  { nameBn: 'খুলনা', lat: 22.8456, lon: 89.5403 },
  { nameBn: 'রাজশাহী', lat: 24.3745, lon: 88.6042 },
  { nameBn: 'রংপুর', lat: 25.7439, lon: 89.2752 },
  { nameBn: 'বরিশাল', lat: 22.701, lon: 90.3535 },
  { nameBn: 'লন্ডন', lat: 51.5074, lon: -0.1278 },
  { nameBn: 'নিউ ইয়র্ক', lat: 40.7128, lon: -74.006 },
];

const KAABA_LAT = 21.422487;
const KAABA_LON = 39.826206;

function computeQiblaBearing(lat: number, lon: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const lat1 = toRad(lat);
  const lat2 = toRad(KAABA_LAT);
  const dLon = toRad(KAABA_LON - lon);
  const y = Math.sin(dLon);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

interface QiblaCompassModalProps {
  open: boolean;
  onClose: () => void;
}

export const QiblaCompassModal: React.FC<QiblaCompassModalProps> = ({ open, onClose }) => {
  const [city, setCity] = useState<QiblaCity>(OFFLINE_CITIES[0]);
  const [heading, setHeading] = useState<number>(0);
  const [liveSensor, setLiveSensor] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;
    const handler = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number' && !Number.isNaN(webkitHeading)) {
        setHeading(webkitHeading);
        setLiveSensor(true);
      } else if (typeof event.alpha === 'number' && !Number.isNaN(event.alpha)) {
        setHeading((360 - event.alpha) % 360);
        setLiveSensor(true);
      }
    };
    window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [open]);

  if (!open) return null;

  const qiblaBearing = computeQiblaBearing(city.lat, city.lon);
  const relativeAngle = (qiblaBearing - heading + 360) % 360;
  const aligned = relativeAngle < 8 || relativeAngle > 352;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040E22]/90 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="কিবলা কম্পাস"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-b from-[#061838] via-[#08244A] to-[#063A48] p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-white shadow-lg shadow-cyan-500/30">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">কিবলা কম্পাস (১০০% অফলাইন)</h2>
              <p className="text-xs text-sky-200/85">পবিত্র কাবা শরীফ · গ্রেট-সার্কেল কোণ</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-sky-100 hover:bg-white/20"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {OFFLINE_CITIES.map((c) => {
            const active = c.nameBn === city.nameBn;
            return (
              <button
                key={c.nameBn}
                type="button"
                onClick={() => {
                  triggerHaptic(20);
                  setCity(c);
                }}
                className={`min-h-[34px] cursor-pointer rounded-xl px-3 py-1 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-md shadow-cyan-500/25'
                    : 'border border-white/15 bg-white/8 text-sky-100 hover:bg-white/15'
                }`}
              >
                {c.nameBn}
              </button>
            );
          })}
        </div>

        <div className="my-6 flex flex-col items-center">
          <div
            className={`relative flex h-64 w-64 items-center justify-center rounded-full border-4 transition-all duration-300 ${
              aligned
                ? 'border-emerald-400 bg-emerald-950/50 shadow-[0_0_45px_rgba(16,185,129,0.4)]'
                : 'border-cyan-400/80 bg-[#05152F]/80 shadow-[0_0_40px_rgba(34,211,238,0.28)]'
            }`}
          >
            {/* Rotating Cardinal Ring */}
            <div
              className="absolute inset-3 transition-transform duration-150"
              style={{ transform: `rotate(${-heading}deg)` }}
            >
              <span className="absolute left-1/2 top-0 -translate-x-1/2 text-sm font-extrabold text-cyan-300">
                উ
              </span>
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-xs font-bold text-white/60">
                দ
              </span>
              <span className="absolute right-0 top-1/2 -translate-y-1/2 text-xs font-bold text-white/60">
                পূ
              </span>
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-xs font-bold text-white/60">
                প
              </span>
            </div>

            {/* Inner ticks ring */}
            <div className="h-44 w-44 rounded-full border border-dashed border-white/20" />

            {/* Kaaba Needle */}
            <div
              className="absolute inset-0 flex items-center justify-center transition-transform duration-150"
              style={{ transform: `rotate(${relativeAngle}deg)` }}
            >
              <div className="flex flex-col items-center pb-14">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 text-[#052136] shadow-lg shadow-emerald-400/40">
                  <Navigation className="h-5 w-5 fill-current" />
                </div>
                <div className="h-16 w-1.5 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400" />
              </div>
            </div>

            <div className="z-10 h-4 w-4 rounded-full bg-white shadow" />
          </div>

          <div className="mt-5 w-full rounded-2xl border border-white/15 bg-white/8 p-4 text-center">
            <p className={`text-base font-bold ${aligned ? 'text-emerald-300' : 'text-white'}`}>
              {aligned
                ? 'আলহামদুলিল্লাহ! কিবলার দিক মিলেছে'
                : `${city.nameBn} থেকে পবিত্র কাবা শরীফের কোণ`}
            </p>
            <p className="mt-1 font-display text-lg font-bold text-cyan-300 tabular-nums">
              {toBnDigits(qiblaBearing.toFixed(1))}° (উত্তর থেকে ঘড়ির কাঁটার দিকে)
            </p>
            {!liveSensor && (
              <div className="mt-3">
                <label className="mb-1 block text-[11px] text-sky-200/80">
                  ডেস্কটপ প্রিভিউ — উত্তর দিক ঘুরিয়ে দেখুন ({toBnDigits(Math.round(heading))}°)
                </label>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={Math.round(heading)}
                  onChange={(e) => setHeading(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
