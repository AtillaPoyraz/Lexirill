![Lexirill — Learn a little with every glance. English vocabulary widgets for iOS and Android](docs/cover.svg)

# Lexirill

Save a word you came across today. See it again when you check your phone. When you have a minute, try recalling its meaning before you reveal the answer.

**Free · No ads · No account · 1,000 offline cards · MIT code**

[Try five cards online](https://atillapoyraz.github.io/Lexirill/) · [Build for iPhone](#iphone) · [Build for Android](#android) · [Türkçe kurulum](README.tr.md) · [Contribute](CONTRIBUTING.md)

## Try it in a browser

Run the following from the repository root and open [the local preview](http://localhost:8080/).

    python3 -m http.server 8080 --bind 127.0.0.1 --directory web

Search for **feasible**, save it, then choose **My vocabulary** in Settings. Open Review and test yourself. The preview stores your practice in your browser. Widgets and on-device translation need a mobile build.

## What runs where

| Feature | iPhone | Android |
| --- | --- | --- |
| Home Screen | Small, medium and large | Resizable |
| Lock Screen | Word and Example side by side | Unavailable |
| On-device translation | Apple Translation | Google ML Kit |
| Personal cards, daily review and JSON backup | Yes | Yes |

**Version 1.5.1** is a source release for testing. The Android debug build and shared browser tests have passed locally. See the [device checklist](ios/Tests/Device.md) for remaining verification, including iOS builds and widget timing.

## Help shape Lexirill

Try one personal word for a week. [Tell us](https://github.com/AtillaPoyraz/Lexirill/issues/new/choose) which widget you kept, what made you open a review and what got in the way. For a catalog correction, include the term, the intended meaning and an original example. Please keep your private vocabulary out of reports.

## Study

- Today displays a rotating word, an English example, pronunciation controls and a daily goal. Try **+** to add a word manually or use offline or optional online lookup.
- Library contains 600 everyday and 400 academic cards. Bookmark a card for My vocabulary, star favorites, edit details or search across collections.
- Review counts distinct cards per local day. Again schedules ten minutes, Hard one day, Good one day then three, doubling up to sixty. Returning cards have priority.
- Settings defaults to English definitions. Select a target supported by your device, such as Spanish, Japanese or Turkish. Choose Translation only or Both. Use Translate definition on one card or Prepare missing translations for the selected study source. Keep Settings open during preparation. Stopping retains completed entries. Models may require a download. Missing translations fall back to available English definitions. English examples stay in English.
- Widget intervals range from 5 minutes to 24 hours. Mixed mode alternates saved and other cards when both exist. Due priority is calculated on save or refresh. The OS controls actual refresh timing. Open the app once before adding widgets.

## Build

Keep the repository intact. Both projects package the same **web/** directory. Its HTML, CSS and JavaScript implement the screens, review model, catalog, translation cache and widget data. Native code handles storage, pronunciation, translation, file sharing and widget rendering. No server, npm install or API key is required.

### Android

Use Android Studio with JDK 17, Android SDK 35 and Build Tools 35.0.0. Open **android/** or run the following from the root.

    cd android
    bash gradlew assembleDebug

The test APK is at android/app/build/outputs/apk/debug/app-debug.apk. Use Android 8+ with an updated Android System WebView supporting structuredClone and dialog. Install an English TTS voice. Translation uses Google ML Kit. Long press the launcher to add the resizable Home Screen widget. There is no Android lock screen integration in this build.

### iPhone

Open **ios/Lexirill.xcodeproj** with Xcode 16+ and choose Lexirill. The deployment target is iOS 18. Select a signing team for both targets, set the app and nested widget bundle identifiers, enable the same App Group for both and match the project setting VOCABLOOP_APP_GROUP. The checked-in project is ready for signing configuration. Regenerating it with Python resets manual signing settings.

Apple Translation provides supported language pairs. Use a physical device for translation and widget checks. Add Word and Example side by side on the Lock Screen. Word also supports small, medium and large Home Screen sizes.

### Upgrading and backup

Export JSON before upgrading. Use the original team, bundle IDs and App Group for an in-place iOS upgrade. On first launch the app reads vocabulary-v1.json if vocabulary-v15.json is absent. New writes use the latter. The earlier file is not updated. For a new installation or a different platform, use Settings → Data & audio → Restore JSON. Restore replaces the current library after confirmation. A 1.5 backup can include multiple languages and is intended for 1.5. There is no cloud sync.

## Verification

    node scripts/test.mjs
    python3 -m pip install playwright
    python3 -m playwright install chromium
    python3 scripts/test_ui.py
    python3 scripts/test_zoom.py

Use Node 22+ and a Python virtual environment. The browser suite simulates both message bridges. Native SDK behavior and actual widget scheduling need [device checks](ios/Tests/Device.md). For a quick preview run python3 -m http.server 8080 --directory web and open http://localhost:8080. Preview data is separate.

## Open source

Original application code is [MIT licensed](LICENSE). The catalog includes adapted [WordNet 3.0](https://wordnet.princeton.edu/) material under its [own license](web/WordNet-LICENSE.txt). Definitions and examples have not all received editorial review. Individual online lookup results retain available attribution under More details. The Gradle wrapper is distributed under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). Platform SDKs and language models have separate terms. Check [ML Kit translation requirements](https://developers.google.com/ml-kit/language/translation/translation-terms) before publishing.

See [privacy](PRIVACY.md), [contribution guidelines](CONTRIBUTING.md) and [security reporting](SECURITY.md).
