# 🎂 Happy-BirthYay - Doğum Günü Hatırlatıcısı

Sevdiklerinizin doğum günlerini asla kaçırmayın! 🎉

## ✨ Özellikler

- 🎈 **Modern ve Şık Tasarım** - Mor gradient temada, balon animasyonlu karşılama ekranı
- 📅 **Akıllı Takvim Görünümleri** - Bugün/Hafta/Ay/Yıl seçenekleriyle doğum günlerini inceleyin
- 🎭 **Rastgele Emoji Profilleri** - Her kişi için 16 farklı emoji seçeneği
- 🔔 **Akıllı Bildirim Sistemi**
  - 1 saat öncesi (gece 23:00)
  - 1 gün öncesi (gece 00:00)
  - Doğum günü sabahı (09:00)
- 👆 **Swipe-to-Delete** - Sola kaydırarak kolayca silin
- 📱 **Safe Area Optimizasyonu** - iPhone 11 ve tüm cihazlarda mükemmel görünüm
- 💾 **Offline Çalışma** - AsyncStorage ile yerel veri saklama

## 🛠️ Teknolojiler

- **React Native** 0.81.4
- **Expo** 54.0.15
- **React Navigation** 7.x (Stack & Bottom Tabs)
- **AsyncStorage** - Veri saklama
- **expo-notifications** - Bildirim sistemi
- **date-fns** - Tarih işlemleri
- **react-native-swipe-list-view** - Swipe özelliği

## 🏗️ Mimari

Proje **SOLID prensiplerine** uygun olarak geliştirilmiştir:

### Service Katmanı
- **BirthdayService** - Doğum günü CRUD işlemleri
- **NotificationService** - Bildirim yönetimi
- **EmojiService** - Emoji atama ve yönetimi

### Ekranlar
- **WelcomeScreen** - Balon animasyonlu giriş
- **HomeScreen** - Ana dashboard
- **AddBirthdayScreen** - Doğum günü ekleme formu
- **NotificationsScreen** - Bildirim ayarları

## 🚀 Kurulum

### Gereksinimler
- Node.js (v16 veya üzeri)
- npm veya yarn
- Expo CLI
- Android Studio veya iOS Simulator

### Adımlar

1. **Projeyi klonlayın:**
```bash
git clone https://github.com/ozsoygokdeniz/Happy-BirthYay.git
cd Happy-BirthYay
```

2. **Bağımlılıkları yükleyin:**
```bash
npm install
```

3. **Uygulamayı başlatın:**
```bash
# Expo Go ile
npm start

# Android emülatörde
npm run android

# iOS simulatörde
npm run ios
```

## 📱 Kullanım

1. **İlk Açılış**: Balon animasyonuyla karşılanacaksınız, "Haydi Başlayalım!" butonuna tıklayın
2. **Doğum Günü Ekleyin**: Alt menüdeki pasta ikonuna tıklayarak yeni doğum günü ekleyin
3. **Takvim Görünümleri**: Bugün/Hafta/Ay/Yıl butonlarıyla farklı görünümlere geçin
4. **Silme**: Doğum günlerini sola kaydırarak "Sil" butonuna basın
5. **Bildirimler**: Sağ menüden bildirim ayarlarınızı özelleştirin

## 🎨 Ekran Görüntüleri

### Ana Sayfa
- Bugünkü doğum günleri
- Yaklaşan kutlamalar
- Takvim görünümleri

### Doğum Günü Ekleme
- İsim girişi
- Tarih seçici
- 16 emoji seçeneği

### Bildirim Ayarları
- Bildirim zamanlaması
- Planlanmış bildirimleri görüntüleme

## 🔔 Bildirim Sistemi

Bildirimler şu zamanlarda çalışır:
- **1 Saat Öncesi**: Doğum gününden önceki gün gece 23:00
- **1 Gün Öncesi**: Doğum gününden önceki gün gece 00:00
- **Doğum Günü**: Doğum günü sabahı 09:00

> ⚠️ **Not**: Expo Go'da bildirimler kısıtlı çalışır. Tam destek için development build gereklidir.

## 📂 Proje Yapısı

```
Happy-BirthYay/
├── assets/              # İkon ve görseller
├── src/
│   ├── screens/        # Ekran bileşenleri
│   │   ├── WelcomeScreen.js
│   │   ├── HomeScreen.js
│   │   ├── AddBirthdayScreen.js
│   │   └── NotificationsScreen.js
│   └── services/       # İş mantığı katmanı
│       ├── BirthdayService.js
│       ├── NotificationService.js
│       └── EmojiService.js
├── App.js              # Ana uygulama
└── package.json
```

## 🐛 Bilinen Sorunlar

- Expo Go'da push notification desteği sınırlıdır
- Development build kullanılması önerilir

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 👨‍💻 Geliştirici

**Gökdeniz Özsoy** - [GitHub](https://github.com/ozsoygokdeniz)

## 🙏 Teşekkürler

- Expo ekibine harika framework için
- React Native topluluğuna
- Tüm açık kaynak katkıda bulunanlara

---

**Yapım:** ❤️ ile React Native & Expo kullanılarak geliştirilmiştir

🎉 **Sevdiklerinizin doğum günlerini bir daha asla kaçırmayın!** 🎂# Happy-BirthYay
# Happy-BirthYay
