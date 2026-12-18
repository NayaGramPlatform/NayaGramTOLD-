import React, { useRef, useState } from 'react';
import { ArrowUp, Hand, Sparkles, Zap } from 'lucide-react';
import { GameModeId, LiveSessionStats } from '../types';
import { VirtualInputState } from './QSViewport';
import { gameSynth } from '../audio/soundSynth';

interface AstravaTouchControlsProps {
  mode: GameModeId;
  stats: LiveSessionStats;
  isBn: boolean;
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
}

export const AstravaTouchControls: React.FC<AstravaTouchControlsProps> = ({
  mode,
  stats,
  isBn,
  virtualInputRef,
}) => {
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const lookPointerIdRef = useRef<number | null>(null);
  const lookLastRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [sprintActive, setSprintActive] = useState(false);

  const supportsMovement =
    mode === 'adventure' || mode === 'openworld' || mode === 'racing' || mode === 'creative';

  if (!supportsMovement) return null;

  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const el = joyBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius && dist > 0) {
      const ratio = maxRadius / dist;
      dx *= ratio;
      dy *= ratio;
    }

    const normX = maxRadius > 0 ? dx / maxRadius : 0;
    const normY = maxRadius > 0 ? dy / maxRadius : 0;
    const deadzone = 0.08;

    virtualInputRef.current.moveX = Math.abs(normX) < deadzone ? 0 : Number(normX.toFixed(3));
    virtualInputRef.current.moveY = Math.abs(normY) < deadzone ? 0 : Number(normY.toFixed(3));
    setKnobOffset({ x: dx, y: dy });
  };

  const resetJoystick = () => {
    joyPointerIdRef.current = null;
    virtualInputRef.current.moveX = 0;
    virtualInputRef.current.moveY = 0;
    setKnobOffset({ x: 0, y: 0 });
  };

  const showInteract =
    (mode === 'adventure' && stats.canInteract) || mode === 'creative';

  return (
    <>
      {/* Transparent Right-Side Camera Orbit Drag Pad (never blocks center play or buttons) */}
      {(mode === 'adventure' || mode === 'openworld') && (
        <div
          aria-label={isBn ? 'ক্যামেরা ঘোরানোর অংশ' : 'Camera Orbit Touch Zone'}
          onPointerDown={(e) => {
            gameSynth.unlock();
            lookPointerIdRef.current = e.pointerId;
            lookLastRef.current = { x: e.clientX, y: e.clientY };
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Pointer capture optional fallback
            }
          }}
          onPointerMove={(e) => {
            if (lookPointerIdRef.current !== e.pointerId) return;
            const dx = e.clientX - lookLastRef.current.x;
            const dy = e.clientY - lookLastRef.current.y;
            lookLastRef.current = { x: e.clientX, y: e.clientY };
            virtualInputRef.current.lookDeltaX += dx;
            virtualInputRef.current.lookDeltaY += dy;
          }}
          onPointerUp={(e) => {
            if (lookPointerIdRef.current === e.pointerId) {
              lookPointerIdRef.current = null;
            }
          }}
          onPointerCancel={() => {
            lookPointerIdRef.current = null;
          }}
          className="absolute right-0 top-20 bottom-40 z-10 w-[44%] touch-none"
        />
      )}

      {/* Bottom-Left Analog Virtual Joystick */}
      <div className="pointer-events-auto absolute bottom-20 left-3 z-20 flex flex-col items-center gap-2 sm:bottom-24 sm:left-5">
        <button
          type="button"
          onClick={() => {
            gameSynth.unlock();
            gameSynth.play('ui');
            const next = !sprintActive;
            setSprintActive(next);
            virtualInputRef.current.sprintHeld = next;
          }}
          className={`flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border px-3 py-1 text-[11px] font-extrabold transition-colors ${
            sprintActive
              ? 'border-cyan-300 bg-cyan-600 text-white shadow-lg shadow-cyan-500/30'
              : 'border-cyan-400/35 bg-[#06162D]/90 text-cyan-200 hover:border-cyan-400'
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          {isBn ? (sprintActive ? 'স্প্রিন্ট চালু' : 'স্প্রিন্ট') : sprintActive ? 'Sprint ON' : 'Sprint'}
        </button>

        <div
          ref={joyBaseRef}
          onPointerDown={(e) => {
            e.preventDefault();
            gameSynth.unlock();
            joyPointerIdRef.current = e.pointerId;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore capture failure
            }
            updateJoystickFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (joyPointerIdRef.current !== e.pointerId) return;
            updateJoystickFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (joyPointerIdRef.current === e.pointerId) {
              resetJoystick();
            }
          }}
          onPointerCancel={resetJoystick}
          className="relative flex h-28 w-28 touch-none items-center justify-center rounded-full border-2 border-cyan-400/45 bg-[#06162D]/78 shadow-2xl shadow-cyan-950/50 backdrop-blur-sm"
          role="slider"
          aria-label={isBn ? 'ভার্চুয়াল জয়স্টিক' : 'Virtual Movement Joystick'}
          aria-valuetext={`${Math.round(virtualInputRef.current.moveX * 100)},${Math.round(
            virtualInputRef.current.moveY * 100
          )}`}
        >
          <div className="pointer-events-none absolute inset-3 rounded-full border border-cyan-400/20" />
          <div
            className="pointer-events-none flex h-12 w-12 items-center justify-center rounded-full border border-cyan-200/80 bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/40"
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
          >
            <div className="h-3 w-3 rounded-full bg-white/90" />
          </div>
        </div>
      </div>

      {/* Bottom-Right Ergonomic Action Cluster */}
      {(mode === 'adventure' || mode === 'openworld' || mode === 'creative') && (
        <div className="pointer-events-auto absolute bottom-20 right-3 z-20 flex flex-col items-end gap-2.5 sm:bottom-24 sm:right-5">
          {showInteract && (
            <button
              type="button"
              onPointerDown={() => {
                gameSynth.unlock();
                if (mode === 'creative') {
                  virtualInputRef.current.placeQueued = true;
                } else {
                  virtualInputRef.current.interactQueued = true;
                }
              }}
              className="flex min-h-[48px] cursor-pointer items-center gap-2 rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xl shadow-emerald-950/50 active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {mode === 'creative'
                  ? isBn
                    ? 'স্থাপনা বসান (E)'
                    : 'Place Build (E)'
                  : isBn
                    ? stats.interactLabelBn ?? 'সক্রিয় করুন (E)'
                    : stats.interactLabelEn ?? 'Interact (E)'}
              </span>
            </button>
          )}

          <div className="flex items-end gap-2">
            {(mode === 'adventure' || mode === 'openworld') && (
              <>
                <button
                  type="button"
                  onPointerDown={() => {
                    gameSynth.unlock();
                    virtualInputRef.current.crouching = true;
                  }}
                  onPointerUp={() => {
                    virtualInputRef.current.crouching = false;
                  }}
                  onPointerLeave={() => {
                    virtualInputRef.current.crouching = false;
                  }}
                  onPointerCancel={() => {
                    virtualInputRef.current.crouching = false;
                  }}
                  className="flex h-12 min-w-[48px] cursor-pointer items-center justify-center rounded-2xl border border-cyan-400/35 bg-[#06162D]/90 px-3 text-xs font-bold text-cyan-200 hover:border-cyan-400 active:scale-95"
                >
                  {isBn ? 'নিচু' : 'Crouch'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    gameSynth.unlock();
                    gameSynth.play('ui');
                    virtualInputRef.current.waveQueued = true;
                  }}
                  className="flex h-12 min-w-[48px] cursor-pointer items-center justify-center gap-1 rounded-2xl border border-violet-400/45 bg-violet-700/85 px-3 text-xs font-bold text-white hover:bg-violet-600 active:scale-95"
                  aria-label="Wave"
                >
                  <Hand className="h-4 w-4" />
                  <span className="hidden sm:inline">{isBn ? 'সালাম' : 'Wave'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onPointerDown={() => {
                gameSynth.unlock();
                virtualInputRef.current.jumpQueued = true;
              }}
              className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full border-2 border-cyan-300/70 bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-xl shadow-cyan-950/50 active:scale-95"
              aria-label={isBn ? 'লাফ দিন' : 'Jump'}
            >
              <ArrowUp className="h-5 w-5" />
              <span className="text-[11px] font-extrabold">{isBn ? 'লাফ' : 'Jump'}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
