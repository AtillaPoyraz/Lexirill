# Lexirill 1.5.1 kurulumu

## Önce yedek al

VocabLoop 1.4 veya 1.5 sürümündeki kelimelerini JSON olarak dışa aktar. Eski uygulamayı silme. iPhone’da aynı geliştirici hesabını, uygulama kimliklerini ve App Group değerini kullanırsan yeni sürüm ilk açılışta eski veri dosyasını okur. Bundan sonraki değişiklikleri ayrı dosyaya kaydeder. Yeni kurulumda veya Android’e geçerken Settings → Data & audio → Restore JSON yolunu kullan. Onay verdiğinde mevcut liste ve geçmiş yedekle değiştirilir.

## iPhone

1. Ana klasörü olduğu gibi tut. Mac’te ios/Lexirill.xcodeproj dosyasını Xcode 16 veya üstünde aç.
2. Lexirill ve LexirillWidget için Signing & Capabilities altında takımını seç. Eski kimliklerini ve ortak App Group değerini kontrol et. Proje ayarlarındaki VOCABLOOP_APP_GROUP da aynı olmalı.
3. Lexirill şemasını ve iOS 18 veya üzeri iPhone’unu seçip Run’a bas. Bir kez açtıktan sonra kilit ekranına Word ve Example bileşenlerini yan yana ekle.
4. Ses kontrolü için Settings → Data & audio → Test pronunciation seçeneğini kullan.

## Android

Android Studio’da android klasörünü aç. JDK 17, Android SDK 35 ve Build Tools 35.0.0 ile Run’a bas. Terminalden derlemek için proje kökünden aşağıdaki komutu çalıştır.

    cd android && bash gradlew assembleDebug

Android 8 ve üzeri, güncel Android System WebView ve İngilizce bir ses paketi kullan. Test APK’sı mağaza sürümü için imzalanmadı. Farklı imza ile başka sürüme geçmeden önce JSON yedeğini al. Ana ekrana uzun basıp Lexirill widget’ını ekleyebilirsin. Bu sürümde Android kilit ekranı desteği yok.

## İlk kullanım

İngilizce tanımları tercih ediyorsan varsayılan ayarı koru. Başka bir dil için Settings → Translation language bölümünden cihazın sunduğu dili seç. Show meanings altında Both veya Translation only seç. Tek kartta Translate definition kullanabilir ya da Study source alanında My vocabulary seçerek Prepare missing translations ile sadece kendi listeni çevirebilirsin. İlk indirme sırasında uygulamayı açık tut.

Widget değişim aralığını Settings → Widgets bölümünden ayarla. Beş dakika seçeneği var. Pil ve işletim sistemi kısıtlamaları nedeniyle ekrandaki değişim gecikebilir. Gerekirse Refresh widgets seçeneğini kullan.

## Yayın öncesi

İki platformda gerçek cihaz kontrol listesini ios/Tests/Device.md içinde bulabilirsin. GitHub destek düğmesini etkinleştirmek için .github/FUNDING.yml içindeki örnek kullanıcı adını doğrulanmış Buy Me a Coffee hesabınla değiştir ve satırın başındaki yorum işaretini kaldır. Depoya yalnızca kaynak klasörünü yükle. İmzalama anahtarlarını ve kişisel kelime yedeğini paylaşma.

Önceki VocabLoop kurulumuyla uyum için dahili kimliklerde vocabloop adı korunur. Xcode ile Team ve kimlikleri eşleştirirsen bu sürüm eski uygulamanın üzerine kurulabilir. Uygulamayı yan yana kurmak istersen ayrı bir Bundle ID ve App Group kullanıp yedeği içe aktar.
