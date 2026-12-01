# NayaGram Android — Step 2 Live Cloud Integration Guide

Zero Firebase Android SDK required · 100% Google Play Privacy-First (no chat data, no phone numbers, no PII).

## 1. Copy the 2 Ready-Made Java Files into `NayaGramAndroid`

1. `TMessagesProj/src/main/java/org/nayagram/platform/remote/NayaRemoteConfigClient.java`
2. `TMessagesProj/src/main/java/org/nayagram/platform/ui/NayaHubActivity.java`

## 2. Hook 1 — Sync Silently on App Launch (`ApplicationLoader.java`)

Inside `ApplicationLoader.postInitApplication()`:

```java
org.nayagram.platform.remote.NayaRemoteConfigClient
    .getInstance(applicationContext)
    .refreshAsync(false, null);
```

## 3. Hook 2 — Evaluate Remote Feature Switches (`NayaConfig.java`)

Add this helper inside `org.nayagram.platform.NayaConfig`:

```java
public boolean isRemoteModuleEnabled(String flagKey, boolean localDefault) {
    return org.nayagram.platform.remote.NayaRemoteConfigClient
        .getInstance(org.telegram.messenger.ApplicationLoader.applicationContext)
        .isFeatureEnabled(flagKey, org.telegram.messenger.BuildVars.BUILD_VERSION, localDefault);
}
```

## 4. Hook 3 — Open NayaGram Hub from Settings (`NGSettingsActivity.java`)

Add a row click handler in `NGSettingsActivity`:

```java
presentFragment(new org.nayagram.platform.ui.NayaHubActivity());
```

## Live Verified Firestore Endpoints (asia-south1)

- Remote Config: `https://firestore.googleapis.com/v1/projects/gen-lang-client-0045771105/databases/ai-studio-nayagramuiuxfixe-b834e745-f6aa-4e3c-a0e2-1062530de2e8/documents/remote_config/android_prod`
- Structured Query: `https://firestore.googleapis.com/v1/projects/gen-lang-client-0045771105/databases/ai-studio-nayagramuiuxfixe-b834e745-f6aa-4e3c-a0e2-1062530de2e8/documents:runQuery`
