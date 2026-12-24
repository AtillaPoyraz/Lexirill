![Lexirill — Learn a little with every glance](docs/cover.svg)

# Lexirill

[![CI](https://github.com/AtillaPoyraz/Lexirill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/AtillaPoyraz/Lexirill/actions/workflows/ci.yml)

![Platforms — iOS and Android](https://img.shields.io/badge/iOS%20%2B%20Android-103238) [![Code license — MIT](https://img.shields.io/badge/Code-MIT-166853)](LICENSE) ![Source version 1.1.0](https://img.shields.io/badge/Source-v1.1.0-103238) ![Free and ad-free](https://img.shields.io/badge/Free%20%C2%B7%20No%20ads-D2F59A)

**Learn words. Not subscriptions.**

Free, open-source vocabulary learning for iOS and Android. No ads, no subscriptions, no premium vocabulary paywall.

Save an English word while you read. See it again on your phone’s widget. When you have a minute, try recalling the meaning before you reveal the answer.

**[Try five cards online](https://atillapoyraz.github.io/Lexirill/)** · [Download for iPhone](https://apps.apple.com/tr/app/lexirill/id6850663601?l=tr) · [Join Android beta](https://atillapoyraz.github.io/Lexirill/beta.html?lang=en) · [Türkçe](README.tr.md)

[![Download on the App Store](https://img.shields.io/badge/App%20Store-Download-103238?style=for-the-badge&logo=apple&logoColor=white)](https://apps.apple.com/tr/app/lexirill/id6850663601?l=tr) [![Join Android closed beta](https://img.shields.io/badge/Android-Closed%20Beta-166853?style=for-the-badge&logo=android&logoColor=white)](https://atillapoyraz.github.io/Lexirill/beta.html?lang=en)

<a href="https://www.producthunt.com/products/lexirill?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-lexirill" target="_blank" rel="noopener noreferrer"><img alt="Lexirill - Learn English with free, open-source vocabulary widgets | Product Hunt" width="250" height="54" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1380426&amp;theme=light&amp;t=1798105968275"></a>

Available on the App Store for iOS. Android is currently in closed testing. Follow the two-step beta guide to join the Google Group and enroll on Google Play.

## What's new in v1.1.0

- Direct word translations.
- Improved vocabulary rotation with fewer repetitions.
- Refined definitions and example sentences.
- Improved language display modes and widget consistency.

See the [Changelog](CHANGELOG.md) for details.

## Why Lexirill?

| Learning experience | Lexirill |
| --- | --- |
| Built-in vocabulary | 1,000 everyday and academic words |
| Subscription or advertising | None |
| Account required | No |
| Personal vocabulary and review | Included |
| Source code | Open source (MIT application code) |

## A look inside

These screenshots show the iPhone app. Select a screen to see it in detail.

| Today | Lock Screen | Library | Review | Settings |
| :---: | :---: | :---: | :---: | :---: |
| [![Definition and example for robust](docs/screenshots/today.webp)](docs/screenshots/today.webp) | [![Word and Example widgets under the clock](docs/screenshots/lockscreen.webp)](docs/screenshots/lockscreen.webp) | [![Everyday and academic word collections](docs/screenshots/library.webp)](docs/screenshots/library.webp) | [![Recall the meaning of afford](docs/screenshots/review.webp)](docs/screenshots/review.webp) | [![Language, daily goal and widget settings](docs/screenshots/settings.webp)](docs/screenshots/settings.webp) |

## What you can do

- **Start offline** with 600 everyday words and 400 academic words. No account required.
- **Build your own library** with personal cards, bookmarks, favorites and optional online dictionary lookup.
- **Listen and translate.** Hear English pronunciation and read definitions in English, a supported translation language or both.
- **Practice recall.** Choose Again, Hard or Good to schedule the next review. Track your daily goal as you go.

| Feature | iPhone | Android |
| --- | --- | --- |
| Home Screen widget | Small, medium and large | Resizable |
| Lock Screen widgets | Word and Example | Unavailable |
| On-device translation | Apple Translation | Google ML Kit |
| JSON backup and restore | Yes | Yes |

## Try your first word

1. Open **Library**, search for **feasible** and bookmark it.
2. In **Settings**, set **Study source** to **My vocabulary**.
3. Add a Lexirill widget from your phone’s widget gallery. On iPhone, place Word and Example side by side below the Lock Screen clock.
4. Open **Review** and recall the definition before tapping **Reveal meaning**.

Widget intervals range from 5 minutes to 24 hours. Your operating system controls the actual refresh time.

## Installation

- **iPhone (iOS 18+):** [Install from the App Store](https://apps.apple.com/tr/app/lexirill/id6850663601?l=tr).
- **Android (Android 8+):** [Join the closed beta](https://atillapoyraz.github.io/Lexirill/beta.html?lang=en) and follow both enrollment steps. An up-to-date Android System WebView is required.

### Build from source

[Version 1.1.0](https://github.com/AtillaPoyraz/Lexirill/releases/tag/v1.1.0) is available as source code. Keep the shared `web/` directory alongside both mobile projects.

- [iPhone developer setup](docs/DEVELOPMENT.md#iphone) requires Xcode 16+.
- [Android developer setup](docs/DEVELOPMENT.md#android) requires Android Studio and the documented SDK tools.
- [Run the local browser preview](docs/DEVELOPMENT.md#try-it-in-a-browser) to explore the full catalog. Widgets and device translation require a mobile build.

## Roadmap

Planned priorities (not release commitments):

- [ ] Editorial review of all 1,000 built-in words.
- [ ] CEFR A1–C2 vocabulary levels and IPA pronunciation notation.
- [ ] Expanded vocabulary and exam-focused collections.
- [ ] More widget themes, learning statistics and community word packs.

 [Suggest a feature](https://github.com/AtillaPoyraz/Lexirill/issues/new/choose) and tell us how you would use it.

## Help and feedback

Read the [support guide](https://atillapoyraz.github.io/Lexirill/support.html) or email [lexirill.app@gmail.com](mailto:lexirill.app@gmail.com) for help or privacy questions.

## Version history

[Latest release](https://github.com/AtillaPoyraz/Lexirill/releases/tag/v1.1.0) · [Changelog](CHANGELOG.md) · [v1.0.0 source release notes](docs/RELEASE_NOTES_1.0.0.md)

## Contributing

Found an awkward definition? Send the word, your suggested meaning and an original example. For a widget issue, include your device, OS version and what you expected to see.

[Contribution guide](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Build and test](docs/DEVELOPMENT.md) · [Device checklist](ios/Tests/Device.md)

## Privacy

Your library and progress stay on your device. Export a JSON backup before reinstalling or switching phones. Online searches send the term to a dictionary service. Translation models may need a download, and platform services may send diagnostics.

[Privacy details](PRIVACY.md) · [Report a security issue](SECURITY.md)

## License

The application code uses the [MIT license](LICENSE). The catalog includes adapted [WordNet 3.0](https://wordnet.princeton.edu/) material under its [own license](web/WordNet-LICENSE.txt). Some definitions and examples still need editorial review. Online lookup results retain available attribution under More details.

The Gradle wrapper uses [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). Platform SDKs and language models have separate terms. Review the [ML Kit translation requirements](https://developers.google.com/ml-kit/language/translation/translation-terms) before publishing.

## Support Lexirill

I built Lexirill while preparing for IELTS. I wanted to see the words I kept forgetting each time I checked my phone.

If Lexirill helps you learn, a coffee helps me test widgets on more devices. You can also star the project, report a bug or improve a definition. Lexirill is free to use with or without a contribution.

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/atillapoyraz)
