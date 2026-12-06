#!/usr/bin/env node
/**
 * Idempotent Android 15+ (targetSdk 35/36) Google Play Console fix for:
 *   "Restricted foreground service types: Apps targeting Android 15 or later cannot
 *    use BOOT_COMPLETED broadcast receivers to launch certain foreground service types."
 *     - org.telegram.messenger.NotificationsService.b
 *     - org.telegram.messenger.voip.VoIPService.startForegroundSafe
 *
 * Also bumps APP_VERSION_CODE 4113 -> 4114 (Play versionCode 41142, v4.26.92 NG)
 * so the fixed AAB can be uploaded directly to Google Play Console over 41132.
 *
 * Usage: node scripts/fix-android15-boot-fgs.mjs <repoDir>
 */

import fs from 'node:fs';
import path from 'node:path';

const repoDir = process.argv[2];
if (!repoDir) {
  console.error('Usage: node scripts/fix-android15-boot-fgs.mjs <repoDir>');
  process.exit(1);
}

const changedFiles = [];

function patchFile(relPath, transform) {
  const fullPath = path.join(repoDir, relPath);
  if (!fs.existsSync(fullPath)) {
    console.warn(`[fix-fgs] Missing file: ${relPath}`);
    return;
  }
  const before = fs.readFileSync(fullPath, 'utf8');
  const after = transform(before);
  if (after !== before) {
    fs.writeFileSync(fullPath, after, 'utf8');
    changedFiles.push(relPath);
    console.log(`[fix-fgs] Patched: ${relPath}`);
  } else {
    console.log(`[fix-fgs] Already clean: ${relPath}`);
  }
}

// 1. AppStartReceiver.java:
//    Completely disconnect BOOT_COMPLETED from ApplicationLoader.postInitApplication(),
//    ApplicationLoader.startPushService(), AutoReplySyncWorker, NotificationsService, and VoIPService.
//    Only enforce passcode lock on boot/package-replace.
patchFile('TMessagesProj/src/main/java/org/telegram/messenger/AppStartReceiver.java', () => `/*
 * This is the source code of Telegram for Android v. 5.x.x.
 * It is licensed under GNU GPL v. 2 or later.
 * You should have received a copy of the license in this archive (see LICENSE).
 *
 * Copyright Nikolai Kudashov, 2013-2018.
 */

package org.telegram.messenger;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class AppStartReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) {
            return;
        }
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            // Android 15+ (targetSdk >= 35) strictly forbids starting restricted foreground
            // service types (dataSync, camera, microphone, mediaPlayback, mediaProjection)
            // from BOOT_COMPLETED broadcast receivers. Only enforce passcode lock here;
            // FCM push and WorkManager handle background wake-ups safely after reboot.
            AndroidUtilities.runOnUIThread(() -> {
                try {
                    SharedConfig.loadConfig();
                    if (SharedConfig.passcodeHash.length() > 0) {
                        SharedConfig.appLocked = true;
                        SharedConfig.saveConfig();
                    }
                } catch (Throwable t) {
                    FileLog.e("AppStartReceiver error", t);
                }
            });
        }
    }
}
`);

// 2. NotificationsService.java:
//    Remove startForegroundCompat() / startForeground(..., FOREGROUND_SERVICE_TYPE_DATA_SYNC)
//    completely (matching official Telegram Android). Keep non-foreground background sync
//    and network-restore callback for Auto-Reply, and use KeepAliveJob on destroy instead of
//    broadcasting to AppStartReceiver.
patchFile('TMessagesProj/src/main/java/org/telegram/messenger/NotificationsService.java', () => `/*
 * This is the source code of Telegram for Android v. 1.3.x.
 * It is licensed under GNU GPL v. 2 or later.
 * You should have received a copy of the license in this archive (see LICENSE).
 *
 * Copyright Nikolai Kudashov, 2013-2018.
 */

package org.telegram.messenger;

import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;
import android.net.Network;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

import androidx.annotation.NonNull;

import org.telegram.tgnet.ConnectionsManager;

public class NotificationsService extends Service {

    private static final long HEARTBEAT_MS = 45_000L;

    private final Handler serviceHandler = new Handler(Looper.getMainLooper());
    private ConnectivityManager connectivityManager;
    private ConnectivityManager.NetworkCallback networkCallback;
    private int heartbeatTick = 0;

    private final Runnable heartbeatRunnable = new Runnable() {
        @Override
        public void run() {
            if (!AutoReplyManager.getInstance().isAutoReplyEnabled()) {
                return;
            }
            heartbeatTick++;
            final boolean shouldSyncDiff = (heartbeatTick % 4 == 0)
                    || ApplicationLoader.mainInterfacePaused
                    || !ApplicationLoader.isScreenOn;
            syncActiveAccounts(shouldSyncDiff);
            serviceHandler.removeCallbacks(this);
            serviceHandler.postDelayed(this, HEARTBEAT_MS);
        }
    };

    private final Runnable networkRestoreSyncRunnable = () -> {
        if (AutoReplyManager.getInstance().isAutoReplyEnabled()) {
            syncActiveAccounts(true);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        ApplicationLoader.postInitApplication();
        registerNetworkRestoreCallback();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        ApplicationLoader.postInitApplication();
        if (AutoReplyManager.getInstance().isAutoReplyEnabled()) {
            AutoReplyManager.getInstance().ensureBackgroundKeepAlive();
            syncActiveAccounts(true);
            serviceHandler.removeCallbacks(heartbeatRunnable);
            serviceHandler.postDelayed(heartbeatRunnable, HEARTBEAT_MS);
        } else {
            serviceHandler.removeCallbacks(heartbeatRunnable);
        }
        return START_STICKY;
    }

    private void registerNetworkRestoreCallback() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N || networkCallback != null) {
            return;
        }
        try {
            connectivityManager = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (connectivityManager != null) {
                networkCallback = new ConnectivityManager.NetworkCallback() {
                    @Override
                    public void onAvailable(@NonNull Network network) {
                        serviceHandler.removeCallbacks(networkRestoreSyncRunnable);
                        serviceHandler.postDelayed(networkRestoreSyncRunnable, 800L);
                    }
                };
                connectivityManager.registerDefaultNetworkCallback(networkCallback);
            }
        } catch (Throwable t) {
            FileLog.e("NotificationsService registerNetworkCallback error", t);
        }
    }

    private void unregisterNetworkRestoreCallback() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && connectivityManager != null && networkCallback != null) {
            try {
                connectivityManager.unregisterNetworkCallback(networkCallback);
            } catch (Throwable ignored) {}
            networkCallback = null;
        }
    }

    private void syncActiveAccounts(boolean fetchDifference) {
        AndroidUtilities.runOnUIThread(() -> {
            try {
                for (int a = 0; a < UserConfig.MAX_ACCOUNT_COUNT; a++) {
                    if (UserConfig.getInstance(a).isClientActivated()) {
                        ConnectionsManager cm = ConnectionsManager.getInstance(a);
                        cm.keepNetworkAliveInBackground();
                        cm.checkConnection();
                        if (fetchDifference) {
                            MessagesController.getInstance(a).getDifference();
                        }
                    }
                }
            } catch (Throwable t) {
                FileLog.e("NotificationsService sync error", t);
            }
        });
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        serviceHandler.removeCallbacksAndMessages(null);
        unregisterNetworkRestoreCallback();
        super.onDestroy();
        SharedPreferences preferences = MessagesController.getGlobalNotificationsSettings();
        if (preferences.getBoolean("pushService", true) || AutoReplyManager.getInstance().isAutoReplyEnabled()) {
            try {
                KeepAliveJob.startJob();
            } catch (Throwable ignored) {}
        }
    }
}
`);

// 3. ApplicationLoader.java:
//    Never launch NotificationsService via startForegroundService() (which requires dataSync FGS).
//    Use non-foreground startService() wrapped in try/catch with KeepAliveJob fallback.
patchFile('TMessagesProj/src/main/java/org/telegram/messenger/ApplicationLoader.java', (src) => {
  return src.replace(
    /                Intent serviceIntent = new Intent\(applicationContext, NotificationsService\.class\);\r?\n                if \(autoReplyEnabled\) \{\r?\n                    serviceIntent\.putExtra\(NotificationsService\.EXTRA_START_FOREGROUND, true\);\r?\n                    if \(Build\.VERSION\.SDK_INT >= 26\) \{\r?\n                        applicationContext\.startForegroundService\(serviceIntent\);\r?\n                    \} else \{\r?\n                        applicationContext\.startService\(serviceIntent\);\r?\n                    \}\r?\n                \} else \{\r?\n                    applicationContext\.startService\(serviceIntent\);\r?\n                \}/,
    '                Intent serviceIntent = new Intent(applicationContext, NotificationsService.class);\n' +
    '                applicationContext.startService(serviceIntent);'
  );
});

// 4. AutoReplySyncWorker.java:
//    Do not call ApplicationLoader.startPushService() inside WorkManager doWork()
//    (WorkManager has its own BOOT_COMPLETED RescheduleReceiver; doWork already syncs directly).
patchFile('TMessagesProj/src/main/java/org/telegram/messenger/AutoReplySyncWorker.java', (src) => {
  return src.replace(
    /                        ApplicationLoader\.startPushService\(\);\r?\n/,
    ''
  );
});

// 5. TMessagesProj/src/main/AndroidManifest.xml:
//    - Remove android:foregroundServiceType="dataSync" from .NotificationsService
//      (it is a pure non-foreground background service).
//    - Remove unused custom action org.nayagram.platform.start from AppStartReceiver.
patchFile('TMessagesProj/src/main/AndroidManifest.xml', (src) => {
  let out = src;
  out = out.replace(
    /(<service\s+android:name="\.NotificationsService"\s+android:enabled="true"\s+android:exported="true")\s+android:foregroundServiceType="dataSync"(\s*\/>)/,
    '$1$2'
  );
  out = out.replace(
    /                <action android:name="org\.nayagram\.platform\.start" \/>\r?\n/,
    ''
  );
  return out;
});

// 6. VoIPService.java:
//    Harden startForegroundSafe() so Android 15+ ForegroundServiceStartNotAllowedException
//    is explicitly caught and never invoked when service is destroyed or has no active call.
patchFile('TMessagesProj/src/main/java/org/telegram/messenger/voip/VoIPService.java', (src) => {
  if (src.includes('ForegroundServiceStartNotAllowedException')) {
    return src;
  }
  return src.replace(
    /	private boolean startForegroundSafe\(int id, Notification notification\) \{\r?\n		foregroundId = id;\r?\n		foregroundNotification = notification;\r?\n		if \(notification == null\) \{\r?\n			return false;\r?\n		\}/,
    '\tprivate boolean startForegroundSafe(int id, Notification notification) {\n' +
    '\t\tforegroundId = id;\n' +
    '\t\tforegroundNotification = notification;\n' +
    '\t\tif (notification == null || currentState == STATE_ENDED) {\n' +
    '\t\t\treturn false;\n' +
    '\t\t}\n' +
    '\t\tif (privateCall == null && groupCall == null && callIShouldHavePutIntoIntent == null) {\n' +
    '\t\t\treturn false;\n' +
    '\t\t}'
  ).replace(
    /		\} catch \(Throwable t\) \{\r?\n			android\.util\.Log\.e\("NayaGramCall", "startForegroundSafe typed", t\);\r?\n		\}/,
    '\t\t} catch (Throwable t) {\n' +
    '\t\t\tandroid.util.Log.e("NayaGramCall", "startForegroundSafe typed", t);\n' +
    '\t\t\tif (Build.VERSION.SDK_INT >= 31 && t instanceof android.app.ForegroundServiceStartNotAllowedException) {\n' +
    '\t\t\t\treturn false;\n' +
    '\t\t\t}\n' +
    '\t\t}'
  );
});

// 7. Bump version for Google Play Console upload (41132 -> 41142, v4.26.92 NG)
patchFile('gradle.properties', (src) => {
  let out = src;
  out = out.replace(/^APP_VERSION_CODE=4113$/m, 'APP_VERSION_CODE=4114');
  out = out.replace(/^APP_VERSION_NAME=4\.26\.91 NG$/m, 'APP_VERSION_NAME=4.26.92 NG');
  return out;
});

patchFile('TMessagesProj_App/build.gradle', (src) => {
  return src.replace(
    /\/\/ NayaGram v4\.26\.91 NG: internal code 4113\. Installed\/Play code is 4113 \* 10 \+ ABI \(bundleAfat_SDK23 = 41132\)\.\r?\n    \/\/ Public name comes from APP_VERSION_NAME \("4\.26\.91 NG"\)\./,
    '// NayaGram v4.26.92 NG: internal code 4114. Installed/Play code is 4114 * 10 + ABI (bundleAfat_SDK23 = 41142).\n    // Public name comes from APP_VERSION_NAME ("4.26.92 NG").'
  );
});

console.log(`[fix-fgs] Complete. Modified ${changedFiles.length} file(s).`);
