![Lexirill](docs/cover.svg)

# Lexirill 1.1.0

[![CI](https://github.com/AtillaPoyraz/Lexirill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/AtillaPoyraz/Lexirill/actions/workflows/ci.yml)

**Kelime öğren, abonelik değil.**

Ücretsiz, reklamsız ve açık kaynak İngilizce kelime öğrenme uygulaması. Abonelik veya hesap zorunluluğu yok.

[English](README.md) · [Çevrimiçi dene](https://atillapoyraz.github.io/Lexirill/) · [Son sürüm](https://github.com/AtillaPoyraz/Lexirill/releases/tag/v1.1.0) · [Sürüm geçmişi](CHANGELOG.md) · [v1.0.0 sürüm notları](docs/RELEASE_NOTES_1.0.0.md) · [Topluluk kuralları](CODE_OF_CONDUCT.md)

[![App Store’dan indir](https://img.shields.io/badge/App%20Store-%C4%B0ndir-103238?style=for-the-badge&logo=apple&logoColor=white)](https://apps.apple.com/tr/app/lexirill/id6850663601?l=tr) [![Android kapalı testine katıl](https://img.shields.io/badge/Android-Kapal%C4%B1%20Test-166853?style=for-the-badge&logo=android&logoColor=white)](https://atillapoyraz.github.io/Lexirill/beta.html?lang=tr)

<a href="https://www.producthunt.com/products/lexirill?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-lexirill" target="_blank" rel="noopener noreferrer"><img alt="Lexirill - Learn English with free, open-source vocabulary widgets | Product Hunt" width="250" height="54" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1380426&amp;theme=light&amp;t=1798105968275"></a>

iOS sürümü App Store’da yayında. Android sürümü kapalı test aşamasında. İki adımlı rehberden Google grubuna ve ardından Google Play testine katılabilirsin.

## v1.1.0 Yenilikleri

- Doğrudan kelime çevirileri.
- Tekrarları azaltan geliştirilmiş kelime sıralaması.
- İyileştirilmiş kelime tanımları ve örnek cümleler.
- Geliştirilmiş dil gösterim modları ve widget uyumluluğu.

Ayrıntılar için [sürüm geçmişine](CHANGELOG.md) bakabilirsiniz.

## Neden Lexirill?

| Özellik | Lexirill |
| --- | --- |
| Hazır kelime havuzu | 600 günlük + 400 akademik kelime |
| Reklam ve abonelik | Yok |
| Kişisel kelime listesi ve tekrar | Dahil |
| Ana ekran widget | iOS ve Android |
| Kilit ekranı widget | iOS |
| Kaynak kod | MIT lisanslı uygulama kodu |

## Uygulamadan görüntüler

| Bugün | Kilit ekranı | Kütüphane | Tekrar | Ayarlar |
| --- | --- | --- | --- | --- |
| ![Bugün](docs/screenshots/today.webp) | ![Kilit ekranı](docs/screenshots/lockscreen.webp) | ![Kütüphane](docs/screenshots/library.webp) | ![Tekrar](docs/screenshots/review.webp) | ![Ayarlar](docs/screenshots/settings.webp) |

## Uygulamayı yükle

- **iPhone (iOS 18+):** [App Store’dan indir](https://apps.apple.com/tr/app/lexirill/id6850663601?l=tr).
- **Android (Android 8+):** [Kapalı test rehberini aç](https://atillapoyraz.github.io/Lexirill/beta.html?lang=tr) ve iki katılım adımını tamamla.

## Kaynak koddan kurulum (geliştiriciler için)

### iPhone

1. Ana klasörü olduğu gibi tut. Mac’te ios/Lexirill.xcodeproj dosyasını Xcode 16 veya üstünde aç.
2. Lexirill ve LexirillWidget için Signing & Capabilities altında takımını seç. Her iki hedefte App Groups altında `group.com.atillapoyraz.lexirill` seçili olmalı. Farklı bir grup kullanırsan iki Info.plist dosyasındaki LexirillAppGroup alanını ve iki entitlements dosyasını da güncelle.
3. Lexirill şemasını ve iOS 18 veya üzeri iPhone’unu seçip Run’a bas. Bir kez açtıktan sonra kilit ekranına Word ve Example bileşenlerini yan yana ekle.
4. Ses kontrolü için Settings → Data & audio → Test pronunciation seçeneğini kullan.

### Android

Android Studio’da android klasörünü aç. JDK 17, Android SDK 36 ve Build Tools 35.0.0 ile Run’a bas. Terminalden derlemek için proje kökünden aşağıdaki komutu çalıştır.

    cd android && bash gradlew assembleDebug

Android 8 ve üzeri, güncel Android System WebView ve İngilizce bir ses paketi kullan. Test APK’sı mağaza sürümü için imzalanmadı. Ana ekrana uzun basıp Lexirill widget’ını ekleyebilirsin. Bu sürümde Android kilit ekranı desteği yok.

## İlk kullanım

İngilizce tanımları tercih ediyorsan varsayılan ayarı koru. Başka bir dil için Settings → Translation language bölümünden cihazın sunduğu dili seç. Show meanings altında Both veya Translation only seç. Tek kartta Translate definition kullanabilir ya da Study source alanında My vocabulary seçerek Prepare missing translations ile sadece kendi listeni çevirebilirsin. İlk indirme sırasında uygulamayı açık tut.

Widget değişim aralığını Settings → Widgets bölümünden ayarla. Beş dakika seçeneği var. Pil ve işletim sistemi kısıtlamaları nedeniyle ekrandaki değişim gecikebilir. Gerekirse Refresh widgets seçeneğini kullan.


## Yardım ve iletişim

Teknik destek ve gizlilik soruları için [lexirill.app@gmail.com](mailto:lexirill.app@gmail.com) adresine yazabilirsin. [Yardım sayfasında](https://atillapoyraz.github.io/Lexirill/support.html) widget, çeviri ve ses ayarlarıyla ilgili yanıtları bulabilirsin.

## Lexirill’e destek ol

IELTS’e hazırlanırken sık unuttuğum kelimeleri telefonuma her baktığımda görebilmek için Lexirill’i geliştirdim. Uygulamayı ücretsiz kullanabilirsin. Projeye yıldız vererek, hata bildirerek veya bir kelimenin tanımını iyileştirerek katkıda bulunabilirsin.

Bir kahve ısmarlamak istersen desteğin widget’ları daha fazla cihazda test etmeme yardımcı olur.

[![Bana bir kahve ısmarla](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/atillapoyraz)

## Yol haritası

- [ ] 1.000 kelimenin tamamının editoryal incelemesi.
- [ ] CEFR A1–C2 seviyeleri ve IPA fonetik telaffuz.
- [ ] Genişletilmiş kelime havuzu ve sınav odaklı koleksiyonlar.
- [ ] Yeni widget temaları ve öğrenme istatistikleri.

Bunlar geliştirme hedefleridir, kesin sürüm taahhüdü değildir.

## Katkıda bulun ve lisans

[Katkı rehberi](CONTRIBUTING.md) · [Hata bildir veya öneri sun](https://github.com/AtillaPoyraz/Lexirill/issues/new/choose) · [Gizlilik](PRIVACY.md) · [Güvenlik](SECURITY.md)

Uygulama kodu [MIT](LICENSE) lisanslıdır. WordNet kaynaklı içerikler [ayrı lisansa](web/WordNet-LICENSE.txt) tabidir.
