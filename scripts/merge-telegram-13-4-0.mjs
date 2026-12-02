#!/usr/bin/env node
/**
 * Deterministic 3-way merger: Telegram-Android 13.2.2 (21f7d109, Layer 233)
 * -> Telegram-Android 13.3.0 / 13.3.1 / 13.4.0 (378037ad, Layer 235)
 * for NayaGramAndroid & NayaGram-Client, bumping to v4.26.91 NG (Build 4113 / Play 41132).
 *
 * Usage:
 *   node scripts/merge-telegram-13-4-0.mjs <targetRepoDir> <telegramUpstreamRepoDir>
 */

import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const BASE = '21f7d109';
const TARGET = '378037ad';
const NEXT_VERSION_CODE = '4113';
const NEXT_VERSION_NAME = '4.26.91 NG';

const [, , targetArg, tgArg] = process.argv;
if (!targetArg || !tgArg) {
  console.error('Usage: node scripts/merge-telegram-13-4-0.mjs <targetRepoDir> <telegramUpstreamRepoDir>');
  process.exit(1);
}

const NG = path.resolve(targetArg);
const TG = path.resolve(tgArg);

// Idempotency guard: skip if already merged to Layer >= 235 AND APP_VERSION_CODE >= 4113
const propsPath = path.join(NG, 'gradle.properties');
const tlrpcPath = path.join(NG, 'TMessagesProj/src/main/java/org/telegram/tgnet/TLRPC.java');
const propsNow = fs.readFileSync(propsPath, 'utf8');
const tlrpcNow = fs.readFileSync(tlrpcPath, 'utf8');
const curCode = Number((propsNow.match(/^APP_VERSION_CODE=(\d+)/m) || [])[1] || 0);
const curLayer = Number((tlrpcNow.match(/public static final int LAYER = (\d+);/) || [])[1] || 0);

if (curLayer >= 235 && curCode >= Number(NEXT_VERSION_CODE)) {
  console.log(`[SKIP] ${NG} already on Layer ${curLayer}, Build ${curCode}.`);
  process.exit(0);
}

console.log(`[MERGE] Upgrading ${NG} from Layer ${curLayer} (Build ${curCode}) -> Telegram 13.4.0 Layer 235 (${NEXT_VERSION_NAME} / Build ${NEXT_VERSION_CODE})...`);

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-merge-1340-'));
const tmpFile = (name) => path.join(TMP, name);

function run(cmd, cwd = NG) {
  return execSync(cmd, { cwd, maxBuffer: 80 * 1024 * 1024 });
}

function getTg(ref, file) {
  return run(`git show ${ref}:"${file}"`, TG);
}

function getTgStr(ref, file) {
  return getTg(ref, file).toString('utf8');
}

function isBinaryBuf(buf) {
  const len = Math.min(buf.length, 8000);
  for (let i = 0; i < len; i++) {
    if (buf[i] === 0) return true;
  }
  return false;
}

function mustReplace(str, target, replacement, label) {
  const idx = str.indexOf(target);
  if (idx === -1) {
    throw new Error(`PATCH FAILED [${label}]: target not found:\n${target.slice(0, 240)}`);
  }
  if (str.indexOf(target, idx + 1) !== -1) {
    throw new Error(`PATCH AMBIGUOUS [${label}]: multiple matches`);
  }
  return str.slice(0, idx) + replacement + str.slice(idx + target.length);
}

function mergeFile3Way(file, oursBuf) {
  const b = tmpFile('m_b');
  const t = tmpFile('m_t');
  const o = tmpFile('m_o');
  fs.writeFileSync(b, getTg(BASE, file));
  fs.writeFileSync(t, getTg(TARGET, file));
  fs.writeFileSync(o, oursBuf);
  const res = spawnSync('git', ['merge-file', '-L', 'NayaGram', '-L', 'TG-13.2.2', '-L', 'TG-13.4.0', o, b, t]);
  return { status: res.status, text: fs.readFileSync(o, 'utf8') };
}

function countBracesProper(src) {
  let depth = 0, minDepth = 0, firstNegLine = -1, line = 1, state = 'code';
  for (let i = 0; i < src.length; i++) {
    const c = src[i], n = src[i + 1];
    if (c === '\n') { line++; if (state === 'lineComment') state = 'code'; continue; }
    if (state === 'code') {
      if (c === '/' && n === '/') { state = 'lineComment'; i++; }
      else if (c === '/' && n === '*') { state = 'blockComment'; i++; }
      else if (c === '"') state = 'str';
      else if (c === "'") state = 'chr';
      else if (c === '{') depth++;
      else if (c === '}') {
        depth--;
        if (depth < minDepth) { minDepth = depth; if (firstNegLine === -1) firstNegLine = line; }
      }
    } else if (state === 'blockComment') {
      if (c === '*' && n === '/') { state = 'code'; i++; }
    } else if (state === 'str') {
      if (c === '\\') i++;
      else if (c === '"') state = 'code';
    } else if (state === 'chr') {
      if (c === '\\') i++;
      else if (c === "'") state = 'code';
    }
  }
  return { depth, minDepth, firstNegLine };
}

// =========================================================================
// Snapshot original NayaGram files we resolve manually BEFORE mutating tree
// =========================================================================
const MANUAL_FILES = new Set([
  'build.gradle',
  'gradle.properties',
  'settings.gradle',
  'TMessagesProj/build.gradle',
  'TMessagesProj_App/build.gradle',
  'TMessagesProj_AppHockeyApp/build.gradle',
  'TMessagesProj_AppHuawei/build.gradle',
  'TMessagesProj_AppStandalone/build.gradle',
  'TMessagesProj/proguard-rules.pro',
  'TMessagesProj/src/main/AndroidManifest.xml',
  'TMessagesProj/jni/voip/org_telegram_messenger_voip_Instance.cpp',
  'TMessagesProj/src/main/java/org/telegram/messenger/BuildVars.java',
  'TMessagesProj/src/main/java/org/telegram/messenger/MediaController.java',
  'TMessagesProj/src/main/java/org/telegram/messenger/MessageCustomParamsHelper.java',
  'TMessagesProj/src/main/java/org/telegram/messenger/MessagesController.java',
  'TMessagesProj/src/main/java/org/telegram/messenger/NotificationCenter.java',
  'TMessagesProj/src/main/java/org/telegram/messenger/browser/Browser.java',
  'TMessagesProj/src/main/java/org/telegram/messenger/voip/NativeInstance.java',
  'TMessagesProj/src/main/java/org/telegram/tgnet/ConnectionsManager.java',
  'TMessagesProj/src/main/java/org/telegram/tgnet/tl/TL_bots.java',
  'TMessagesProj/src/main/java/org/telegram/tgnet/tl/TL_iv.java',
  'TMessagesProj/src/main/java/org/telegram/ui/Cells/DialogCell.java',
  'TMessagesProj/src/main/java/org/telegram/ui/Cells/ProfileSearchCell.java',
  'TMessagesProj/src/main/java/org/telegram/ui/ChatActivity.java',
  'TMessagesProj/src/main/java/org/telegram/ui/Components/Bulletin.java',
  'TMessagesProj/src/main/java/org/telegram/ui/Components/ChatActivityEnterView.java',
  'TMessagesProj/src/main/java/org/telegram/ui/Components/ChatAvatarContainer.java',
  'TMessagesProj/src/main/java/org/telegram/ui/DialogsActivity.java',
  'TMessagesProj/src/main/java/org/telegram/ui/MainTabsActivity.java',
  'TMessagesProj/src/main/java/org/telegram/ui/ProfileActivity.java',
  'TMessagesProj/src/main/java/org/telegram/ui/SettingsActivity.java',
]);

const TAKE_THEIRS_VERBATIM = new Set([
  'TMessagesProj/src/main/assets/WidgetSandbox/WidgetJS/renderer-bundle.js',
  'TMessagesProj/src/main/assets/WidgetSandbox/WidgetJS/sandbox-bundle.js',
  'TMessagesProj/src/main/assets/WidgetSandbox/WidgetJS/validator-bundle.js',
  'TMessagesProj/src/main/assets/WidgetSandbox/manifest.txt',
]);

const origNgBuffers = new Map();
for (const f of MANUAL_FILES) {
  origNgBuffers.set(f, fs.readFileSync(path.join(NG, f)));
}

// =========================================================================
// Collect upstream tree modes & gitlinks from TARGET (13.4.0) and BASE (13.2.2)
// =========================================================================
function getTreeMap(ref) {
  const out = run(`git ls-tree -r ${ref}`, TG).toString('utf8');
  const map = new Map();
  for (const line of out.split('\n')) {
    if (!line) continue;
    const [meta, file] = line.split('\t');
    const [mode, type, sha] = meta.split(' ');
    map.set(file, { mode, type, sha });
  }
  return map;
}

const baseTree = getTreeMap(BASE);
const targetTree = getTreeMap(TARGET);

const diffLines = run(`git diff --name-status --no-renames ${BASE} ${TARGET}`, TG)
  .toString('utf8')
  .trim()
  .split('\n')
  .filter(Boolean);

console.log(`[MERGE] Processing ${diffLines.length} upstream diff entries...`);

const deletedSubmodules = [];
const addedOrUpdatedSubmodules = [];
const touchedTextFiles = [];

// Pass 1: Deletes first (so directories turning into submodules like webrtc/ and sqlite/ are cleared before gitlinks!)
for (const line of diffLines) {
  const [status, ...rest] = line.split('\t');
  const file = rest.join('\t');
  const bInfo = baseTree.get(file);
  const tInfo = targetTree.get(file);
  const isSub = (bInfo && bInfo.mode === '160000') || (tInfo && tInfo.mode === '160000');

  if (isSub) {
    if (status === 'D') deletedSubmodules.push(file);
    else addedOrUpdatedSubmodules.push({ file, sha: tInfo.sha });
    continue;
  }

  if (status === 'D') {
    const abs = path.join(NG, file);
    if (fs.existsSync(abs)) {
      fs.rmSync(abs, { force: true });
    }
  }
}

// Clean empty directories left behind by deleted inline dirs (e.g. webrtc, sqlite)
function pruneEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git') continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      pruneEmptyDirs(p);
      try {
        if (fs.readdirSync(p).length === 0) fs.rmdirSync(p);
      } catch {}
    }
  }
}
pruneEmptyDirs(path.join(NG, 'TMessagesProj/jni/voip/webrtc'));
pruneEmptyDirs(path.join(NG, 'TMessagesProj/jni/third_party/sqlite'));
pruneEmptyDirs(path.join(NG, 'TMessagesProj/jni/third_party/libsrtp'));
pruneEmptyDirs(path.join(NG, 'TMessagesProj/jni/third_party/sframe'));

// Pass 2: Additions & Modifications (non-submodule, non-manual)
let countAdded = 0, countFastFwd = 0, countAutoMerged = 0;
for (const line of diffLines) {
  const [status, ...rest] = line.split('\t');
  const file = rest.join('\t');
  if (status === 'D') continue;
  const bInfo = baseTree.get(file);
  const tInfo = targetTree.get(file);
  if ((bInfo && bInfo.mode === '160000') || (tInfo && tInfo.mode === '160000')) continue;
  if (MANUAL_FILES.has(file)) continue;

  const abs = path.join(NG, file);
  const theirsBuf = getTg(TARGET, file);

  if (status === 'A' || TAKE_THEIRS_VERBATIM.has(file) || !fs.existsSync(abs)) {
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, theirsBuf);
    if (tInfo && tInfo.mode === '100755') fs.chmodSync(abs, 0o755);
    countAdded++;
    continue;
  }

  // status === 'M'
  const baseBuf = getTg(BASE, file);
  const oursBuf = fs.readFileSync(abs);
  if (oursBuf.equals(baseBuf) || oursBuf.equals(theirsBuf) || isBinaryBuf(baseBuf) || isBinaryBuf(theirsBuf) || isBinaryBuf(oursBuf)) {
    fs.writeFileSync(abs, theirsBuf);
    if (tInfo && tInfo.mode === '100755') fs.chmodSync(abs, 0o755);
    countFastFwd++;
    continue;
  }

  const m = mergeFile3Way(file, oursBuf);
  if (m.status !== 0) {
    throw new Error(`UNEXPECTED 3-WAY CONFLICT in ${file} (exit ${m.status}). Add explicit resolver!`);
  }
  fs.writeFileSync(abs, m.text, 'utf8');
  touchedTextFiles.push(file);
  countAutoMerged++;
}

console.log(`[MERGE] Auto pass complete: added=${countAdded}, fastFwd=${countFastFwd}, autoMerged=${countAutoMerged}`);

// =========================================================================
// Pass 3: Deterministic resolution of all 31 conflicting files + README.md
// =========================================================================
function writeResolved(relPath, content) {
  if (/^<<<<<<< |^=======$|^>>>>>>> /m.test(content)) {
    throw new Error(`CONFLICT MARKERS REMAIN in ${relPath}`);
  }
  const abs = path.join(NG, relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, 'utf8');
  touchedTextFiles.push(relPath);
}

function m3(file) {
  return mergeFile3Way(file, origNgBuffers.get(file)).text;
}

// 1. build.gradle (root)
writeResolved('build.gradle', getTgStr(TARGET, 'build.gradle'));

// 2. gradle.properties
{
  let s = m3('gradle.properties');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    `APP_VERSION_CODE=${NEXT_VERSION_CODE}`,
    '# Public name. versionName is a string, so the NG suffix is valid on Play Store.',
    `APP_VERSION_NAME=${NEXT_VERSION_NAME}`,
    'APP_PACKAGE=org.nayagram.platform'
  ].join('\n'));
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    'systemProp.org.gradle.internal.http.socketTimeout=120000',
    'systemProp.org.gradle.internal.http.connectionTimeout=120000',
    'android.r8.strictFullModeForKeepRules=false',
    '# Signing credentials removed for security; supply via environment variables or CI secrets',
    '',
    '# Empty defaults so Gradle configuration of every module succeeds.',
    '# Real values come from CI (-P flags) or environment variables.',
    'RELEASE_STORE_PASSWORD=',
    'RELEASE_KEY_PASSWORD=',
    'RELEASE_KEY_ALIAS='
  ].join('\n'));
  writeResolved('gradle.properties', s);
}

// 3. settings.gradle
writeResolved('settings.gradle', getTgStr(TARGET, 'settings.gradle'));

// 4. TMessagesProj/build.gradle
{
  let s = m3('TMessagesProj/build.gradle');
  s = s.replace(
    /<<<<<<< NayaGram\n    implementation 'com\.google\.ai\.edge\.litert:litert:1\.4\.2'\n    implementation 'com\.google\.ai\.edge\.litert:litert-support:1\.4\.2'\n\n=======\n    testImplementation 'junit:junit:4\.13\.2'\n>>>>>>> TG-13\.4\.0/,
    [
      "    testImplementation 'junit:junit:4.13.2'",
      "    implementation 'com.google.ai.edge.litert:litert:1.4.2'",
      "    implementation 'com.google.ai.edge.litert:litert-support:1.4.2'"
    ].join('\n')
  );
  const oldMediaBlock = [
    "    def mediaExo = findProject(':TMessagesProj_Modules:media:media-lib-exoplayer') ?: findProject(':TMessagesProj_Modules:media3:media-lib-exoplayer')",
    '    if (mediaExo != null) {',
    "        def mPrefix = mediaExo.path.substring(0, mediaExo.path.lastIndexOf(':'))",
    '        api project("${mPrefix}:media-lib-exoplayer")',
    '        api project("${mPrefix}:media-lib-exoplayer-dash")',
    '        api project("${mPrefix}:media-lib-exoplayer-hls")',
    '        api project("${mPrefix}:media-lib-decoder-ffmpeg")',
    '        api project("${mPrefix}:media-lib-session")',
    '    } else {',
    "        implementation 'androidx.media3:media3-exoplayer:1.2.0'",
    "        implementation 'androidx.media3:media3-exoplayer-dash:1.2.0'",
    "        implementation 'androidx.media3:media3-exoplayer-hls:1.2.0'",
    "        implementation 'androidx.media3:media3-session:1.2.0'",
    '    }',
    "    if (findProject(':jlatexmath') != null) {",
    "        api project(':jlatexmath')",
    '    }'
  ].join('\n');
  const newMediaBlock = [
    '    // Built from TMessagesProj_Modules/media (included build, see settings.gradle).',
    "    def media3Version = '1.11.1'",
    '    api "androidx.media3:media3-exoplayer:$media3Version"',
    '    api "androidx.media3:media3-exoplayer-dash:$media3Version"',
    '    api "androidx.media3:media3-exoplayer-hls:$media3Version"',
    '    api "androidx.media3:media3-decoder-ffmpeg:$media3Version"',
    '    api "androidx.media3:media3-session:$media3Version"',
    "    api project(':TMessagesProj_Modules:jlatexmath')",
    "    api project(':TMessagesProj_Modules:webrtc')"
  ].join('\n');
  s = mustReplace(s, oldMediaBlock, newMediaBlock, 'TMessagesProj/build.gradle media3');
  s = s.replace(
    /<<<<<<< NayaGram\ndef resolveSecret\(String envName\) \{[\s\S]*?\}\n=======[\s\S]*?>>>>>>> TG-13\.4\.0/,
    [
      'def resolveSecret(String envName) {',
      '    def v = System.getenv(envName)',
      '    if (v != null && !v.toString().trim().isEmpty()) return v.toString().trim()',
      '    if (project.hasProperty(envName)) {',
      '        def p = project.property(envName)',
      '        if (p != null && !p.toString().trim().isEmpty()) return p.toString().trim()',
      '    }',
      '    throw new GradleException(envName + " is required. Set the GitHub Actions secret or a local Gradle -P property. Do not commit the value.")',
      '}'
    ].join('\n')
  );
  s = s.replace(/<<<<<<< NayaGram\n    compileSdkVersion 36\n=======\n>>>>>>> TG-13\.4\.0\n/, '');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, '        minSdk 24');
  writeResolved('TMessagesProj/build.gradle', s);
}

// 5-8. App build.gradle files
for (const appGradle of [
  'TMessagesProj_App/build.gradle',
  'TMessagesProj_AppHuawei/build.gradle',
  'TMessagesProj_AppStandalone/build.gradle',
]) {
  let s = m3(appGradle);
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, '        minSdk 24\n        targetSdk 36');
  writeResolved(appGradle, s);
}
{
  let s = m3('TMessagesProj_AppHockeyApp/build.gradle');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, '    defaultConfig {\n        minSdk 24\n        targetSdk 36');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    "    namespace 'org.telegram.messenger.beta'",
    '',
    '    lint {',
    '        checkReleaseBuilds = false'
  ].join('\n'));
  writeResolved('TMessagesProj_AppHockeyApp/build.gradle', s);
}

// 9. proguard-rules.pro
{
  let s = m3('TMessagesProj/proguard-rules.pro');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '# WidgetEngineService: static native installSeccomp/seccompSelfTest resolved by JNI Java_* symbol name.',
    '-keepclasseswithmembers,includedescriptorclasses class org.telegram.utils.twidget.WidgetEngineService {',
    '    native <methods>;',
    '}',
    '# The app zygote instantiates it by the name in the manifest (android:zygotePreloadName).',
    '-keep class org.telegram.utils.twidget.WidgetEnginePreload { *; }'
  ].join('\n'));
  writeResolved('TMessagesProj/proguard-rules.pro', s);
}

// 10. AndroidManifest.xml
{
  let s = m3('TMessagesProj/src/main/AndroidManifest.xml');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '        android:zygotePreloadName="org.telegram.utils.twidget.WidgetEnginePreload"',
    '        tools:replace="android:supportsRtl,android:name,android:theme,android:largeHeap,android:hardwareAccelerated,android:allowBackup,android:label"'
  ].join('\n'));
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    "        <!-- Google test App ID; replace with NayaGram's production AdMob App ID before monetization. -->",
    '        <meta-data',
    '            android:name="com.google.android.gms.ads.APPLICATION_ID"',
    '            android:value="ca-app-pub-3940256099942544~3347511713" />',
    '',
    '        <!-- media3-session (1.11+) adds it so that Bluetooth on API 36/37 lists a',
    '             MediaLibraryService app as a media player. Telegram has no MediaLibraryService. -->',
    '        <activity',
    '            android:name="androidx.media3.session.BluetoothValidationActivity"',
    '            tools:node="remove" />'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/AndroidManifest.xml', s);
}

// 11. org_telegram_messenger_voip_Instance.cpp
{
  let s = m3('TMessagesProj/jni/voip/org_telegram_messenger_voip_Instance.cpp');
  s = s.replace(/<<<<<<< NayaGram\n=======\n([\s\S]*?)\n>>>>>>> TG-13\.4\.0/, '$1');
  writeResolved('TMessagesProj/jni/voip/org_telegram_messenger_voip_Instance.cpp', s);
}

// 12. BuildVars.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/messenger/BuildVars.java');
  s = s.replace(/public static final int BUILD_VERSION = \d+;/, `public static final int BUILD_VERSION = ${NEXT_VERSION_CODE};`);
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    "    // NG Studio Access - For developer features only. Does not access user's private messages.",
    '    public static final long[] NG_STUDIO_ACCESS_IDS = new long[]{6364439415L, 7295177502L, 7903352256L};',
    '    public static boolean isNgStudioAllowed(long userId) {',
    '        for (long id : NG_STUDIO_ACCESS_IDS) if (id == userId) return true;',
    '        return false;',
    '    }',
    '',
    '    // works only on official app ids, disable on your forks',
    '    public static boolean SUPPORTS_PASSKEYS = false;',
    '    public static boolean SUPPORTS_FPNV = false;'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/messenger/BuildVars.java', s);
}

// 13. MediaController.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/messenger/MediaController.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '                    buffer.position(0);',
    '                    VoiceLiveTap.feed(buffer, len, sampleRate, VoiceLiveTap.SOURCE_LEGACY); // [VOICE-LIVE] live transcript tap (no-op without a sink)',
    '                    buffer.position(0);'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/messenger/MediaController.java', s);
}

// 14. MessageCustomParamsHelper.java (FLAG_17 for isAntiDeleted to avoid TG 13.4.0 FLAG_15 collision)
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/messenger/MessageCustomParamsHelper.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '            flags = setFlag(flags, FLAG_15, message.voiceTranscriptionLocal);',
    '            flags = setFlag(flags, FLAG_16, message.voiceTranscriptionWords != null);',
    '            flags = setFlag(flags, FLAG_17, message.isAntiDeleted);'
  ].join('\n'));
  s = mustReplace(
    s,
    '            message.isAntiDeleted = hasFlag(flags, FLAG_15);',
    '            message.isAntiDeleted = hasFlag(flags, FLAG_17);',
    'MessageCustomParamsHelper FLAG_17'
  );
  writeResolved('TMessagesProj/src/main/java/org/telegram/messenger/MessageCustomParamsHelper.java', s);
}

// 15. MessagesController.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/messenger/MessagesController.java');
  s = s.replace(/<<<<<<< NayaGram\n        channelsLimitDefault =[\s\S]*?=======\n>>>>>>> TG-13\.4\.0\n/, '');
  s = s.replace(/<<<<<<< NayaGram\n                    for \(int a = 0; a < selectedDialogFilter\.length;[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '                    for (int a = 0; a < selectedDialogFilter.length; a++) {',
    '                        if (selectedDialogFilter[a] != null) {',
    '                            DialogFilter refreshed = dialogFiltersById.get(selectedDialogFilter[a].id);',
    '                            if (refreshed != null) {',
    '                                selectedDialogFilter[a] = refreshed;',
    '                            }',
    '                        }',
    '                    }',
    '                    pruneUnreadOnlyFilters();'
  ].join('\n'));
  s = s.replace(/<<<<<<< NayaGram\n                case "ringtone_size_max":[\s\S]*?=======\n>>>>>>> TG-13\.4\.0\n/, '');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '        org.nayagram.platform.security.NGHiddenAccounts.onLoggedOut(loggedOutUid);',
    '        FeedReports.loggedOut(currentAccount);'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/messenger/MessagesController.java', s);
}

// 16. NotificationCenter.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/messenger/NotificationCenter.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '    public static final int nayagramHiddenAccountsChanged = totalEvents++;',
    '    public static final int aiChatStyleUpdated = totalEvents++; // [AI-ALWAYS] args: dialogId'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/messenger/NotificationCenter.java', s);
}

// 17. Browser.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/messenger/browser/Browser.java');
  s = s.replace(/<<<<<<< NayaGram\n([\s\S]*?)\n=======\n([\s\S]*?)\n>>>>>>> TG-13\.4\.0/, '$1\n$2');
  writeResolved('TMessagesProj/src/main/java/org/telegram/messenger/browser/Browser.java', s);
}

// 18. NativeInstance.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/messenger/voip/NativeInstance.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '    public interface RequestBroadcastPartCallback {',
    '        void run(long timestamp, long duration, int videoChannel, int quality);',
    '    }',
    '',
    '    public interface RequestCurrentTimeCallback {',
    '        void run(long taskPtr);',
    '    }',
    '',
    '    public static NativeInstance make(String version, Instance.Config config, String path, Instance.Endpoint[] endpoints, Instance.Proxy proxy, int networkType, Instance.EncryptionKey encryptionKey, VideoSink remoteSink, long videoCapturer, AudioLevelsCallback audioLevelsCallback, int audioDeviceMode, String opusDnnWeightsPath) {',
    '        try {',
    '            ContextUtils.initialize(ApplicationLoader.applicationContext);',
    '        } catch (Throwable ignore) {}'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/messenger/voip/NativeInstance.java', s);
}

// 19. ConnectionsManager.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/tgnet/ConnectionsManager.java');
  s = mustReplace(
    s,
    '                    manager.connectionState = state;\n                    AccountInstance.getInstance(account).getNotificationCenter().postNotificationName(NotificationCenter.didUpdateConnectionState);',
    '                    manager.connectionState = state;\n                    FeedReports.connectionChanged(account, state); // reads in flight at a drop (O7)\n                    AccountInstance.getInstance(account).getNotificationCenter().postNotificationName(NotificationCenter.didUpdateConnectionState);',
    'ConnectionsManager FeedReports'
  );
  s = s.replace(/<<<<<<< NayaGram\n([\s\S]*?)\n=======[\s\S]*?>>>>>>> TG-13\.4\.0/, '$1');
  writeResolved('TMessagesProj/src/main/java/org/telegram/tgnet/ConnectionsManager.java', s);
}

// 20. TL_bots.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/tgnet/tl/TL_bots.java');
  s = s.replace(/<<<<<<< NayaGram\n([\s\S]*?)\n=======\n([\s\S]*?)\n>>>>>>> TG-13\.4\.0/, '$1\n        }\n    }\n\n$2');
  writeResolved('TMessagesProj/src/main/java/org/telegram/tgnet/tl/TL_bots.java', s);
}

// 21. TL_iv.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/tgnet/tl/TL_iv.java');
  s = s.replace(/<<<<<<< NayaGram\n=======\n                case pageBlockGroup\.constructor: return new pageBlockGroup\(\);\n>>>>>>> TG-13\.4\.0/, '                case pageBlockGroup.constructor: return new pageBlockGroup();');
  s = s.replace(/<<<<<<< NayaGram\n\n=======\n>>>>>>> TG-13\.4\.0\n/, '\n');
  writeResolved('TMessagesProj/src/main/java/org/telegram/tgnet/tl/TL_iv.java', s);
}

// 22. DialogCell.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/Cells/DialogCell.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '                        } else if (encryptedChat == null && !DialogObject.isEncryptedDialog(currentDialogId) && MessagesController.getInstance(currentAccount).isDialogSpam(user.id)) {',
    '                            drawScam = DRAW_SCAM_SPAM;',
    '                            Theme.dialogs_spamDrawable.checkText();',
    '                        } else if (UserObject.isVerified(user)) {',
    '                            drawVerified = !forbidVerified;',
    '                            drawBotVerified = !forbidVerified && !UserObject.isUserSelf(user) && user.bot_verification_icon != 0;'
  ].join('\n'));
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '                        drawPremium = !drawVerified && drawScam != DRAW_SCAM_SPAM && MessagesController.getInstance(currentAccount).isPremiumUser(user) && UserConfig.getInstance(currentAccount).clientUserId != user.id && user.id != 0;',
    '                        if (drawPremium) {',
    '                            Long emojiStatusId = UserObject.getEmojiStatusDocumentId(user);',
    '                            emojiStatus.center = LocaleController.isRTL;',
    '                            if (emojiStatusId != null) {',
    '                                nameLayoutEllipsizeByGradient = true;',
    '                                emojiStatus.set(emojiStatusId, false);',
    '                                emojiStatus.setParticles(DialogObject.isEmojiStatusCollectible(user.emoji_status), false);',
    '                            } else {',
    '                                nameLayoutEllipsizeByGradient = true;',
    '                                emojiStatus.set(PremiumGradient.getInstance().premiumStarDrawableMini, false);',
    '                                emojiStatus.setParticles(false, false);'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/Cells/DialogCell.java', s);
}

// 23. ProfileSearchCell.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/Cells/ProfileSearchCell.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '            drawSpam = isSpamMarked(user);',
    '            drawCheck = !drawSpam && UserObject.isVerified(user);',
    '            drawPremium = !drawSpam && !savedMessages && MessagesController.getInstance(currentAccount).isPremiumUser(user);'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/Cells/ProfileSearchCell.java', s);
}

// 24. ChatActivity.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/ChatActivity.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '                            bottomOverlayChatText.setText(LocaleController.getString(R.string.SupportedChannelGroup));',
    '                            try {',
    '                                Context ctx = getParentActivity() != null ? getParentActivity() : getContext();',
    '                                Bulletin.LottieLayout layout = new Bulletin.LottieLayout(ctx, getResourceProvider());',
    '                                layout.setAnimation(R.raw.star_premium_2, 36, 36);',
    '                                layout.textView.setText(LocaleController.getString(R.string.SupportedChannelGroup));',
    '                                layout.textView.setTextColor(0xFFFFFFFF);',
    '                                layout.textView.setTypeface(AndroidUtilities.bold());',
    '                                layout.textView.setTextSize(android.util.TypedValue.COMPLEX_UNIT_DIP, 15);',
    '                                android.graphics.drawable.GradientDrawable bg = new android.graphics.drawable.GradientDrawable();',
    '                                bg.setColor(0xFF10B981);',
    '                                bg.setCornerRadius(AndroidUtilities.dp(20));',
    '                                bg.setStroke(AndroidUtilities.dp(2f), 0xFFFFFFFF);',
    '                                layout.setCustomBackground(bg);',
    '                                layout.setBackground(bg);',
    '                                BulletinFactory.of(ChatActivity.this).create(layout, Bulletin.DURATION_PROLONG).show();',
    '                            } catch (Throwable ignore) {',
    '                                try {',
    '                                    BulletinFactory.of(ChatActivity.this).createSimpleBulletin(R.raw.star_premium_2, LocaleController.getString(R.string.SupportedChannelGroup), 1, Bulletin.DURATION_PROLONG).show();',
    '                                } catch (Throwable ignored2) {',
    '                                }',
    '                            }',
    '                            getMessagesController().addUserToChat(currentChat.id, getUserConfig().getCurrentUser(), 0, null, ChatActivity.this,',
    '                                    false, () -> {',
    '                                        currentChat = getMessagesController().getChat(currentChat.id);',
    '                                        if (isNewsChannel() && (currentChat.in_news || !ChatObject.isNotInChat(currentChat))) {',
    '                                            channelRemovedFromNews = false;',
    '                                            if (addToNews && !currentChat.in_news) {',
    '                                                changeChannelNews(true, false, true);',
    '                                                return;',
    '                                            }',
    '                                            showChannelMembershipBulletin(currentChat.in_news ? R.string.ChannelAddedToNewsBulletin : R.string.ChannelAddedToChatsBulletin);',
    '                                        }',
    '                                        updateBottomOverlay();',
    '                                    }, null, null, addToNews);'
  ].join('\n'));
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '                    avatarContainer.setTitle(PhoneFormat.getInstance().format("+" + currentUser.phone), currentUser.scam, currentUser.fake, spam, UserObject.isVerified(currentUser), premium, emojiStatus, animated);',
    '                } else {',
    '                    avatarContainer.setTitle(AndroidUtilities.removeRTL(AndroidUtilities.removeDiacritics(UserObject.getUserName(currentUser))), currentUser.scam, currentUser.fake, spam, UserObject.isVerified(currentUser), premium, emojiStatus, animated);',
    '                }',
    '            } else {',
    '                final boolean spam = isSpamMarkedDialog();',
    '                avatarContainer.setTitle(AndroidUtilities.removeRTL(AndroidUtilities.removeDiacritics(UserObject.getUserName(currentUser))), currentUser.scam, currentUser.fake, spam, UserObject.isVerified(currentUser), !spam && getMessagesController().isPremiumUser(currentUser), !spam && !titleEmojiStatusHidden && !MessagesController.isSupportUser(currentUser) ? currentUser.emoji_status : null, animated);'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/ChatActivity.java', s);
}

// 25. Bulletin.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/Components/Bulletin.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '                GradientDrawable gd = new GradientDrawable();',
    '                gd.setCornerRadius(dp(rounding));',
    '                gd.setColor(0xFF0284C7);',
    '                gd.setStroke(dp(1.5f), 0xFF38BDF8);',
    '                background = gd;',
    '                backgroundColor = 0xFF0284C7;'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/Components/Bulletin.java', s);
}

// 26. ChatAvatarContainer.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/Components/ChatAvatarContainer.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '        } else {',
    '            if (rightDrawableIsScamOrVerified || titleTextView.getRightDrawable2() != null) {',
    '                titleTextView.setRightDrawable2(null);',
    '            }'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/Components/ChatAvatarContainer.java', s);
}

// 27. DialogsActivity.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/DialogsActivity.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '        org.nayagram.platform.AutoPinChannelManager.checkAndPinChannel();',
    '        if (folderId == 0 && communityId == 0 && !onlySelect && searchString == null) {',
    '            updateStatus(UserConfig.getInstance(currentAccount).getCurrentUser(), false);',
    '        }',
    '        listViewTick();'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/DialogsActivity.java', s);
}

// 28. MainTabsActivity.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/MainTabsActivity.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '            checkReplacedFragments(true);',
    '            if (currentPosition != POSITION_CALLS_OR_SETTINGS && dropCallsFragmentAfterPageScroll) {',
    '                dropFragmentAtPosition(POSITION_CALLS_OR_SETTINGS);',
    '                dropCallsFragmentAfterPageScroll = false;',
    '            }',
    '            if (currentPosition != POSITION_PROFILE) {',
    '                dropFragmentAtPosition(POSITION_PROFILE);'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/MainTabsActivity.java', s);
}

// 29. ProfileActivity.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/ProfileActivity.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, [
    '                    position == nayaGramRow || position == faqRow || position == policyRow || position == sendLogsRow || position == sendLastLogsRow ||',
    '                    position == clearLogsRow || position == switchBackendRow || position == setAvatarRow || position == addToGroupButtonRow || position == inviteToBotRow ||'
  ].join('\n'));
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/ProfileActivity.java', s);
}

// 30. SettingsActivity.java
{
  let s = m3('TMessagesProj/src/main/java/org/telegram/ui/SettingsActivity.java');
  s = s.replace(/<<<<<<< NayaGram[\s\S]*?>>>>>>> TG-13\.4\.0/, '        observersGroup = getNotificationCenter()');
  writeResolved('TMessagesProj/src/main/java/org/telegram/ui/SettingsActivity.java', s);
}

// 31. ChatActivityEnterView.java (clean TG 13.4.0 base + replay all 35 NayaGram custom hunks!)
{
  const caevRel = 'TMessagesProj/src/main/java/org/telegram/ui/Components/ChatActivityEnterView.java';
  const baseF = tmpFile('caev_base');
  const oursF = tmpFile('caev_ours');
  fs.writeFileSync(baseF, getTg(BASE, caevRel));
  fs.writeFileSync(oursF, origNgBuffers.get(caevRel));
  const patchText = spawnSync('diff', ['-u', baseF, oursF], { maxBuffer: 50 * 1024 * 1024 }).stdout.toString('utf8');
  const rawHunks = patchText.split('\n@@ ').slice(1);
  let caev = getTgStr(TARGET, caevRel);

  let applied = 0;
  for (const raw of rawHunks) {
    const lines = raw.split('\n').slice(1);
    const oldLines = [], newLines = [];
    for (const l of lines) {
      if (l.startsWith('\\ No newline')) continue;
      if (l.startsWith('-')) oldLines.push(l.slice(1));
      else if (l.startsWith('+')) newLines.push(l.slice(1));
      else if (l.startsWith(' ')) { oldLines.push(l.slice(1)); newLines.push(l.slice(1)); }
    }
    const oldStr = oldLines.join('\n');
    const newStr = newLines.join('\n');
    const idx = caev.indexOf(oldStr);
    if (idx !== -1 && caev.indexOf(oldStr, idx + 1) === -1) {
      caev = caev.slice(0, idx) + newStr + caev.slice(idx + oldStr.length);
      applied++;
    }
  }
  if (applied < 30) {
    throw new Error(`ChatActivityEnterView: expected >=30 exact hunks, got ${applied}`);
  }

  // Remaining 3 hunks adapted cleanly to TG 13.4.0 dictation + clipReturnDx
  caev = mustReplace(
    caev,
    [
      '        } else if ((attachVisible == 1 || attachVisible == 2/* && layoutParams.rightMargin != dp(2)*/) && !dictTypingIntoField()) {',
      '            // [DICT-VOICE] (not while dictating into the field: the right buttons are hidden then, and go once it has text)',
      '            if (botButton != null && botButton.getVisibility() == VISIBLE && scheduledButton != null && scheduledButton.getVisibility() == VISIBLE && attachButton != null && attachButton.getVisibility() == VISIBLE) {',
      '                layoutParams.rightMargin = dp(146);',
      '            } else if (botButton != null && botButton.getVisibility() == VISIBLE || notifyButton != null && notifyButton.getVisibility() == VISIBLE || scheduledButton != null && scheduledButton.getTag() != null) {',
      '                layoutParams.rightMargin = dp(98);',
      '            } else {',
      '                layoutParams.rightMargin = dp(50);',
      '            }',
      '            if (suggestButtonVisible) {',
      '                layoutParams.rightMargin += dp(48);',
      '            }'
    ].join('\n'),
    [
      '        } else if ((attachVisible == 1 || attachVisible == 2/* && layoutParams.rightMargin != dp(2)*/) && !dictTypingIntoField()) {',
      '            // [DICT-VOICE] (not while dictating into the field: the right buttons are hidden then, and go once it has text)',
      '            int extraAttachIcons = 0;',
      '            if (botButton != null && botButton.getVisibility() == VISIBLE) extraAttachIcons++;',
      '            if (notifyButton != null && notifyButton.getVisibility() == VISIBLE) extraAttachIcons++;',
      '            if (scheduledButton != null && (scheduledButton.getVisibility() == VISIBLE || scheduledButton.getTag() != null)) extraAttachIcons++;',
      '            layoutParams.rightMargin = dp(50 + 48 * Math.min(3, extraAttachIcons));',
      '            if (suggestButtonVisible) {',
      '                layoutParams.rightMargin += dp(48);',
      '            }'
    ].join('\n'),
    'CAEV Hunk #25'
  );

  const h28Old = [
    '                attachButton.setScaleX(0.5f);',
    '                attachButton.setScaleY(0.5f);',
    '            }',
    '            sendButtonContainer.setVisibility(GONE);',
    '            if (scheduledButton != null) {',
    '                scheduledButton.setVisibility(GONE);'
  ].join('\n');
  const h28New = [
    '                attachButton.setScaleX(0.5f);',
    '                attachButton.setScaleY(0.5f);',
    '            }',
    '            updateFormatButton();',
    '            updateFormatButtonTranslationX(false);',
    '            sendButtonContainer.setVisibility(GONE);',
    '            if (scheduledButton != null) {',
    '                scheduledButton.setVisibility(GONE);'
  ].join('\n');
  let h28Count = 0;
  while (caev.includes(h28Old)) {
    caev = caev.replace(h28Old, h28New);
    h28Count++;
  }
  if (h28Count === 0) throw new Error('CAEV Hunk #28 failed');

  caev = mustReplace(
    caev,
    [
      '    private void updateAttachButtonTranslationX() {',
      '        if (attachButton == null) return;',
      '        attachButton.setTranslationX(attachLayoutPaddingTranslationX + attachLayoutTranslationX + clipReturnDx + (sendButton != null ? (',
      '            -Math.max(0, sendButton.width() - dp(DEFAULT_HEIGHT + 12)) * sendButton.getAlpha()',
      '        ) : 0));',
      '    }'
    ].join('\n'),
    [
      '    private void updateAttachButtonTranslationX() {',
      '        if (attachButton != null) {',
      '            attachButton.setTranslationX(attachLayoutPaddingTranslationX + attachLayoutTranslationX + clipReturnDx + (sendButton != null ? (',
      '                -Math.max(0, sendButton.width() - dp(DEFAULT_HEIGHT + 12)) * sendButton.getAlpha()',
      '            ) : 0));',
      '        }',
      '        updateFormatButtonTranslationX(false);',
      '    }'
    ].join('\n'),
    'CAEV Hunk #34'
  );

  writeResolved(caevRel, caev);
  console.log(`[MERGE] ChatActivityEnterView.java resolved cleanly (${applied} auto + 3 manual hunks).`);
}

// Update README.md version strings if present
const readmePath = path.join(NG, 'README.md');
if (fs.existsSync(readmePath)) {
  let readme = fs.readFileSync(readmePath, 'utf8');
  readme = readme.replace(/4\.26\.90 NG/g, NEXT_VERSION_NAME).replace(/4112/g, NEXT_VERSION_CODE);
  fs.writeFileSync(readmePath, readme, 'utf8');
}

// =========================================================================
// Pass 4: Stage normal files FIRST, then update/delete submodule gitlinks
// =========================================================================
console.log('[MERGE] Auditing all merged Java/C++ files for conflict markers & brace balance...');
for (const rel of touchedTextFiles) {
  const full = path.join(NG, rel);
  const txt = fs.readFileSync(full, 'utf8');
  if (/^<<<<<<< |^=======$|^>>>>>>> /m.test(txt)) {
    throw new Error(`AUDIT FAILED: conflict marker in ${rel}`);
  }
  if (rel.endsWith('.java') || rel.endsWith('.cpp') || rel.endsWith('.c') || rel.endsWith('.cc') || rel.endsWith('.h')) {
    const r = countBracesProper(txt);
    if (r.depth !== 0 || r.minDepth < 0) {
      throw new Error(`AUDIT FAILED: brace mismatch in ${rel}: ${JSON.stringify(r)}`);
    }
  }
}
console.log(`[AUDIT] Verified ${touchedTextFiles.length} merged files: 0 conflict markers, 0 brace mismatches.`);

// Stage normal file changes
run('git add -A', NG);

// Remove deleted submodules from index & disk
for (const sub of deletedSubmodules) {
  try { run(`git rm -rf --cached --ignore-unmatch "${sub}"`, NG); } catch {}
  const abs = path.join(NG, sub);
  if (fs.existsSync(abs)) fs.rmSync(abs, { recursive: true, force: true });
}

// Add/Update all gitlinks to exact TG 13.4.0 SHAs
for (const { file, sha } of addedOrUpdatedSubmodules) {
  // Remove any leftover tracked files under that directory prefix
  try { run(`git rm -rf --cached --ignore-unmatch "${file}"`, NG); } catch {}
  const abs = path.join(NG, file);
  if (fs.existsSync(abs)) fs.rmSync(abs, { recursive: true, force: true });
  fs.mkdirSync(abs, { recursive: true });
  run(`git update-index --add --cacheinfo 160000,${sha},"${file}"`, NG);
}

// Final verification: TLRPC.LAYER === 235, APP_VERSION_CODE === 4113, gitlinks match TARGET
const finalLayer = Number((fs.readFileSync(tlrpcPath, 'utf8').match(/public static final int LAYER = (\d+);/) || [])[1] || 0);
if (finalLayer !== 235) {
  throw new Error(`AUDIT FAILED: expected TLRPC.LAYER=235, got ${finalLayer}`);
}
const finalProps = fs.readFileSync(propsPath, 'utf8');
if (!finalProps.includes(`APP_VERSION_CODE=${NEXT_VERSION_CODE}`) || !finalProps.includes(`APP_VERSION_NAME=${NEXT_VERSION_NAME}`)) {
  throw new Error('AUDIT FAILED: gradle.properties version mismatch');
}

// Run NayaGram Python regression suites if present
for (const script of ['Tools/test_ng_hub.py', 'Tools/test_nayagram_guard.py']) {
  if (fs.existsSync(path.join(NG, script))) {
    console.log(`[TEST] Running ${script}...`);
    execSync(`python3 ${script}`, { cwd: NG, stdio: 'inherit' });
  }
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(`[SUCCESS] ${NG} merged to Telegram 13.4.0 (Layer 235) & bumped to v${NEXT_VERSION_NAME} (Build ${NEXT_VERSION_CODE})!`);
