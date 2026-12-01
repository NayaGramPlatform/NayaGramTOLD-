# Upstream Telegram-Android v13.3.0 / v13.3.1 Merge Audit for NayaGramAndroid

Verified against:
- **NayaGramAndroid `master`**: `7019844` — `v4.26.90 NG` (Build `4112`, `TLRPC.LAYER = 233`)
- **Telegram-Android `master` (formerly `DrKLO/Telegram`)**: `5fc363d` — `13.3.1` (Build `7346`, `TLRPC.LAYER = 234`)

## Diff Audit Results

1. **`FileRefController.java` (17 changed lines in 13.3.1)**
   - **Finding**: All 17 lines exclusively reference `[DICTATION]` (`TL_messages_getTranscriptionModels`, `TL_transcriptionModel`, `org.telegram.ui.Dictation.DictationAsr.version()`).
   - **Decision**: **Do NOT cherry-pick in isolation** — would break `javac` without the full `Dictation` package and prebuilt native `libtinyasr.a` / `libtinylid.a` binaries.

2. **`CallLogActivity.java` (19 changed lines in 13.3.1)**
   - **Finding**: Disables `hideCallTabsHint` and deletes unused `showItemOptions()`. No crash or security fix.
   - **Decision**: **Skip** — not required for NayaGramAndroid stability.

3. **`TLRPC.java` & `TL_stars.java` (Layer 233 → Layer 234)**
   - **Critical Preservation Found**: `NayaGramAndroid`'s `TLRPC.java` contains a custom hook:
     - `import org.nayagram.platform.NayaGramLinkPreview;`
     - `NayaGramLinkPreview.apply(result);` inside `WebPage.TLdeserialize(...)`
   - **Decision**: Keep Layer 233 for the Step 2 Control Center release; when rebasing onto 13.3.1 later, preserve `NayaGramLinkPreview.apply(result)` in `TLRPC.java` and protect NayaGram's custom **Voice Studio Pro v2** inside `ChatActivityEnterView.java`.

## Merged & Ready Files in `android-step2/TMessagesProj/`

All 5 files below are pre-merged against live `NayaGramAndroid` `master` (`7019844`) with zero conflicts:
1. `TMessagesProj/src/main/java/org/nayagram/platform/remote/NayaRemoteConfigClient.java` (new)
2. `TMessagesProj/src/main/java/org/nayagram/platform/ui/NayaHubActivity.java` (new)
3. `TMessagesProj/src/main/java/org/telegram/messenger/ApplicationLoader.java` (+1 silent sync line)
4. `TMessagesProj/src/main/java/org/nayagram/platform/NayaConfig.java` (+remote switch & maintenance helpers)
5. `TMessagesProj/src/main/java/org/telegram/ui/NGSettingsActivity.java` (+NayaGram Hub & Updates menu item)
