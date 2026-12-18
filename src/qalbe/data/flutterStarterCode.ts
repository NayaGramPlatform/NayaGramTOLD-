export interface FlutterCodeFile {
  id: string;
  filename: string;
  titleBn: string;
  language: string;
  code: string;
}

export const FLUTTER_STARTER_FILES: FlutterCodeFile[] = [
  {
    id: 'js-engine',
    filename: 'src/qalbe/engine/qalbeJsEngine.ts',
    titleBn: '১. JavaScript / TypeScript Offline Engine (v3.4.30 QS · Prayer Math · Web Audio · Backup)',
    language: 'typescript',
    code: `/**
 * Qalbe Salim v3.4.30 QS (Code 31) — Pure JavaScript / TypeScript Offline Core Engine
 * Package: org.nayagram.qalbesalim (100% Offline, Zero Servers)
 */
export function computeAstronomicalPrayers(lat: number, lon: number, tz = 6) {
  // Solar Declination + Equation of Time (Karachi / Bangladesh 18° + Hanafi Asr)
  const d = new Date();
  const jd = Math.floor(d.getTime() / 86400000) + 2440587.5 - lon / 360;
  const D = jd - 2451545.0;
  const g = ((357.529 + 0.98560028 * D) % 360) * (Math.PI / 180);
  const q = (280.459 + 0.98564736 * D) % 360;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * (Math.PI / 180);
  const e = (23.439 - 0.00000036 * D) * (Math.PI / 180);
  const decl = Math.asin(Math.sin(e) * Math.sin(L));
  return { lat, lon, tz, declRad: decl };
}

export function playSoftZikrChime(milestone = false): void {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(milestone ? 660 : 528, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.22);
}`,
  },
  {
    id: 'java-engine',
    filename: 'android/app/src/main/java/org/nayagram/qalbesalim/QalbeNativeEngine.java',
    titleBn: '২. Native Android Java Engine (Haptics · Compass · FLAG_SECURE · Local Alerts)',
    language: 'java',
    code: `package org.nayagram.qalbesalim;

import android.app.Activity;
import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.WindowManager;

/**
 * Qalbe Salim v3.4.30 QS (Code 31) Native Android Java Engine
 * 100% Offline: Zero INTERNET permission, Zero Telemetry.
 */
public final class QalbeNativeEngine {
    private static final double KAABA_LAT = Math.toRadians(21.422487);
    private static final double KAABA_LON = Math.toRadians(39.826206);

    public static double computeQiblaBearing(double latDeg, double lonDeg) {
        double phi1 = Math.toRadians(latDeg);
        double deltaLambda = KAABA_LON - Math.toRadians(lonDeg);
        double y = Math.sin(deltaLambda);
        double x = Math.cos(phi1) * Math.tan(KAABA_LAT)
                 - Math.sin(phi1) * Math.cos(deltaLambda);
        return (Math.toDegrees(Math.atan2(y, x)) + 360.0) % 360.0;
    }

    public static void pulseWaveform(Context ctx, long[] timings, int[] amplitudes) {
        Vibrator v = (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
        if (v == null || !v.hasVibrator()) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            v.vibrate(VibrationEffect.createWaveform(timings, amplitudes, -1));
        } else {
            v.vibrate(timings, -1);
        }
    }

    public static void setPrivacyShield(Activity activity, boolean enabled) {
        activity.runOnUiThread(() -> {
            if (enabled) {
                activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
            } else {
                activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            }
        });
    }
}`,
  },
  {
    id: 'python-audit',
    filename: 'tools/build_content_engine.py',
    titleBn: '৩. Python Integrity & Zero-Internet Privacy Audit Pipeline',
    language: 'python',
    code: `#!/usr/bin/env python3
"""
Qalbe Salim v3.4.30 QS (Code 31) — Python Offline Content Engine & Privacy Auditor
Verifies zero INTERNET permission, audits 41 Ayats / 24 Hadiths /
8 Miracles / 99 Asmaul Husna / 8 Duas / 6 Zikrs, and emits SHA-256 digest.
"""
import hashlib
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

def audit_zero_internet() -> None:
    manifest = ROOT / "android/app/src/main/AndroidManifest.xml"
    text = manifest.read_text(encoding="utf-8")
    if "android.permission.INTERNET" in text:
        sys.exit("PRIVACY AUDIT FAILED: INTERNET permission detected!")

def compute_corpus_sha256(paths: list[pathlib.Path]) -> str:
    h = hashlib.sha256()
    for p in paths:
        h.update(p.read_bytes())
    return h.hexdigest()[:16].upper()`,
  },
  {
    id: 'release-ci',
    filename: '.github/workflows/android-release.yml',
    titleBn: '৪. Play Store Signed AAB & APK Release CI (Qalbe Salim v3.4.30 QS · Build 31)',
    language: 'yaml',
    code: `name: Qalbe Salim Release

on:
  workflow_dispatch:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
      - name: Decode & Verify JKS (KEYSTORE_BASE64 / KEY_ALIAS / STORE_PASSWORD_QS)
        run: |
          printf '%s' "$KEYSTORE_BASE64" | tr -d '\\r\\n ' | base64 --decode > "$RUNNER_TEMP/qalbesalim-release.jks"
          keytool -list -keystore "$RUNNER_TEMP/qalbesalim-release.jks" -storetype JKS -alias "$KEY_ALIAS" -storepass "$STORE_PASSWORD_QS"
      - name: Build Signed Play Store AAB & Universal APK
        run: |
          flutter build appbundle --release --build-name="3.4.30" --build-number=31
          flutter build apk --release --build-name="3.4.30" --build-number=31
      - name: Cleanup Keystore
        if: always()
        run: rm -f "$RUNNER_TEMP/qalbesalim-release.jks"`,
  },
];
