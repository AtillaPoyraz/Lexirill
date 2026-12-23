# Build and test Lexirill

[Overview](../README.md) · [Türkçe kurulum](../README.tr.md)

For normal installation, [download on the App Store](https://apps.apple.com/tr/app/lexirill/id6850663601?l=tr) or [join the Android closed beta](https://atillapoyraz.github.io/Lexirill/beta.html?lang=en). The instructions below are for developers building from source.

## Build

Keep the repository intact. Both projects package the same **web/** directory. Its HTML, CSS and JavaScript implement the screens, review model, catalog, translation cache and widget data. Native code handles storage, pronunciation, translation, file sharing and widget rendering. No server, npm install or API key is required.

### Android

Use Android Studio with JDK 17, Android SDK 36 and Build Tools 35.0.0. Open **android/** or run the following from the root.

    cd android
    bash gradlew assembleDebug

The test APK is at android/app/build/outputs/apk/debug/app-debug.apk. Use Android 8+ with an updated Android System WebView supporting structuredClone and dialog. Install an English TTS voice. Translation uses Google ML Kit. Long press the launcher to add the resizable Home Screen widget. There is no Android lock screen integration in this build.

### iPhone

Open **ios/Lexirill.xcodeproj** with Xcode 16+ and choose Lexirill. The deployment target is iOS 18. Select a signing team for both targets, set the app and nested widget bundle identifiers, and select `group.com.atillapoyraz.lexirill` in App Groups for both targets. If using a different group, update both Info.plist files (LexirillAppGroup) and both entitlements files to match. The checked-in project is ready for signing configuration. Regenerating it with Python resets manual signing settings.

Apple Translation provides supported language pairs. Use a physical device for translation and widget checks. Add Word and Example side by side on the Lock Screen. Word also supports small, medium and large Home Screen sizes.

### Backups

Use Settings → Data & audio → Export JSON before changing devices or reinstalling. Restore JSON replaces the current library and review history after confirmation. There is no cloud sync.

## Verification

    node scripts/test.mjs
    python3 -m pip install playwright
    python3 -m playwright install chromium
    python3 scripts/test_ui.py
    python3 scripts/test_zoom.py

Use Node 22+ and a Python virtual environment. The browser suite simulates both message bridges. Native SDK behavior and actual widget scheduling need [device checks](../ios/Tests/Device.md).


## Try it in a browser

Run the following from the repository root and open [the local preview](http://localhost:8080/).

    python3 -m http.server 8080 --bind 127.0.0.1 --directory web

Search for **feasible**, save it, then choose **My vocabulary** in Settings. Open Review and test yourself. The preview stores your practice in your browser. Widgets and on-device translation need a mobile build.

## Study

- Today displays a rotating word, an English example, pronunciation controls and a daily goal. Try **+** to add a word manually or use offline or optional online lookup.
- Library contains 600 everyday and 400 academic cards. Bookmark a card for My vocabulary, star favorites, edit details or search across collections.
- Review counts distinct cards per local day. Again schedules ten minutes, Hard one day, Good one day then three, doubling up to sixty. Returning cards have priority.
- Settings defaults to English definitions. Select a target supported by your device, such as Spanish, Japanese or Turkish. Choose Translation only or Both. Use Translate definition on one card or Prepare missing translations for the selected study source. Keep Settings open during preparation. Stopping retains completed entries. Models may require a download. Missing translations fall back to available English definitions. English examples stay in English.
- Widget intervals range from 5 minutes to 24 hours. Mixed mode alternates saved and other cards when both exist. Due priority is calculated on save or refresh. The OS controls actual refresh timing. Open the app once before adding widgets.
