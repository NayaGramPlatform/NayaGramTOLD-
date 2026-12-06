#!/usr/bin/env node
/**
 * Idempotent patcher adding:
 *  1. Studio-grade real-time Voice Changer across:
 *     - Audio Calls (1-on-1 VoIP)
 *     - Video Calls (1-on-1 VoIP Video)
 *     - Group Calls & Live Streams (WebRTC modern JavaAudioDeviceModule + legacy WebRtcAudioRecord)
 *     - Video Voice Messages / Round Video Notes (RoundVideoCodecRecorder + CameraView)
 *     - Live in-call Voice Changer picker button in VoIPFragment & GroupCallActivity
 *     - Per-scope Calls & Live / Video Messages toggles in Voice Studio Pro dialog
 *  2. Helpful new-number login guidance in LoginActivity when Telegram's server returns
 *     in-app code (AUTH_TYPE_MESSAGE) with no SMS/email fallback for a brand-new phone number.
 *
 * Usage: node scripts/apply-voice-changer-and-login-ux.mjs <repoDir>
 */

import fs from 'node:fs';
import path from 'node:path';

const repoDir = process.argv[2];
if (!repoDir) {
  console.error('Usage: node scripts/apply-voice-changer-and-login-ux.mjs <repoDir>');
  process.exit(1);
}

const changed = [];

function patchFile(relPath, transform) {
  const fullPath = path.join(repoDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing target file: ${relPath}`);
  }
  const before = fs.readFileSync(fullPath, 'utf8');
  const after = transform(before);
  if (after !== before) {
    fs.writeFileSync(fullPath, after, 'utf8');
    changed.push(relPath);
    console.log(`[ng-patch] Patched: ${relPath}`);
  } else {
    console.log(`[ng-patch] Already clean: ${relPath}`);
  }
}

function replaceOnce(src, needle, replacement, label) {
  const idx = src.indexOf(needle);
  if (idx === -1) {
    throw new Error(`Anchor not found for [${label}]`);
  }
  if (src.indexOf(needle, idx + needle.length) !== -1) {
    throw new Error(`Anchor matched multiple times for [${label}]`);
  }
  return src.slice(0, idx) + replacement + src.slice(idx + needle.length);
}

// ============================================================================
// 1. NGVoiceChangerManager.java — Real-time Calls, Live & Video Message Engine
// ============================================================================
patchFile('TMessagesProj/src/main/java/org/nayagram/platform/audio/NGVoiceChangerManager.java', (src) => {
  let out = src;

  // 1a. Add pref keys & cached flags & real-time DSP fields
  if (!out.includes('KEY_ENABLE_CALLS')) {
    out = replaceOnce(
      out,
      '    private static final String KEY_AUTO_DEMO = "voice_auto_demo_en";\n',
      '    private static final String KEY_AUTO_DEMO = "voice_auto_demo_en";\n' +
        '    private static final String KEY_ENABLE_CALLS = "voice_enable_calls_v1";\n' +
        '    private static final String KEY_ENABLE_VIDEO_MSG = "voice_enable_video_msg_v1";\n',
      'NGVoiceChangerManager keys'
    );
  }

  if (!out.includes('CALL_DSP_LOCK')) {
    out = replaceOnce(
      out,
      '    private static volatile int cachedMode = -1;\n\n    private static final Object DSP_LOCK = new Object();',
      '    private static volatile int cachedMode = -1;\n' +
        '    private static volatile int cachedCallsEnabled = -1;\n' +
        '    private static volatile int cachedVideoMsgEnabled = -1;\n' +
        '    private static volatile int configVersion = 1;\n\n' +
        '    private static final Object DSP_LOCK = new Object();\n' +
        '    private static final Object CALL_DSP_LOCK = new Object();\n' +
        '    private static StudioDsp callDsp = null;\n' +
        '    private static int callDspMode = MODE_NORMAL;\n' +
        '    private static int callDspSampleRate = DEFAULT_SAMPLE_RATE;\n' +
        '    private static int callDspConfigVersion = -1;\n' +
        '    private static short[] callScratchIn = new short[0];\n' +
        '    private static short[] callScratchInterleaved = new short[0];\n\n' +
        '    private static final Object VIDEO_DSP_LOCK = new Object();\n' +
        '    private static StudioDsp videoDsp = null;\n' +
        '    private static int videoDspMode = MODE_NORMAL;\n' +
        '    private static int videoDspSampleRate = DEFAULT_SAMPLE_RATE;\n' +
        '    private static int videoDspConfigVersion = -1;\n' +
        '    private static short[] videoScratchIn = new short[0];\n' +
        '    private static short[] videoScratchInterleaved = new short[0];',
      'NGVoiceChangerManager realtime fields'
    );
  }

  // 1b. Bump configVersion in setSelectedMode, setNoiseGateEnabled, saveCustomParams, resetCustomParams
  if (!out.includes('cachedMode = mode;\n        configVersion++;')) {
    out = replaceOnce(
      out,
      '        cachedMode = mode;\n        try {',
      '        cachedMode = mode;\n        configVersion++;\n        try {',
      'setSelectedMode bump configVersion'
    );
  }
  if (!out.includes('putBoolean(KEY_NOISE_GATE, enabled).apply();\n        } catch (Throwable ignored) {}\n        configVersion++;')) {
    out = replaceOnce(
      out,
      '            if (prefs != null) prefs.edit().putBoolean(KEY_NOISE_GATE, enabled).apply();\n        } catch (Throwable ignored) {}',
      '            if (prefs != null) prefs.edit().putBoolean(KEY_NOISE_GATE, enabled).apply();\n        } catch (Throwable ignored) {}\n        configVersion++;',
      'setNoiseGateEnabled bump configVersion'
    );
  }
  if (!out.includes('saveCustomParams') || !out.includes('.putFloat(KEY_FX_PREFIX + mode, clamp(fxMix, 0f, 1f))\n                        .apply();\n            }\n        } catch (Throwable ignored) {}\n        configVersion++;')) {
    out = replaceOnce(
      out,
      '                        .putFloat(KEY_FX_PREFIX + mode, clamp(fxMix, 0f, 1f))\n                        .apply();\n            }\n        } catch (Throwable ignored) {}',
      '                        .putFloat(KEY_FX_PREFIX + mode, clamp(fxMix, 0f, 1f))\n                        .apply();\n            }\n        } catch (Throwable ignored) {}\n        configVersion++;',
      'saveCustomParams bump configVersion'
    );
  }
  if (!out.includes('.remove(KEY_FX_PREFIX + mode)\n                        .apply();\n            }\n        } catch (Throwable ignored) {}\n        configVersion++;')) {
    out = replaceOnce(
      out,
      '                        .remove(KEY_FX_PREFIX + mode)\n                        .apply();\n            }\n        } catch (Throwable ignored) {}',
      '                        .remove(KEY_FX_PREFIX + mode)\n                        .apply();\n            }\n        } catch (Throwable ignored) {}\n        configVersion++;',
      'resetCustomParams bump configVersion'
    );
  }

  // 1c. Add scope getter/setter helpers right after setAutoDemoEnabled
  if (!out.includes('public static boolean isEnabledForCalls(')) {
    out = replaceOnce(
      out,
      '    public static void setAutoDemoEnabled(Context context, boolean enabled) {\n        try {\n            SharedPreferences prefs = getPrefs(context);\n            if (prefs != null) prefs.edit().putBoolean(KEY_AUTO_DEMO, enabled).apply();\n        } catch (Throwable ignored) {}\n    }\n',
      '    public static void setAutoDemoEnabled(Context context, boolean enabled) {\n        try {\n            SharedPreferences prefs = getPrefs(context);\n            if (prefs != null) prefs.edit().putBoolean(KEY_AUTO_DEMO, enabled).apply();\n        } catch (Throwable ignored) {}\n    }\n\n' +
        '    public static boolean isEnabledForCalls(Context context) {\n' +
        '        int cached = cachedCallsEnabled;\n' +
        '        if (cached != -1) return cached == 1;\n' +
        '        try {\n' +
        '            SharedPreferences prefs = getPrefs(context);\n' +
        '            boolean enabled = prefs == null || prefs.getBoolean(KEY_ENABLE_CALLS, true);\n' +
        '            cachedCallsEnabled = enabled ? 1 : 0;\n' +
        '            return enabled;\n' +
        '        } catch (Throwable ignored) {\n' +
        '            return true;\n' +
        '        }\n' +
        '    }\n\n' +
        '    public static void setEnabledForCalls(Context context, boolean enabled) {\n' +
        '        cachedCallsEnabled = enabled ? 1 : 0;\n' +
        '        configVersion++;\n' +
        '        try {\n' +
        '            SharedPreferences prefs = getPrefs(context);\n' +
        '            if (prefs != null) prefs.edit().putBoolean(KEY_ENABLE_CALLS, enabled).apply();\n' +
        '        } catch (Throwable ignored) {}\n' +
        '        resetCallSession();\n' +
        '    }\n\n' +
        '    public static boolean isEnabledForVideoMessages(Context context) {\n' +
        '        int cached = cachedVideoMsgEnabled;\n' +
        '        if (cached != -1) return cached == 1;\n' +
        '        try {\n' +
        '            SharedPreferences prefs = getPrefs(context);\n' +
        '            boolean enabled = prefs == null || prefs.getBoolean(KEY_ENABLE_VIDEO_MSG, true);\n' +
        '            cachedVideoMsgEnabled = enabled ? 1 : 0;\n' +
        '            return enabled;\n' +
        '        } catch (Throwable ignored) {\n' +
        '            return true;\n' +
        '        }\n' +
        '    }\n\n' +
        '    public static void setEnabledForVideoMessages(Context context, boolean enabled) {\n' +
        '        cachedVideoMsgEnabled = enabled ? 1 : 0;\n' +
        '        configVersion++;\n' +
        '        try {\n' +
        '            SharedPreferences prefs = getPrefs(context);\n' +
        '            if (prefs != null) prefs.edit().putBoolean(KEY_ENABLE_VIDEO_MSG, enabled).apply();\n' +
        '        } catch (Throwable ignored) {}\n' +
        '        resetVideoMessageSession();\n' +
        '    }\n\n' +
        '    public static boolean isActiveForCalls(Context context) {\n' +
        '        return getSelectedMode(context) != MODE_NORMAL && isEnabledForCalls(context);\n' +
        '    }\n',
      'NGVoiceChangerManager scope helpers'
    );
  }

  // 1d. Update dialog subtitle & add Calls & Live / Video Messages scope toggle row
  if (!out.includes('Calls & Live: ON')) {
    out = replaceOnce(
      out,
      '        subTitle.setText("Noise-gated clarity • Tap any voice for English demo");',
      '        subTitle.setText("Voice & Video Messages • Audio/Video Calls • Live Streams");',
      'NGVoiceChangerManager subtitle'
    );

    out = replaceOnce(
      out,
      '        headerCard.addView(toolsRow);\n\n        LinearLayout.LayoutParams headerCardLp =',
      '        headerCard.addView(toolsRow);\n\n' +
        '        // Live scope toggles: Calls & Live Streaming + Video Voice Messages\n' +
        '        LinearLayout scopeRow = new LinearLayout(context);\n' +
        '        scopeRow.setOrientation(LinearLayout.HORIZONTAL);\n' +
        '        scopeRow.setPadding(0, AndroidUtilities.dp(7), 0, 0);\n\n' +
        '        final boolean[] callsOn = new boolean[] { isEnabledForCalls(context) };\n' +
        '        final TextView callsScopeBtn = makeChip(context, "", isDark);\n' +
        '        Runnable refreshCallsScopeChip = () -> {\n' +
        '            callsScopeBtn.setText(callsOn[0] ? "Calls & Live: ON" : "Calls & Live: OFF");\n' +
        '            if (callsOn[0]) {\n' +
        '                styleGradientChip(callsScopeBtn, 0xFF059669, 0xFF10B981);\n' +
        '            } else {\n' +
        '                styleChip(callsScopeBtn, false, 0xFF10B981, isDark);\n' +
        '            }\n' +
        '            setChipIcon(\n' +
        '                    callsScopeBtn,\n' +
        '                    callsOn[0] ? NGVoiceIcons.ACTION_SPEAKER_ON : NGVoiceIcons.ACTION_SPEAKER_OFF,\n' +
        '                    callsOn[0] ? Color.WHITE : (isDark ? 0xFF94A3B8 : 0xFF475569)\n' +
        '            );\n' +
        '        };\n' +
        '        refreshCallsScopeChip.run();\n' +
        '        callsScopeBtn.setOnClickListener(v -> {\n' +
        '            callsOn[0] = !callsOn[0];\n' +
        '            setEnabledForCalls(context, callsOn[0]);\n' +
        '            refreshCallsScopeChip.run();\n' +
        '            if (onChanged != null) onChanged.run();\n' +
        '        });\n' +
        '        scopeRow.addView(callsScopeBtn, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));\n\n' +
        '        final boolean[] videoMsgOn = new boolean[] { isEnabledForVideoMessages(context) };\n' +
        '        final TextView videoScopeBtn = makeChip(context, "", isDark);\n' +
        '        Runnable refreshVideoScopeChip = () -> {\n' +
        '            videoScopeBtn.setText(videoMsgOn[0] ? "Video Msg: ON" : "Video Msg: OFF");\n' +
        '            if (videoMsgOn[0]) {\n' +
        '                styleGradientChip(videoScopeBtn, 0xFFD97706, 0xFFF59E0B);\n' +
        '            } else {\n' +
        '                styleChip(videoScopeBtn, false, 0xFFF59E0B, isDark);\n' +
        '            }\n' +
        '            setChipIcon(\n' +
        '                    videoScopeBtn,\n' +
        '                    NGVoiceIcons.ACTION_SEND_VOICE,\n' +
        '                    videoMsgOn[0] ? Color.WHITE : (isDark ? 0xFF94A3B8 : 0xFF475569)\n' +
        '            );\n' +
        '        };\n' +
        '        refreshVideoScopeChip.run();\n' +
        '        videoScopeBtn.setOnClickListener(v -> {\n' +
        '            videoMsgOn[0] = !videoMsgOn[0];\n' +
        '            setEnabledForVideoMessages(context, videoMsgOn[0]);\n' +
        '            refreshVideoScopeChip.run();\n' +
        '            if (onChanged != null) onChanged.run();\n' +
        '        });\n' +
        '        LinearLayout.LayoutParams videoScopeLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);\n' +
        '        videoScopeLp.leftMargin = AndroidUtilities.dp(8);\n' +
        '        scopeRow.addView(videoScopeBtn, videoScopeLp);\n\n' +
        '        headerCard.addView(scopeRow);\n\n        LinearLayout.LayoutParams headerCardLp =',
      'NGVoiceChangerManager scopeRow'
    );
  }

  // 1e. Add real-time Call / Live Stream / Video Message PCM processors right after processPcmBuffer
  if (!out.includes('public static void processCallPcmBuffer(')) {
    out = replaceOnce(
      out,
      '    public static void resetSession() {\n        synchronized (DSP_LOCK) {\n            legacyDsp = null;\n            legacyDspMode = MODE_NORMAL;\n        }\n    }',
      '    public static void resetSession() {\n        synchronized (DSP_LOCK) {\n            legacyDsp = null;\n            legacyDspMode = MODE_NORMAL;\n        }\n        resetCallSession();\n        resetVideoMessageSession();\n    }\n\n' +
        '    public static void resetCallSession() {\n' +
        '        synchronized (CALL_DSP_LOCK) {\n' +
        '            callDsp = null;\n' +
        '            callDspMode = MODE_NORMAL;\n' +
        '            callDspConfigVersion = -1;\n' +
        '        }\n' +
        '    }\n\n' +
        '    public static void resetVideoMessageSession() {\n' +
        '        synchronized (VIDEO_DSP_LOCK) {\n' +
        '            videoDsp = null;\n' +
        '            videoDspMode = MODE_NORMAL;\n' +
        '            videoDspConfigVersion = -1;\n' +
        '        }\n' +
        '    }\n\n' +
        '    /**\n' +
        '     * Real-time fixed-length PCM16 voice changer for 1-on-1 Audio Calls, Video Calls,\n' +
        '     * Group Calls, and Live Streams. Locks speed to 1.0x for zero drift and handles\n' +
        '     * live preset/slider changes mid-call with ~10ms latency.\n' +
        '     */\n' +
        '    public static void processCallPcmBuffer(ByteBuffer buffer, int byteCount, int sampleRate, int channels) {\n' +
        '        if (buffer == null || byteCount < 2) return;\n' +
        '        try {\n' +
        '            Context ctx = ApplicationLoader.applicationContext;\n' +
        '            if (!isEnabledForCalls(ctx)) return;\n' +
        '            int mode = getSelectedMode(ctx);\n' +
        '            if (mode == MODE_NORMAL) return;\n' +
        '            final int sr = sampleRate > 0 ? sampleRate : DEFAULT_SAMPLE_RATE;\n' +
        '            final int ch = channels >= 2 ? 2 : 1;\n' +
        '            final int ver = configVersion;\n' +
        '            synchronized (CALL_DSP_LOCK) {\n' +
        '                if (callDsp == null || callDspMode != mode || callDspSampleRate != sr || callDspConfigVersion != ver) {\n' +
        '                    callDsp = new StudioDsp(\n' +
        '                            mode,\n' +
        '                            sr,\n' +
        '                            getCustomPitch(ctx, mode),\n' +
        '                            1.0f,\n' +
        '                            getCustomFxMix(ctx, mode),\n' +
        '                            isNoiseGateEnabled(ctx)\n' +
        '                    );\n' +
        '                    callDspMode = mode;\n' +
        '                    callDspSampleRate = sr;\n' +
        '                    callDspConfigVersion = ver;\n' +
        '                }\n' +
        '                callScratchIn = applyRealtimeFixedLocked(buffer, byteCount, ch, callDsp, callScratchIn, true);\n' +
        '            }\n' +
        '        } catch (Throwable ignored) {\n' +
        '            // Never destabilize urgent audio threads\n' +
        '        }\n' +
        '    }\n\n' +
        '    /**\n' +
        '     * Real-time lip-synced PCM16 voice changer for Video Voice Messages (Round Videos).\n' +
        '     * Locks speed to 1.0x so audio remains 100% synchronized with video frames.\n' +
        '     */\n' +
        '    public static void processVideoMessagePcmBuffer(ByteBuffer buffer, int byteCount, int sampleRate, int channels) {\n' +
        '        if (buffer == null || byteCount < 2) return;\n' +
        '        try {\n' +
        '            Context ctx = ApplicationLoader.applicationContext;\n' +
        '            if (!isEnabledForVideoMessages(ctx)) return;\n' +
        '            int mode = getSelectedMode(ctx);\n' +
        '            if (mode == MODE_NORMAL) return;\n' +
        '            final int sr = sampleRate > 0 ? sampleRate : DEFAULT_SAMPLE_RATE;\n' +
        '            final int ch = channels >= 2 ? 2 : 1;\n' +
        '            final int ver = configVersion;\n' +
        '            synchronized (VIDEO_DSP_LOCK) {\n' +
        '                if (videoDsp == null || videoDspMode != mode || videoDspSampleRate != sr || videoDspConfigVersion != ver) {\n' +
        '                    videoDsp = new StudioDsp(\n' +
        '                            mode,\n' +
        '                            sr,\n' +
        '                            getCustomPitch(ctx, mode),\n' +
        '                            1.0f,\n' +
        '                            getCustomFxMix(ctx, mode),\n' +
        '                            isNoiseGateEnabled(ctx)\n' +
        '                    );\n' +
        '                    videoDspMode = mode;\n' +
        '                    videoDspSampleRate = sr;\n' +
        '                    videoDspConfigVersion = ver;\n' +
        '                }\n' +
        '                videoScratchIn = applyRealtimeFixedLocked(buffer, byteCount, ch, videoDsp, videoScratchIn, false);\n' +
        '            }\n' +
        '        } catch (Throwable ignored) {\n' +
        '        }\n' +
        '    }\n\n' +
        '    private static short[] applyRealtimeFixedLocked(\n' +
        '            ByteBuffer buffer,\n' +
        '            int byteCount,\n' +
        '            int channels,\n' +
        '            StudioDsp dsp,\n' +
        '            short[] monoScratch,\n' +
        '            boolean isCallScope\n' +
        '    ) {\n' +
        '        final int totalShorts = byteCount >> 1;\n' +
        '        if (totalShorts <= 0) return monoScratch;\n' +
        '        final int prevPos = buffer.position();\n' +
        '        final int prevLimit = buffer.limit();\n' +
        '        final ByteOrder prevOrder = buffer.order();\n' +
        '        try {\n' +
        '            buffer.order(ByteOrder.nativeOrder());\n' +
        '            buffer.position(0);\n' +
        '            buffer.limit(totalShorts << 1);\n' +
        '            if (channels >= 2) {\n' +
        '                final int frames = totalShorts / 2;\n' +
        '                if (frames <= 0) return monoScratch;\n' +
        '                if (monoScratch.length < frames) {\n' +
        '                    monoScratch = new short[frames];\n' +
        '                }\n' +
        '                short[] interleaved = isCallScope ? callScratchInterleaved : videoScratchInterleaved;\n' +
        '                if (interleaved.length < totalShorts) {\n' +
        '                    interleaved = new short[totalShorts];\n' +
        '                    if (isCallScope) callScratchInterleaved = interleaved;\n' +
        '                    else videoScratchInterleaved = interleaved;\n' +
        '                }\n' +
        '                buffer.asShortBuffer().get(interleaved, 0, totalShorts);\n' +
        '                for (int i = 0; i < frames; i++) {\n' +
        '                    monoScratch[i] = (short) (((int) interleaved[i * 2] + (int) interleaved[i * 2 + 1]) >> 1);\n' +
        '                }\n' +
        '                short[] outMono = dsp.processFixedLength(monoScratch, frames);\n' +
        '                for (int i = 0; i < frames; i++) {\n' +
        '                    short s = outMono[i];\n' +
        '                    interleaved[i * 2] = s;\n' +
        '                    interleaved[i * 2 + 1] = s;\n' +
        '                }\n' +
        '                buffer.position(0);\n' +
        '                buffer.limit(totalShorts << 1);\n' +
        '                buffer.asShortBuffer().put(interleaved, 0, totalShorts);\n' +
        '            } else {\n' +
        '                if (monoScratch.length < totalShorts) {\n' +
        '                    monoScratch = new short[totalShorts];\n' +
        '                }\n' +
        '                buffer.asShortBuffer().get(monoScratch, 0, totalShorts);\n' +
        '                short[] outMono = dsp.processFixedLength(monoScratch, totalShorts);\n' +
        '                buffer.position(0);\n' +
        '                buffer.limit(totalShorts << 1);\n' +
        '                buffer.asShortBuffer().put(outMono, 0, totalShorts);\n' +
        '            }\n' +
        '            return monoScratch;\n' +
        '        } finally {\n' +
        '            buffer.order(prevOrder);\n' +
        '            buffer.limit(prevLimit);\n' +
        '            buffer.position(prevPos <= prevLimit ? prevPos : 0);\n' +
        '        }\n' +
        '    }',
      'NGVoiceChangerManager realtime methods'
    );
  }

  return out;
});

// ============================================================================
// 2. TMessagesProj_Modules/webrtc/.../org/webrtc/audio/WebRtcAudioRecord.java
// ============================================================================
patchFile('TMessagesProj_Modules/webrtc/src/main/java/org/webrtc/audio/WebRtcAudioRecord.java', (src) => {
  let out = src;
  if (out.includes('\nclass WebRtcAudioRecord {')) {
    out = replaceOnce(
      out,
      '\nclass WebRtcAudioRecord {',
      '\npublic class WebRtcAudioRecord {',
      'modern WebRtcAudioRecord public class'
    );
  }
  if (!out.includes('interface AudioFrameProcessor')) {
    out = replaceOnce(
      out,
      '  private volatile boolean microphoneMute;',
      '  public interface AudioFrameProcessor {\n' +
        '    void onAudioFrame(ByteBuffer byteBuffer, int bytesRead, int sampleRate, int channels);\n' +
        '  }\n\n' +
        '  private static volatile AudioFrameProcessor audioFrameProcessor;\n\n' +
        '  public static void setAudioFrameProcessor(@Nullable AudioFrameProcessor processor) {\n' +
        '    audioFrameProcessor = processor;\n' +
        '  }\n\n' +
        '  private volatile boolean microphoneMute;',
      'modern WebRtcAudioRecord AudioFrameProcessor'
    );
  }

  if (!out.includes('audioFrameProcessor;\n            if (processor != null)')) {
    out = replaceOnce(
      out,
      '          if (microphoneMute) {\n            byteBuffer.clear();\n            byteBuffer.put(emptyBytes);\n          }',
      '          if (microphoneMute) {\n            byteBuffer.clear();\n            byteBuffer.put(emptyBytes);\n          } else {\n            final AudioFrameProcessor processor = audioFrameProcessor;\n            if (processor != null) {\n              try {\n                processor.onAudioFrame(byteBuffer, bytesRead, audioRecord.getSampleRate(), audioRecord.getChannelCount());\n              } catch (Throwable ignored) {}\n            }\n          }',
      'modern WebRtcAudioRecord invoke processor'
    );
  }
  return out;
});

// ============================================================================
// 3. TMessagesProj/.../org/webrtc/voiceengine/WebRtcAudioRecord.java
// ============================================================================
patchFile('TMessagesProj/src/main/java/org/webrtc/voiceengine/WebRtcAudioRecord.java', (src) => {
  let out = src;
  if (!out.includes('NGVoiceChangerManager.processCallPcmBuffer')) {
    out = replaceOnce(
      out,
      '          if (microphoneMute) {\n            byteBuffer.clear();\n            byteBuffer.put(emptyBytes);\n          }',
      '          if (microphoneMute) {\n            byteBuffer.clear();\n            byteBuffer.put(emptyBytes);\n          } else {\n            org.nayagram.platform.audio.NGVoiceChangerManager.processCallPcmBuffer(\n                byteBuffer, bytesRead, audioRecord.getSampleRate(), audioRecord.getChannelCount());\n          }',
      'legacy WebRtcAudioRecord processCallPcmBuffer'
    );
  }
  if (!out.includes('NGVoiceChangerManager.resetCallSession()')) {
    out = replaceOnce(
      out,
      '    audioThread = new AudioRecordThread("AudioRecordJavaThread");',
      '    org.nayagram.platform.audio.NGVoiceChangerManager.resetCallSession();\n    audioThread = new AudioRecordThread("AudioRecordJavaThread");',
      'legacy WebRtcAudioRecord reset on start'
    );
    out = replaceOnce(
      out,
      '    releaseAudioResources(false);\n    return true;',
      '    org.nayagram.platform.audio.NGVoiceChangerManager.resetCallSession();\n    releaseAudioResources(false);\n    return true;',
      'legacy WebRtcAudioRecord reset on stop'
    );
  }
  return out;
});

// ============================================================================
// 4. CallAudioDevice.java — Route OpenSLES -> Java ADM when Calls Voice Changer ON
//    + Register AudioFrameProcessor on org.webrtc.audio.WebRtcAudioRecord
// ============================================================================
patchFile('TMessagesProj/src/main/java/org/telegram/messenger/voip/CallAudioDevice.java', (src) => {
  let out = src;
  if (out.includes('        final int mode;\n')) {
    out = replaceOnce(
      out,
      '        final int mode;\n',
      '        int mode;\n',
      'CallAudioDevice non-final mode'
    );
  }
  if (!out.includes('NGVoiceChangerManager.isEnabledForCalls')) {
    out = replaceOnce(
      out,
      '        if (mode != MODE_LEGACY) {',
      '        if (mode == MODE_OPENSLES && org.nayagram.platform.audio.NGVoiceChangerManager.isEnabledForCalls(ApplicationLoader.applicationContext)) {\n' +
        '            mode = MODE_JAVA;\n' +
        '        }\n' +
        '        if (mode != MODE_LEGACY) {',
      'CallAudioDevice prefer MODE_JAVA for voice changer'
    );
  }
  if (!out.includes('org.webrtc.audio.WebRtcAudioRecord.setAudioFrameProcessor')) {
    out = replaceOnce(
      out,
      '        try {\n            final boolean effects = !SharedConfig.disableVoiceAudioEffects;',
      '        try {\n' +
        '            org.webrtc.audio.WebRtcAudioRecord.setAudioFrameProcessor(\n' +
        '                org.nayagram.platform.audio.NGVoiceChangerManager::processCallPcmBuffer\n' +
        '            );\n' +
        '            org.nayagram.platform.audio.NGVoiceChangerManager.resetCallSession();\n' +
        '            final boolean effects = !SharedConfig.disableVoiceAudioEffects;',
      'CallAudioDevice register AudioFrameProcessor'
    );
  }
  return out;
});

// ============================================================================
// 5. RoundVideoCodecRecorder.java — Video Voice Messages (Camera2 / V2)
// ============================================================================
patchFile('TMessagesProj/src/main/java/org/telegram/utils/recorder/round/RoundVideoCodecRecorder.java', (src) => {
  let out = src;
  if (!out.includes('NGVoiceChangerManager.resetVideoMessageSession()')) {
    out = replaceOnce(
      out,
      '        audioRecord.startRecording();',
      '        org.nayagram.platform.audio.NGVoiceChangerManager.resetVideoMessageSession();\n        audioRecord.startRecording();',
      'RoundVideoCodecRecorder reset'
    );
  }
  if (!out.includes('NGVoiceChangerManager.processVideoMessagePcmBuffer')) {
    out = replaceOnce(
      out,
      '                int framesRead = bytesRead / AUDIO_BYTES_PER_FRAME;',
      '                org.nayagram.platform.audio.NGVoiceChangerManager.processVideoMessagePcmBuffer(buffer, bytesRead, AUDIO_SAMPLE_RATE, 1);\n                int framesRead = bytesRead / AUDIO_BYTES_PER_FRAME;',
      'RoundVideoCodecRecorder processVideoMessagePcmBuffer'
    );
  }
  return out;
});

// ============================================================================
// 6. CameraView.java — Video Voice Messages (Legacy CameraView)
// ============================================================================
patchFile('TMessagesProj/src/main/java/org/telegram/messenger/camera/CameraView.java', (src) => {
  let out = src;
  if (!out.includes('NGVoiceChangerManager.resetVideoMessageSession()')) {
    out = replaceOnce(
      out,
      '                audioRecorder.startRecording();',
      '                org.nayagram.platform.audio.NGVoiceChangerManager.resetVideoMessageSession();\n                audioRecorder.startRecording();',
      'CameraView resetVideoMessageSession'
    );
  }
  if (!out.includes('NGVoiceChangerManager.processVideoMessagePcmBuffer')) {
    out = replaceOnce(
      out,
      '                        readResult = audioRecorder.read(byteBuffer, 2048);\n                        if (readResult > 0 && a % 2 == 0) {',
      '                        readResult = audioRecorder.read(byteBuffer, 2048);\n' +
        '                        if (readResult > 0) {\n' +
        '                            org.nayagram.platform.audio.NGVoiceChangerManager.processVideoMessagePcmBuffer(byteBuffer, readResult, audioSampleRate, 1);\n' +
        '                            byteBuffer.position(0);\n' +
        '                        }\n' +
        '                        if (readResult > 0 && a % 2 == 0) {',
      'CameraView processVideoMessagePcmBuffer'
    );
  }
  return out;
});

// ============================================================================
// 7. VoIPFragment.java — Live Voice Changer button in 1-on-1 Audio & Video Calls
// ============================================================================
patchFile('TMessagesProj/src/main/java/org/telegram/ui/VoIPFragment.java', (src) => {
  let out = src;
  if (out.includes('private ImageView voiceChangerIcon;')) {
    return out;
  }

  out = replaceOnce(
    out,
    '    private ImageView backIcon;\n    private ImageView addIcon;',
    '    private ImageView backIcon;\n    private ImageView addIcon;\n    private ImageView voiceChangerIcon;',
    'VoIPFragment field'
  );

  out = replaceOnce(
    out,
    '        ((FrameLayout.LayoutParams) backIcon.getLayoutParams()).topMargin = lastInsets.getSystemWindowInsetTop();',
    '        ((FrameLayout.LayoutParams) backIcon.getLayoutParams()).topMargin = lastInsets.getSystemWindowInsetTop();\n' +
      '        if (voiceChangerIcon != null) {\n' +
      '            ((FrameLayout.LayoutParams) voiceChangerIcon.getLayoutParams()).topMargin = dp(56) + lastInsets.getSystemWindowInsetTop();\n' +
      '        }',
    'VoIPFragment setInsets'
  );

  out = replaceOnce(
    out,
    '        frameLayout.addView(backIcon, LayoutHelper.createFrame(56, 56, Gravity.TOP | Gravity.LEFT));\n        ScaleStateListAnimator.apply(backIcon);',
    '        frameLayout.addView(backIcon, LayoutHelper.createFrame(56, 56, Gravity.TOP | Gravity.LEFT));\n' +
      '        ScaleStateListAnimator.apply(backIcon);\n\n' +
      '        voiceChangerIcon = new ImageView(context);\n' +
      '        voiceChangerIcon.setBackground(Theme.createSelectorDrawable(ColorUtils.setAlphaComponent(Color.WHITE, (int) (255 * 0.3f))));\n' +
      '        voiceChangerIcon.setImageResource(R.drawable.ic_naya_voice);\n' +
      '        voiceChangerIcon.setPadding(dp(15), dp(15), dp(15), dp(15));\n' +
      '        voiceChangerIcon.setContentDescription("Voice Changer");\n' +
      '        updateVoiceChangerIcon();\n' +
      '        frameLayout.addView(voiceChangerIcon, LayoutHelper.createFrame(56, 56, Gravity.TOP | Gravity.LEFT, 0, 56, 0, 0));\n' +
      '        ScaleStateListAnimator.apply(voiceChangerIcon);\n' +
      '        voiceChangerIcon.setOnClickListener(v -> {\n' +
      '            if (lockOnScreen) return;\n' +
      '            startWaitingFoHideUi();\n' +
      '            org.nayagram.platform.audio.NGVoiceChangerManager.showDialog(activity, this::updateVoiceChangerIcon);\n' +
      '        });',
    'VoIPFragment create voiceChangerIcon'
  );

  out = replaceOnce(
    out,
    '        if (windowView.isLockOnScreen()) {\n            backIcon.setVisibility(View.GONE);\n            addIcon.setVisibility(View.GONE);\n        }',
    '        if (windowView.isLockOnScreen()) {\n            backIcon.setVisibility(View.GONE);\n            addIcon.setVisibility(View.GONE);\n            if (voiceChangerIcon != null) voiceChangerIcon.setVisibility(View.GONE);\n        }',
    'VoIPFragment lockOnScreen'
  );

  out = replaceOnce(
    out,
    '        addIcon.animate().alpha(0).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();',
    '        addIcon.animate().alpha(0).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();\n        if (voiceChangerIcon != null) voiceChangerIcon.animate().alpha(0).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();',
    'VoIPFragment PiP hide'
  );

  out = replaceOnce(
    out,
    '            backIcon.setAlpha(0f);\n            addIcon.setAlpha(0f);',
    '            backIcon.setAlpha(0f);\n            addIcon.setAlpha(0f);\n            if (voiceChangerIcon != null) voiceChangerIcon.setAlpha(0f);',
    'VoIPFragment PiP restore init'
  );

  out = replaceOnce(
    out,
    '                addIcon.animate().alpha(1f).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();',
    '                addIcon.animate().alpha(1f).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();\n                if (voiceChangerIcon != null) voiceChangerIcon.animate().alpha(1f).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();',
    'VoIPFragment PiP restore show'
  );

  out = replaceOnce(
    out,
    '            addIcon.animate().alpha(0).translationY(-AndroidUtilities.dp(10)).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();',
    '            addIcon.animate().alpha(0).translationY(-AndroidUtilities.dp(10)).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();\n            if (voiceChangerIcon != null) voiceChangerIcon.animate().alpha(0).translationY(-AndroidUtilities.dp(10)).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();',
    'VoIPFragment hideUi fade out'
  );

  out = replaceOnce(
    out,
    '            addIcon.animate().alpha(1f).translationY(0).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();',
    '            addIcon.animate().alpha(1f).translationY(0).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();\n            if (voiceChangerIcon != null) voiceChangerIcon.animate().alpha(1f).translationY(0).setDuration(150).setInterpolator(CubicBezierInterpolator.DEFAULT).start();',
    'VoIPFragment hideUi fade in'
  );

  // Add helper updateVoiceChangerIcon right before runAcceptCallAnimation
  out = replaceOnce(
    out,
    '    private void runAcceptCallAnimation(final Runnable after) {',
    '    private void updateVoiceChangerIcon() {\n' +
      '        if (voiceChangerIcon == null) return;\n' +
      '        boolean active = org.nayagram.platform.audio.NGVoiceChangerManager.isActiveForCalls(activity);\n' +
      '        voiceChangerIcon.setColorFilter(new android.graphics.PorterDuffColorFilter(active ? 0xFF38BDF8 : Color.WHITE, android.graphics.PorterDuff.Mode.SRC_IN));\n' +
      '    }\n\n' +
      '    private void runAcceptCallAnimation(final Runnable after) {',
    'VoIPFragment updateVoiceChangerIcon helper'
  );

  return out;
});

// ============================================================================
// 8. GroupCallActivity.java — Live Voice Changer item for Group Calls & Live Streams
// ============================================================================
patchFile('TMessagesProj/src/main/java/org/telegram/ui/GroupCallActivity.java', (src) => {
  let out = src;
  if (out.includes('voice_changer_item')) {
    return out;
  }

  out = replaceOnce(
    out,
    '    private static final int live_captions_item = 14;',
    '    private static final int live_captions_item = 14;\n    private static final int voice_changer_item = 15;',
    'GroupCallActivity item id'
  );

  out = replaceOnce(
    out,
    '    private final ActionBarMenuSubItem noiseItem;',
    '    private final ActionBarMenuSubItem noiseItem;\n    private final ActionBarMenuSubItem voiceChangerItem;',
    'GroupCallActivity field'
  );

  out = replaceOnce(
    out,
    '        noiseItem = otherItem.addSubItem(noise_item, R.drawable.msg_noise_on, null, getString(R.string.VoipNoiseCancellation), true, false);\n        noiseItem.setItemHeight(56);',
    '        noiseItem = otherItem.addSubItem(noise_item, R.drawable.msg_noise_on, null, getString(R.string.VoipNoiseCancellation), true, false);\n' +
      '        noiseItem.setItemHeight(56);\n\n' +
      '        voiceChangerItem = otherItem.addSubItem(voice_changer_item, R.drawable.ic_naya_voice, null, "Voice Changer", true, false);\n' +
      '        voiceChangerItem.setItemHeight(56);\n' +
      '        updateVoiceChangerItem();',
    'GroupCallActivity addSubItem'
  );

  out = replaceOnce(
    out,
    '                } else if (id == noise_item) {',
    '                } else if (id == voice_changer_item) {\n' +
      '                    org.nayagram.platform.audio.NGVoiceChangerManager.showDialog(getContext(), GroupCallActivity.this::updateVoiceChangerItem);\n' +
      '                } else if (id == noise_item) {',
    'GroupCallActivity click handler'
  );

  out = replaceOnce(
    out,
    '        soundItem.setVisibility(View.VISIBLE);',
    '        soundItem.setVisibility(View.VISIBLE);\n        updateVoiceChangerItem();',
    'GroupCallActivity refresh subtitle'
  );

  out = replaceOnce(
    out,
    '    private void updateLiveCaptionsItem(boolean animated) {',
    '    private void updateVoiceChangerItem() {\n' +
      '        if (voiceChangerItem == null) return;\n' +
      '        Context ctx = getContext();\n' +
      '        int mode = org.nayagram.platform.audio.NGVoiceChangerManager.getSelectedMode(ctx);\n' +
      '        boolean callsEnabled = org.nayagram.platform.audio.NGVoiceChangerManager.isEnabledForCalls(ctx);\n' +
      '        if (!callsEnabled) {\n' +
      '            voiceChangerItem.setSubtext("Off for Calls & Live");\n' +
      '        } else if (mode == org.nayagram.platform.audio.NGVoiceChangerManager.MODE_NORMAL) {\n' +
      '            voiceChangerItem.setSubtext("Normal (Real Voice)");\n' +
      '        } else {\n' +
      '            voiceChangerItem.setSubtext(org.nayagram.platform.audio.NGVoiceChangerManager.getModeTitle(mode));\n' +
      '        }\n' +
      '    }\n\n' +
      '    private void updateLiveCaptionsItem(boolean animated) {',
    'GroupCallActivity updateVoiceChangerItem method'
  );

  return out;
});

// ============================================================================
// 9. LoginActivity.java — Honest, helpful guidance for new numbers on AUTH_TYPE_MESSAGE
// ============================================================================
patchFile('TMessagesProj/src/main/java/org/telegram/ui/LoginActivity.java', (src) => {
  let out = src;
  if (out.includes('Telegram servers require first-time registration')) {
    return out;
  }

  out = replaceOnce(
    out,
    '                        new AlertDialog.Builder(context)\n' +
      '                                .setTitle(getString(R.string.RestorePasswordNoEmailTitle))\n' +
      '                                .setMessage(AndroidUtilities.replaceTags(LocaleController.formatString(R.string.DidNotGetTheCodeInfo, phone)))',
    '                        if (currentType == AUTH_TYPE_MESSAGE) {\n' +
      '                            new AlertDialog.Builder(context)\n' +
      '                                    .setTitle("Didn\'t get the login code?")\n' +
      '                                    .setMessage(AndroidUtilities.replaceTags(\n' +
      '                                            "We requested a login code for **" + phone + "** from Telegram servers.\\n\\n"\n' +
      '                                            + "• **Already have an account?** Open Telegram or NayaGram on your other logged-in device to read the 5-digit code.\\n\\n"\n' +
      '                                            + "• **New phone number?** Telegram servers require first-time registration (Email / SMS) in the official Telegram app once. After creating your account there, return to NayaGram and enter the 5-digit code."\n' +
      '                                    ))\n' +
      '                                    .setPositiveButton("Open Telegram", (dialog, which) -> {\n' +
      '                                        try {\n' +
      '                                            Intent launch = context.getPackageManager().getLaunchIntentForPackage("org.telegram.messenger");\n' +
      '                                            if (launch != null) {\n' +
      '                                                context.startActivity(launch);\n' +
      '                                            } else {\n' +
      '                                                context.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=org.telegram.messenger")));\n' +
      '                                            }\n' +
      '                                        } catch (Exception ignored) {}\n' +
      '                                    })\n' +
      '                                    .setNegativeButton(getString(R.string.DidNotGetTheCodeEditNumberButton), (dialog, which) -> setPage(VIEW_PHONE_INPUT, true, null, true))\n' +
      '                                    .setNeutralButton(getString(R.string.Close), null)\n' +
      '                                    .show();\n' +
      '                            return;\n' +
      '                        }\n' +
      '                        new AlertDialog.Builder(context)\n' +
      '                                .setTitle(getString(R.string.RestorePasswordNoEmailTitle))\n' +
      '                                .setMessage(AndroidUtilities.replaceTags(LocaleController.formatString(R.string.DidNotGetTheCodeInfo, phone)))',
    'LoginActivity AUTH_TYPE_MESSAGE new-number guidance'
  );

  return out;
});

console.log(`[ng-patch] Complete. Modified ${changed.length} file(s).`);
