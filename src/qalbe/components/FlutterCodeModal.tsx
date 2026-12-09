import React, { useState } from 'react';
import { Check, Code2, Copy, X } from 'lucide-react';
import { FLUTTER_STARTER_FILES } from '../data/flutterStarterCode';

interface FlutterCodeModalProps {
  open: boolean;
  onClose: () => void;
}

export const FlutterCodeModal: React.FC<FlutterCodeModalProps> = ({ open, onClose }) => {
  const [activeId, setActiveId] = useState(FLUTTER_STARTER_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const currentFile =
    FLUTTER_STARTER_FILES.find((f) => f.id === activeId) || FLUTTER_STARTER_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFile.code);
      setCopiedId(currentFile.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061124]/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Flutter Android স্টার্টার কোড"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#1E3A60] bg-[#071529] text-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#193356] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-cyan-300" />
            <div>
              <h2 className="text-base font-bold text-white">
                Qalbe Salim — Flutter Android কোড (org.nayagram.qalbesalim)
              </h2>
              <p className="text-xs text-sky-200/80">
                NayaGramPlatform/QalbeSalim-এ পুশ করা হয়েছে · GPL-3.0 ওপেন সোর্স
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl border border-white/15 text-sky-100 hover:bg-white/10"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[#193356] bg-[#0B1E38] px-5 py-3">
          {FLUTTER_STARTER_FILES.map((file) => (
            <button
              key={file.id}
              type="button"
              onClick={() => setActiveId(file.id)}
              className={`min-h-[36px] cursor-pointer rounded-xl px-3 py-1.5 font-display text-xs font-semibold whitespace-nowrap transition-colors ${
                file.id === currentFile.id
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-[#051B2C]'
                  : 'border border-[#203F68] text-sky-100 hover:bg-white/10'
              }`}
            >
              {file.filename.split('/').pop()}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 bg-[#0D2340] px-5 py-2.5 text-xs">
          <span className="truncate font-semibold text-cyan-200">
            {currentFile.titleBn} —{' '}
            <span className="font-display text-sky-100">{currentFile.filename}</span>
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B5ED7] px-3 py-1.5 font-semibold text-white hover:bg-[#094DB2]"
          >
            {copiedId === currentFile.id ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                কপি হয়েছে
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                কোড কপি করুন
              </>
            )}
          </button>
        </div>

        <pre className="flex-1 overflow-auto bg-[#040E1D] p-5 font-mono text-xs leading-relaxed text-[#E2F0FC]">
          <code>{currentFile.code}</code>
        </pre>
      </div>
    </div>
  );
};
