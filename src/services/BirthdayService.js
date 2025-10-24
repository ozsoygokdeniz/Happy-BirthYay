// Single Responsibility Principle: Bu sınıf sadece doğum günü işlemleriyle ilgilenir
import AsyncStorage from '@react-native-async-storage/async-storage';
import { differenceInDays, parseISO, format, isToday, addYears } from 'date-fns';
import { tr } from 'date-fns/locale';

class BirthdayService {
  constructor(storageKey = 'birthdays') {
    this.storageKey = storageKey;
  }

  // Tüm doğum günlerini getir
  async getAllBirthdays() {
    try {
      const data = await AsyncStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Doğum günleri getirilemedi:', error);
      return [];
    }
  }

  // Yeni doğum günü ekle
  async addBirthday(birthday) {
    try {
      const birthdays = await this.getAllBirthdays();
      const newBirthday = {
        id: Date.now().toString(),
        ...birthday,
        createdAt: new Date().toISOString()
      };
      
      const updatedBirthdays = [...birthdays, newBirthday];
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(updatedBirthdays));
      return newBirthday;
    } catch (error) {
      console.error('Doğum günü eklenemedi:', error);
      throw error;
    }
  }

  // Doğum günü güncelle
  async updateBirthday(id, updates) {
    try {
      const birthdays = await this.getAllBirthdays();
      const updatedBirthdays = birthdays.map(birthday => 
        birthday.id === id ? { ...birthday, ...updates } : birthday
      );
      
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(updatedBirthdays));
      return updatedBirthdays.find(b => b.id === id);
    } catch (error) {
      console.error('Doğum günü güncellenemedi:', error);
      throw error;
    }
  }

  // Doğum günü sil
  async deleteBirthday(id) {
    try {
      const birthdays = await this.getAllBirthdays();
      const filteredBirthdays = birthdays.filter(birthday => birthday.id !== id);
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(filteredBirthdays));
      return true;
    } catch (error) {
      console.error('Doğum günü silinemedi:', error);
      throw error;
    }
  }

  // Yaklaşan doğum günlerini getir (sıralı)
  async getUpcomingBirthdays() {
    try {
      const birthdays = await this.getAllBirthdays();
      const today = new Date();
      const currentYear = today.getFullYear();

      const upcomingBirthdays = birthdays.map(birthday => {
        const birthDate = parseISO(birthday.birthDate);
        let thisYearBirthday = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());
        
        // Eğer bu yıl geçtiyse, gelecek yıl hesapla
        if (thisYearBirthday < today) {
          thisYearBirthday = new Date(currentYear + 1, birthDate.getMonth(), birthDate.getDate());
        }

        const daysUntil = differenceInDays(thisYearBirthday, today);
        const age = currentYear - birthDate.getFullYear();
        const nextAge = thisYearBirthday.getFullYear() - birthDate.getFullYear();

        return {
          ...birthday,
          daysUntil,
          nextAge,
          isToday: isToday(thisYearBirthday)
        };
      });

      // Günlere göre sırala
      return upcomingBirthdays.sort((a, b) => a.daysUntil - b.daysUntil);
    } catch (error) {
      console.error('Yaklaşan doğum günleri getirilemedi:', error);
      return [];
    }
  }

  // Bugünkü doğum günlerini getir
  async getTodaysBirthdays() {
    try {
      const upcomingBirthdays = await this.getUpcomingBirthdays();
      return upcomingBirthdays.filter(birthday => birthday.isToday);
    } catch (error) {
      console.error('Bugünkü doğum günleri getirilemedi:', error);
      return [];
    }
  }

  // Belirli bir ay için doğum günlerini getir
  async getBirthdaysByMonth(month) {
    try {
      const birthdays = await this.getAllBirthdays();
      return birthdays.filter(birthday => {
        const birthDate = parseISO(birthday.birthDate);
        return birthDate.getMonth() === month;
      });
    } catch (error) {
      console.error('Aylık doğum günleri getirilemedi:', error);
      return [];
    }
  }
}

export default new BirthdayService();