#!/usr/bin/env node
/**
 * Idempotent AGP 9.5.2 / Gradle 9.9.2 build configuration fix for NayaGramAndroid & NayaGram-Client
 * after merging Telegram-Android 13.4.0 (Layer 235, v4.26.91 NG, Build 4113).
 *
 * Fixes:
 *  1. gradle.properties: android.enableR8.fullMode=false -> true (required by AGP 9.x; paired with strictFullModeForKeepRules=false)
 *  2. buildSrc/.../TelegramBuildAppPlugin.kt: register "bundleAfat_SDK23" -> 2 in ABI_VERSION_CODES (Play versionCode = 41132)
 *  3. TMessagesProj_App/build.gradle:
 *     - minSdkVersion 24 -> minSdk 24 (minSdkVersion removed in AGP 9.5.2)
 *     - remove obsolete ext { abiVersionCode = 2 }
 *     - remove overlapping sourceSets { main { jniLibs/assets } } (exported by :TMessagesProj library)
 *     - update version comment to v4.26.91 NG (4113 / 41132)
 *  4. TMessagesProj/build.gradle:
 *     - remove stale sourceSets.main.jniLibs.srcDirs = ['./jni/']
 *     - remove duplicate android-21 externalNativeBuild line (keep android-23 + 16KB flexible page sizes)
 *     - merge duplicate buildFeatures blocks into one clean block (aidl, buildConfig, androidResources)
 *  5. TMessagesProj_App{HockeyApp,Huawei,Standalone,Tests}/build.gradle:
 *     - remove overlapping sourceSets { main { jniLibs/res/assets } } blocks removed by Telegram 13.4.0 for AGP 9.5.2
 *
 * Usage: node scripts/fix-agp9-build.mjs <repoDir>
 */

import fs from 'node:fs';
import path from 'node:path';

const repoDir = process.argv[2];
if (!repoDir) {
  console.error('Usage: node scripts/fix-agp9-build.mjs <repoDir>');
  process.exit(1);
}

const changedFiles = [];

function patchFile(relPath, transform) {
  const fullPath = path.join(repoDir, relPath);
  if (!fs.existsSync(fullPath)) {
    console.warn(`[fix-agp9] Skipping missing file: ${relPath}`);
    return;
  }
  const before = fs.readFileSync(fullPath, 'utf8');
  const after = transform(before);
  if (after !== before) {
    fs.writeFileSync(fullPath, after, 'utf8');
    changedFiles.push(relPath);
    console.log(`[fix-agp9] Patched: ${relPath}`);
  } else {
    console.log(`[fix-agp9] Already clean: ${relPath}`);
  }
}

// 1. gradle.properties:
//    - AGP 9.0+ removed android.defaults.buildfeatures.buildconfig (all modules already declare buildFeatures { buildConfig = true })
//    - AGP 9.x requires android.enableR8.fullMode=true (paired with android.r8.strictFullModeForKeepRules=false)
//    - android.enableResourceOptimizations defaults to true and is softly enforced in AGP 9.0
patchFile('gradle.properties', (src) => {
  let out = src;
  out = out.replace(/^android\.defaults\.buildfeatures\.buildconfig=.*\r?\n/gm, '');
  out = out.replace(/^android\.enableResourceOptimizations=.*\r?\n/gm, '');
  out = out.replace(
    /^android\.enableR8\.fullMode=false$/m,
    'android.enableR8.fullMode=true'
  );
  return out;
});

// 2. buildSrc/src/main/kotlin/org/telegram/plugin/TelegramBuildAppPlugin.kt
patchFile('buildSrc/src/main/kotlin/org/telegram/plugin/TelegramBuildAppPlugin.kt', (src) => {
  if (src.includes('"bundleAfat_SDK23"')) {
    return src;
  }
  return src.replace(
    'val ABI_VERSION_CODES = mapOf("bundleAfat" to 1, "afat" to 9)',
    'val ABI_VERSION_CODES = mapOf("bundleAfat" to 1, "bundleAfat_SDK23" to 2, "afat" to 9)'
  );
});

// 3. TMessagesProj_App/build.gradle
patchFile('TMessagesProj_App/build.gradle', (src) => {
  let out = src;

  // Remove overlapping sourceSets { main { ... } } block (library :TMessagesProj provides jniLibs/assets/res)
  out = out.replace(
    /\n    sourceSets \{\n        main \{\n            jniLibs\.srcDirs = \['\.\.\/TMessagesProj\/jni\/'\]\n            assets\.srcDirs = \['\.\.\/TMessagesProj\/src\/main\/assets'\]\n        \}\n    \}\n/m,
    '\n'
  );

  // Replace removed AGP 9 DSL minSdkVersion 24 + obsolete ext { abiVersionCode = 2 }
  out = out.replace(
    /            minSdkVersion 24\n            ext \{\n                abiVersionCode = 2\n            \}\n/m,
    '            minSdk 24\n'
  );

  // Also guard against standalone minSdkVersion if ext block was already removed
  out = out.replace(/^(\s*)minSdkVersion\s+24$/m, '$1minSdk 24');

  // Keep version comment synced with v4.26.91 NG (4113 / 41132)
  out = out.replace(
    /\/\/ NayaGram v4\.26\.90 NG: internal code 4112\. Installed\/Play code is 4112 \* 10 \+ ABI \(bundleAfat_SDK23 = 41122\)\.\n    \/\/ Public name comes from APP_VERSION_NAME \("4\.26\.90 NG"\)\./,
    '// NayaGram v4.26.91 NG: internal code 4113. Installed/Play code is 4113 * 10 + ABI (bundleAfat_SDK23 = 41132).\n    // Public name comes from APP_VERSION_NAME ("4.26.91 NG").'
  );

  return out;
});

// 4. TMessagesProj/build.gradle
patchFile('TMessagesProj/build.gradle', (src) => {
  let out = src;

  // Remove stale jniLibs.srcDirs pointing at CMake source folder
  out = out.replace(/\n    sourceSets\.main\.jniLibs\.srcDirs = \['\.\/jni\/'\]\n/, '\n');

  // Remove duplicate android-21 externalNativeBuild line (android-23 block immediately follows)
  out = out.replace(
    /\n        externalNativeBuild \{ cmake \{ version '3\.22\.1'; arguments '-DANDROID_STL=c\+\+_static', '-DANDROID_PLATFORM=android-21', '-DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON'; targets 'tmessages\.49', 'twidget' \} \}\n/,
    '\n'
  );

  // Consolidate duplicate buildFeatures blocks into a single AGP 9-compliant block
  const hasSecondBuildFeatures = /    buildFeatures \{\n        androidResources = true\n        buildConfig = true\n    \}\n    namespace 'org\.telegram\.messenger'/.test(out);
  if (hasSecondBuildFeatures) {
    out = out.replace(
      /    buildFeatures \{\n        aidl true\n        buildConfig true\n    \}/,
      '    buildFeatures {\n        aidl = true\n        buildConfig = true\n        androidResources = true\n    }'
    );
    out = out.replace(
      /    buildFeatures \{\n        androidResources = true\n        buildConfig = true\n    \}\n    namespace 'org\.telegram\.messenger'/,
      "    namespace 'org.telegram.messenger'"
    );
  }

  // Constrain library NDK abiFilters to match TMessagesProj_App (arm64-v8a + armeabi-v7a)
  // so :TMessagesProj:assembleAfatRelease does not waste 25+ min compiling unused x86/x86_64 ABIs.
  if (!out.includes('abiFilters "arm64-v8a", "armeabi-v7a"')) {
    out = out.replace(
      /        minSdk 24\n/,
      '        minSdk 24\n        ndk {\n            abiFilters "arm64-v8a", "armeabi-v7a"\n        }\n'
    );
  }

  // AGP 9.5.2 manifest merger rejects duplicate namespace 'org.tensorflow.lite.support'
  // shared by litert-support:1.4.2 and its transitive litert-support-api:1.4.2.
  // Keep com.google.ai.edge.litert:litert:1.4.2 for org.tensorflow.lite.Interpreter,
  // and remove only litert-support (replaced with direct ByteBuffer/AssetFileDescriptor in VoiceTranscriptionManager).
  out = out.replace(/^[ \t]*implementation\s+['"]com\.google\.ai\.edge\.litert:litert-support:[^'"]+['"][^\n]*\r?\n/gm, '');
  if (!out.includes('com.google.ai.edge.litert:litert:')) {
    out = out.replace(
      /(^dependencies\s*\{\r?\n)/m,
      "$1    implementation 'com.google.ai.edge.litert:litert:1.4.2'\n"
    );
  }

  return out;
});

// 4b. TMessagesProj/src/main/java/org/nayagram/platform/ai/VoiceTranscriptionManager.java
//     Replace litert-support helpers (FileUtil, TensorAudio, TensorBuffer) with standard
//     Android AssetFileDescriptor + direct ByteBuffer so litert-support is not needed.
patchFile('TMessagesProj/src/main/java/org/nayagram/platform/ai/VoiceTranscriptionManager.java', (src) => {
  if (!src.includes('org.tensorflow.lite.support.')) {
    return src;
  }
  let out = src;
  out = out.replace(
    /import org\.tensorflow\.lite\.support\.audio\.TensorAudio;\r?\nimport org\.tensorflow\.lite\.support\.common\.FileUtil;\r?\nimport org\.tensorflow\.lite\.support\.tensorbuffer\.TensorBuffer;\r?\n/,
    'import android.content.res.AssetFileDescriptor;\nimport java.io.FileInputStream;\nimport java.nio.ByteBuffer;\nimport java.nio.ByteOrder;\nimport java.nio.channels.FileChannel;\n'
  );
  out = out.replace(
    /MappedByteBuffer modelBuffer = FileUtil\.loadMappedFile\(\s*context,\s*"models\/speech_to_text_model\.tflite"\);/,
    'MappedByteBuffer modelBuffer = loadMappedModelFile(context, "models/speech_to_text_model.tflite");'
  );
  out = out.replace(
    /            \/\/ Step 3: Convert audio to TensorFlow input format\r?\n            TensorAudio audioTensor = prepareAudioTensor\(audioData, detectedLanguage\);\r?\n            \r?\n            \/\/ Step 4: Run inference \(on-device processing\)\r?\n            Map<Integer, Object> outputMap = new HashMap<>\(\);\r?\n            TensorBuffer outputBuffer = TensorBuffer\.createFixedSize\(\s*new int\[\]\{1, 128\}, org\.tensorflow\.lite\.DataType\.FLOAT32\);\r?\n            outputMap\.put\(0, outputBuffer\.getBuffer\(\)\);\r?\n            \r?\n            long startTime = System\.currentTimeMillis\(\);\r?\n            tfliteInterpreter\.runForMultipleInputsOutputs\(\s*new Object\[\]\{audioTensor\.getTensorBuffer\(\)\.getBuffer\(\)\}, outputMap\);/,
    '            // Step 3: Convert audio to TensorFlow input format\n' +
    '            ByteBuffer audioInputBuffer = prepareAudioTensor(audioData, detectedLanguage);\n' +
    '            \n' +
    '            // Step 4: Run inference (on-device processing)\n' +
    '            Map<Integer, Object> outputMap = new HashMap<>();\n' +
    '            ByteBuffer outputBuffer = ByteBuffer.allocateDirect(128 * 4).order(ByteOrder.nativeOrder());\n' +
    '            outputMap.put(0, outputBuffer);\n' +
    '            \n' +
    '            long startTime = System.currentTimeMillis();\n' +
    '            tfliteInterpreter.runForMultipleInputsOutputs(\n' +
    '                    new Object[]{audioInputBuffer}, outputMap);'
  );
  out = out.replace(
    /    private TensorAudio prepareAudioTensor\(byte\[\] audioData, Language language\) \{[\s\S]*?return tensorAudio;\r?\n    \}/,
    '    private MappedByteBuffer loadMappedModelFile(Context ctx, String assetPath) throws IOException {\n' +
    '        try (AssetFileDescriptor afd = ctx.getAssets().openFd(assetPath);\n' +
    '             FileInputStream fis = new FileInputStream(afd.getFileDescriptor());\n' +
    '             FileChannel channel = fis.getChannel()) {\n' +
    '            return channel.map(FileChannel.MapMode.READ_ONLY, afd.getStartOffset(), afd.getDeclaredLength());\n' +
    '        }\n' +
    '    }\n\n' +
    '    private ByteBuffer prepareAudioTensor(byte[] audioData, Language language) {\n' +
    '        int sampleCount = audioData.length / 2;\n' +
    '        short[] shortData = new short[sampleCount];\n' +
    '        ByteBuffer.wrap(audioData).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer().get(shortData);\n' +
    '        ByteBuffer inputBuffer = ByteBuffer.allocateDirect(sampleCount * 4).order(ByteOrder.nativeOrder());\n' +
    '        for (int i = 0; i < sampleCount; i++) {\n' +
    '            inputBuffer.putFloat(shortData[i] / 32768.0f);\n' +
    '        }\n' +
    '        inputBuffer.rewind();\n' +
    '        return inputBuffer;\n' +
    '    }'
  );
  out = out.replace(/private String decodeTranscription\(TensorBuffer outputBuffer\)/, 'private String decodeTranscription(ByteBuffer outputBuffer)');
  out = out.replace(/private float calculateConfidence\(TensorBuffer outputBuffer\)/, 'private float calculateConfidence(ByteBuffer outputBuffer)');
  return out;
});

// 4c. Tools/totp-rfc-test/build.gradle: add Google Maven Central mirror before mavenCentral()
//     to prevent HTTP 429 rate-limiting failures on GitHub runners.
patchFile('Tools/totp-rfc-test/build.gradle', (src) => {
  if (src.includes('maven-central.storage-download.googleapis.com')) {
    return src;
  }
  return src.replace(
    /repositories\s*\{\s*\n/,
    'repositories {\n    maven { url = uri("https://maven-central.storage-download.googleapis.com/maven2/") }\n'
  );
});

// 5. Other app modules: remove overlapping sourceSets { main { jniLibs/res/assets } } blocks
const otherAppModules = [
  'TMessagesProj_AppHockeyApp/build.gradle',
  'TMessagesProj_AppHuawei/build.gradle',
  'TMessagesProj_AppStandalone/build.gradle',
  'TMessagesProj_AppTests/build.gradle',
];

for (const modPath of otherAppModules) {
  patchFile(modPath, (src) => {
    return src.replace(
      /\n    sourceSets \{\n        main \{\n            jniLibs\.srcDirs = \['\.\.\/TMessagesProj\/jni\/'\]\n            res\.srcDirs = \['\.\.\/TMessagesProj\/src\/main\/res'\]\n            assets\.srcDirs = \['\.\.\/TMessagesProj\/src\/main\/assets'\]\n        \}\n    \}\n/m,
      '\n'
    );
  });
}

// 6. TMessagesProj/src/main/java/org/telegram/ui/MainTabsActivity.java
//    Telegram 13.4.0 removed dropCallsFragmentAfterPageScroll and replaced it with
//    replaceFragmentAtPosition[] handled by checkReplacedFragments(true) on the line above.
patchFile('TMessagesProj/src/main/java/org/telegram/ui/MainTabsActivity.java', (src) => {
  return src.replace(
    /            if \(currentPosition != POSITION_CALLS_OR_SETTINGS && dropCallsFragmentAfterPageScroll\) \{\n                dropFragmentAtPosition\(POSITION_CALLS_OR_SETTINGS\);\n                dropCallsFragmentAfterPageScroll = false;\n            \}\n/,
    ''
  );
});

// 6b. TMessagesProj/src/main/java/org/telegram/tgnet/TLRPC.java
//     Telegram 13.4.0 added TL_messageActionBotInvite (line ~26007, case ~25366) and
//     TL_messages_inviteUsersToBot (line ~64230). Remove the duplicate NG merge copies
//     that caused duplicate-class errors and Gradle ConstantsTreeVisitor NPE during javac.
patchFile('TMessagesProj/src/main/java/org/telegram/tgnet/TLRPC.java', (src) => {
  let out = src;

  // Remove duplicate switch case right after TL_messageActionBotAllowed.constructor
  out = out.replace(
    /                case TL_messageActionBotAllowed\.constructor:\n                    return new TL_messageActionBotAllowed\(\);\n                case TL_messageActionBotInvite\.constructor:\n                    return new TL_messageActionBotInvite\(\);\n/,
    '                case TL_messageActionBotAllowed.constructor:\n                    return new TL_messageActionBotAllowed();\n'
  );

  // Remove duplicate TL_messageActionBotInvite + TL_messages_inviteUsersToBot block right before TL_messageActionEmpty
  out = out.replace(
    /\n    public static class TL_messageActionBotInvite extends MessageAction \{\n        public static final int constructor = 0xe509b17b;\n\n        public long inviter_id;\n\n        public void readParams\(InputSerializedData stream, boolean exception\) \{\n            inviter_id = stream\.readInt64\(exception\);\n        \}\n\n        public void serializeToStream\(OutputSerializedData stream\) \{\n            stream\.writeInt32\(constructor\);\n            stream\.writeInt64\(inviter_id\);\n        \}\n    \}\n\n    public static class TL_messages_inviteUsersToBot extends TLMethod<Bool> \{\n        public static final int constructor = 0x1db7effb;\n\n        public InputUser bot;\n        public ArrayList<InputUser> users = new ArrayList<>\(\);\n\n        public Bool deserializeResponseT\(InputSerializedData stream, int constructor, boolean exception\) \{\n            return Bool\.TLdeserialize\(stream, constructor, exception\);\n        \}\n\n        public void serializeToStream\(OutputSerializedData stream\) \{\n            stream\.writeInt32\(constructor\);\n            bot\.serializeToStream\(stream\);\n            Vector\.serialize\(stream, users\);\n        \}\n    \}\n\n    public static class TL_messageActionEmpty extends MessageAction \{/,
    '\n    public static class TL_messageActionEmpty extends MessageAction {'
  );

  return out;
});

// 7. .github/workflows/build.yml
//    - Run Java + Manifest + Resources fast-fail check before native CMake assembly (~2.5 min).
//    - Remove redundant --rerun-tasks from Build Release AAB.
patchFile('.github/workflows/build.yml', (src) => {
  let out = src;

  out = out.replace(
    'branches: [ master, feature/nayagram-hub-step1 ]',
    'branches: [ MasterPro, master, feature/nayagram-hub-step1 ]'
  );
  out = out.replace(
    'branches: [ master ]',
    'branches: [ MasterPro, master ]'
  );
  out = out.replace(
    "if: github.ref == 'refs/heads/master'",
    "if: github.ref == 'refs/heads/MasterPro' || github.ref == 'refs/heads/master'"
  );

  out = out.replace(
    /      - name: Test production TOTP library against RFC 6238 vectors\n        run: \.\/gradlew --no-daemon -p Tools\/totp-rfc-test rfc6238Test\n/,
    '      - name: Test production TOTP library against RFC 6238 vectors\n' +
      '        run: |\n' +
      '          ./gradlew --no-daemon -p Tools/totp-rfc-test rfc6238Test || (sleep 5 && ./gradlew --no-daemon -p Tools/totp-rfc-test rfc6238Test)\n'
  );

  if (!out.includes(':TMessagesProj_App:processBundleAfat_SDK23ReleaseMainManifest')) {
    if (out.includes('./gradlew :TMessagesProj:compileReleaseJavaWithJavac \\\n            --no-build-cache --stacktrace')) {
      out = out.replace(
        './gradlew :TMessagesProj:compileReleaseJavaWithJavac \\\n            --no-build-cache --stacktrace',
        './gradlew :TMessagesProj:compileReleaseJavaWithJavac \\\n            :TMessagesProj_App:processBundleAfat_SDK23ReleaseMainManifest \\\n            :TMessagesProj_App:processBundleAfat_SDK23ReleaseResources \\\n            --no-build-cache --stacktrace'
      );
    } else if (!out.includes(':TMessagesProj:compileReleaseJavaWithJavac')) {
      out = out.replace(
        /      - name: Assemble VoIP Native Libs \(Fat Release, no cache\)\n/,
        '      - name: Compile Java Sources (Fast Fail Check)\n' +
          '        run: |\n' +
          '          ./gradlew :TMessagesProj:compileReleaseJavaWithJavac \\\n' +
          '            :TMessagesProj_App:processBundleAfat_SDK23ReleaseMainManifest \\\n' +
          '            :TMessagesProj_App:processBundleAfat_SDK23ReleaseResources \\\n' +
          '            --no-build-cache --stacktrace\n\n' +
          '      - name: Assemble VoIP Native Libs (Fat Release, no cache)\n'
      );
    }
  }

  out = out.replace(
    /(\.\/gradlew :TMessagesProj_App:bundleBundleAfat_SDK23Release \\\n(?:[^\n]*\\\n)*?\s*)--no-build-cache --rerun-tasks --stacktrace/,
    '$1--no-build-cache --stacktrace'
  );

  return out;
});

console.log(`[fix-agp9] Complete. Modified ${changedFiles.length} file(s).`);
