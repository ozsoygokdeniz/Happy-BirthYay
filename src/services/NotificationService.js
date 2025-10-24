// Single Responsibility Principle: Bu sınıf sadece bildirim işlemleriyle ilgilenir
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseISO, subHours, subDays, startOfDay, addYears } from 'date-fns';

// Open/Closed Principle: Yeni bildirim türleri kolayca eklenebilir
const NOTIFICATION_TYPES = {
  ONE_HOUR_BEFORE: 'ONE_HOUR_BEFORE',
  ONE_DAY_BEFORE: 'ONE_DAY_BEFORE',
  ON_BIRTHDAY: 'ON_BIRTHDAY'
};

class NotificationService {
  constructor(settingsKey = 'notificationSettings') {
    this.settingsKey = settingsKey;
    this.defaultSettings = {
      enabled: true,
      oneHourBefore: true,
      oneDayBefore: true,
      onBirthday: true
    };
  }

  // Bildirim ayarlarını getir
  async getSettings() {
    try {
      const data = await AsyncStorage.getItem(this.settingsKey);
      return data ? { ...this.defaultSettings, ...JSON.parse(data) } : this.defaultSettings;
    } catch (error) {
      console.error('Bildirim ayarları getirilemedi:', error);
      return this.defaultSettings;
    }
  }

  // Bildirim ayarlarını güncelle
  async updateSettings(newSettings) {
    try {
      const currentSettings = await this.getSettings();
      const updatedSettings = { ...currentSettings, ...newSettings };
      await AsyncStorage.setItem(this.settingsKey, JSON.stringify(updatedSettings));
      return updatedSettings;
    } catch (error) {
      console.error('Bildirim ayarları güncellenemedi:', error);
      throw error;
    }
  }

  // Tek bir doğum günü için bildirimleri planla
  async scheduleBirthdayNotifications(birthday) {
    try {
      const settings = await this.getSettings();
      if (!settings.enabled) return;

      const birthDate = parseISO(birthday.birthDate);
      const today = new Date();
      const currentYear = today.getFullYear();
      
      // Bu yıl veya gelecek yıl doğum günü tarihi
      let nextBirthday = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());
      if (nextBirthday < today) {
        nextBirthday = addYears(nextBirthday, 1);
      }

      const age = nextBirthday.getFullYear() - birthDate.getFullYear();

      // Mevcut bildirimleri temizle
      await this.cancelBirthdayNotifications(birthday.id);

      const notificationIds = [];

      // 1 saat öncesi bildirim (gece 23:00)
      if (settings.oneHourBefore) {
        const oneHourBefore = new Date(nextBirthday);
        oneHourBefore.setDate(oneHourBefore.getDate() - 1);
        oneHourBefore.setHours(23, 0, 0, 0); // Gece 23:00'da bildir
        
        if (oneHourBefore > today) {
          const id = await Notifications.scheduleNotificationAsync({
            content: {
              title: '🎉 Doğum Günü Yaklaşıyor!',
              body: `${birthday.name} yarın ${age} yaşına girecek! 1 saat kaldı!`,
              data: { 
                birthdayId: birthday.id, 
                type: NOTIFICATION_TYPES.ONE_HOUR_BEFORE 
              },
            },
            trigger: { date: oneHourBefore },
          });
          notificationIds.push({ id, type: NOTIFICATION_TYPES.ONE_HOUR_BEFORE });
        }
      }

      // 1 gün öncesi bildirim
      if (settings.oneDayBefore) {
        const oneDayBefore = subDays(nextBirthday, 1);
        oneDayBefore.setHours(0, 0, 0, 0); // Gece 00:00'da bildir
        
        if (oneDayBefore > today) {
          const id = await Notifications.scheduleNotificationAsync({
            content: {
              title: '🎂 Doğum Günü Yarın!',
              body: `${birthday.name} yarın ${age} yaşına girecek! Hazırlık yapmayı unutma!`,
              data: { 
                birthdayId: birthday.id, 
                type: NOTIFICATION_TYPES.ONE_DAY_BEFORE 
              },
            },
            trigger: { date: oneDayBefore },
          });
          notificationIds.push({ id, type: NOTIFICATION_TYPES.ONE_DAY_BEFORE });
        }
      }

      // Doğum günü bildirimi
      if (settings.onBirthday) {
        const birthdayTime = new Date(nextBirthday);
        birthdayTime.setHours(9, 0, 0, 0); // Sabah 09:00'da bildir

        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: '🎉🎂 Doğum Günü Kutlu Olsun!',
            body: `${birthday.name} bugün ${age} yaşına girdi! 🎉 Kutlu olsun!`,
            data: { 
              birthdayId: birthday.id, 
              type: NOTIFICATION_TYPES.ON_BIRTHDAY 
            },
          },
          trigger: { date: birthdayTime },
        });
        notificationIds.push({ id, type: NOTIFICATION_TYPES.ON_BIRTHDAY });
      }

      // Bildirim ID'lerini kaydet
      await this.saveNotificationIds(birthday.id, notificationIds);
      
      return notificationIds;
    } catch (error) {
      console.error('Doğum günü bildirimleri planlanamadı:', error);
      throw error;
    }
  }

  // Doğum günü bildirimlerini iptal et
  async cancelBirthdayNotifications(birthdayId) {
    try {
      const notificationIds = await this.getNotificationIds(birthdayId);
      
      for (const notification of notificationIds) {
        await Notifications.cancelScheduledNotificationAsync(notification.id);
      }
      
      // Kayıtlı ID'leri temizle
      await this.clearNotificationIds(birthdayId);
      
      return true;
    } catch (error) {
      console.error('Doğum günü bildirimleri iptal edilemedi:', error);
      throw error;
    }
  }

  // Tüm doğum günü bildirilerini yeniden planla
  async rescheduleAllNotifications(birthdays) {
    try {
      // Tüm mevcut bildirimleri iptal et
      await Notifications.cancelAllScheduledNotificationsAsync();
      
      // Her doğum günü için bildirimleri yeniden planla
      const results = [];
      for (const birthday of birthdays) {
        const notificationIds = await this.scheduleBirthdayNotifications(birthday);
        results.push({ birthdayId: birthday.id, notificationIds });
      }
      
      return results;
    } catch (error) {
      console.error('Tüm bildirimler yeniden planlanamadı:', error);
      throw error;
    }
  }

  // Bildirim ID'lerini kaydet
  async saveNotificationIds(birthdayId, notificationIds) {
    try {
      const key = `notifications_${birthdayId}`;
      await AsyncStorage.setItem(key, JSON.stringify(notificationIds));
    } catch (error) {
      console.error('Bildirim ID\'leri kaydedilemedi:', error);
    }
  }

  // Bildirim ID'lerini getir
  async getNotificationIds(birthdayId) {
    try {
      const key = `notifications_${birthdayId}`;
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Bildirim ID\'leri getirilemedi:', error);
      return [];
    }
  }

  // Bildirim ID'lerini temizle
  async clearNotificationIds(birthdayId) {
    try {
      const key = `notifications_${birthdayId}`;
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Bildirim ID\'leri temizlenemedi:', error);
    }
  }

  // Planlanmış bildirimleri getir (debug için)
  async getScheduledNotifications() {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Planlanmış bildirimler getirilemedi:', error);
      return [];
    }
  }

  // Bildirim izinlerini kontrol et ve iste
  async requestPermissions() {
    try {
      const settings = await Notifications.getPermissionsAsync();
      
      if (!settings.granted) {
        const newSettings = await Notifications.requestPermissionsAsync();
        return newSettings.granted;
      }
      
      return settings.granted;
    } catch (error) {
      console.error('Bildirim izinleri kontrol edilemedi:', error);
      return false;
    }
  }
}

export default new NotificationService();