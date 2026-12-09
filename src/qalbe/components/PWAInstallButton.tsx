import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="qs-btn-primary min-h-[40px] px-3.5 py-2 text-xs"
      >
        <Download className="h-3.5 w-3.5" />
        অ্যাপ ইনস্টল
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="qs-btn-ghost min-h-[40px] px-3 py-1.5 text-xs"
        >
          <Download className="h-3.5 w-3.5 text-[#0891B2] dark:text-cyan-300" />
          হোম স্ক্রিনে যোগ
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061020]/70 p-4 backdrop-blur-sm">
            <div className="qs-surface w-full max-w-sm p-6">
              <h3 className="text-lg font-bold text-[#0C213A] dark:text-white">
                iPhone / iPad-এ ইনস্টল করুন
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#46617E] dark:text-[#B9D0E8]">
                ১. Safari নিচের <strong>Share</strong> বাটনে চাপুন।<br />
                ২. নিচে স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="qs-btn-primary mt-5 min-h-[44px] w-full"
              >
                বুঝেছি
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-2xl bg-[#0B3A75] px-4 py-2.5 text-xs font-semibold text-white shadow-lg ring-1 ring-cyan-400/40 md:bottom-4">
      <WifiOff className="h-3.5 w-3.5 text-cyan-300" />
      সম্পূর্ণ অফলাইন মোড চালু — সব ডাটা ফোনেই সুরক্ষিত
    </div>
  );
};
