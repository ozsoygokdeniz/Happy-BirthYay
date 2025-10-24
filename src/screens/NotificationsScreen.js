import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NotificationService from '../services/NotificationService';
import BirthdayService from '../services/BirthdayService';

const NotificationsScreen = () => {
  const [settings, setSettings] = useState({
    enabled: true,
    oneHourBefore: true,
    oneDayBefore: true,
    onBirthday: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [scheduledCount, setScheduledCount] = useState(0);
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  const [scheduledNotifications, setScheduledNotifications] = useState([]);

  useEffect(() => {
    loadSettings();
    loadScheduledNotificationsCount();
  }, []);

  const loadSettings = async () => {
    try {
      const currentSettings = await NotificationService.getSettings();
      setSettings(currentSettings);
    } catch (error) {
      console.error('Bildirim ayarları yüklenemedi:', error);
    }
  };

  const loadScheduledNotificationsCount = async () => {
    try {
      const scheduled = await NotificationService.getScheduledNotifications();
      setScheduledCount(scheduled.length);
      setScheduledNotifications(scheduled);
    } catch (error) {
      console.error('Planlanmış bildirimler sayılamadı:', error);
    }
  };

  const updateSetting = async (key, value) => {
    try {
      setIsLoading(true);
      
      const newSettings = {
        ...settings,
        [key]: value,
      };

      // Ayarları güncelle
      await NotificationService.updateSettings(newSettings);
      setSettings(newSettings);

      // Eğer bildirimler aktifse ve önemli bir ayar değiştirilmişse, tüm bildirimleri yeniden planla
      if (newSettings.enabled && (key === 'oneHourBefore' || key === 'oneDayBefore' || key === 'onBirthday')) {
        const birthdays = await BirthdayService.getAllBirthdays();
        await NotificationService.rescheduleAllNotifications(birthdays);
        await loadScheduledNotificationsCount();
      }

      // Eğer bildirimler kapatıldıysa, tüm bildirimleri iptal et
      if (key === 'enabled' && !value) {
        await NotificationService.rescheduleAllNotifications([]);
        await loadScheduledNotificationsCount();
      }

    } catch (error) {
      console.error('Ayar güncellenemedi:', error);
      Alert.alert('Hata', 'Ayar güncellenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const requestPermissions = async () => {
    try {
      setIsLoading(true);
      const granted = await NotificationService.requestPermissions();
      
      if (granted) {
        Alert.alert('Başarılı', 'Bildirim izni verildi.');
        await updateSetting('enabled', true);
      } else {
        Alert.alert(
          'İzin Gerekli', 
          'Bildirimler için izin vermeniz gerekiyor. Lütfen ayarlardan bildirim iznini açın.'
        );
      }
    } catch (error) {
      console.error('Bildirim izni alınamadı:', error);
      Alert.alert('Hata', 'Bildirim izni alınırken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const rescheduleAllNotifications = async () => {
    Alert.alert(
      'Bildirimleri Yenile',
      'Tüm doğum günü bildirimleri yeniden planlanacak. Devam etmek istiyor musunuz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Evet',
          onPress: async () => {
            try {
              setIsLoading(true);
              const birthdays = await BirthdayService.getAllBirthdays();
              await NotificationService.rescheduleAllNotifications(birthdays);
              await loadScheduledNotificationsCount();
              Alert.alert('Başarılı', 'Tüm bildirimler yeniden planlandı.');
            } catch (error) {
              console.error('Bildirimler yeniden planlanamadı:', error);
              Alert.alert('Hata', 'Bildirimler yeniden planlanırken bir hata oluştu.');
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const renderSettingRow = (title, description, value, onToggle, disabled = false) => (
    <View style={[styles.settingRow, disabled && styles.disabledRow]}>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, disabled && styles.disabledText]}>{title}</Text>
        <Text style={[styles.settingDescription, disabled && styles.disabledText]}>
          {description}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        disabled={disabled || isLoading}
        trackColor={{ false: '#E9ECEF', true: '#6C5CE7' }}
        thumbColor={value ? '#FFFFFF' : '#BDC3C7'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🔔 Bildirim Ayarları</Text>
          <Text style={styles.subtitle}>
            Doğum günü hatırlatmalarınızı özelleştirin
          </Text>
        </View>

        {/* Ana Bildirim Ayarı */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Genel Ayarlar</Text>
          
          {renderSettingRow(
            'Bildirimleri Etkinleştir',
            'Tüm doğum günü bildirimlerini açar/kapatır',
            settings.enabled,
            (value) => updateSetting('enabled', value)
          )}

          {!settings.enabled && (
            <TouchableOpacity style={styles.permissionButton} onPress={requestPermissions}>
              <Text style={styles.permissionButtonText}>📱 Bildirim İzni Ver</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Bildirim Türleri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bildirim Türleri</Text>
          
          {renderSettingRow(
            '1 Saat Öncesi',
            'Doğum gününden önceki gün gece 23:00\'da hatırlatma',
            settings.oneHourBefore,
            (value) => updateSetting('oneHourBefore', value),
            !settings.enabled
          )}

          {renderSettingRow(
            '1 Gün Öncesi',
            'Doğum gününden önceki gün gece 00:00\'da hatırlatma',
            settings.oneDayBefore,
            (value) => updateSetting('oneDayBefore', value),
            !settings.enabled
          )}

          {renderSettingRow(
            'Doğum Günü',
            'Doğum günü sabahı hatırlatma (sabah 09:00)',
            settings.onBirthday,
            (value) => updateSetting('onBirthday', value),
            !settings.enabled
          )}
        </View>

        {/* Bilgi ve İstatistikler */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bilgi</Text>
          
          <View style={styles.infoCard}>
            <TouchableOpacity 
              style={styles.infoRow}
              onPress={() => setShowDebugInfo(!showDebugInfo)}
            >
              <Text style={styles.infoLabel}>Planlanmış Bildirim:</Text>
              <Text style={styles.infoValue}>{scheduledCount} adet {showDebugInfo ? '▼' : '▶'}</Text>
            </TouchableOpacity>
            
            {showDebugInfo && (
              <View style={styles.debugInfo}>
                {scheduledNotifications.map((notification, index) => (
                  <View key={index} style={styles.debugItem}>
                    <Text style={styles.debugTitle}>{notification.content.title}</Text>
                    <Text style={styles.debugBody}>{notification.content.body}</Text>
                    <Text style={styles.debugTime}>
                      {notification.trigger?.date ? new Date(notification.trigger.date * 1000).toLocaleString('tr-TR') : 'Belirsiz'}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            
            <Text style={styles.infoNote}>
              Tüm bildirimlerin çalışması için telefon ayarlarından uygulama bildirimlerinin 
              açık olduğundan emin olun.
            </Text>
          </View>
        </View>

        {/* İşlemler */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>İşlemler</Text>
          
          <TouchableOpacity
            style={[styles.actionButton, isLoading && styles.disabledButton]}
            onPress={rescheduleAllNotifications}
            disabled={isLoading}
          >
            <Text style={styles.actionButtonText}>
              🔄 Bildirimleri Yenile
            </Text>
            <Text style={styles.actionButtonDescription}>
              Tüm bildirimleri yeniden planla
            </Text>
          </TouchableOpacity>
        </View>

        {/* Bildirim Örnekleri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bildirim Örnekleri</Text>
          
          <View style={styles.exampleCard}>
            <Text style={styles.exampleTitle}>🎉 Doğum Günü Yaklaşıyor!</Text>
            <Text style={styles.exampleText}>
              Ahmet yarın 25 yaşına girecek! 1 saat kaldı!
            </Text>
            <Text style={styles.exampleTime}>Önceki gün - 23:00</Text>
          </View>

          <View style={styles.exampleCard}>
            <Text style={styles.exampleTitle}>🎂 Doğum Günü Yarın!</Text>
            <Text style={styles.exampleText}>
              Ahmet yarın 25 yaşına girecek! Hazırlık yapmayı unutma!
            </Text>
            <Text style={styles.exampleTime}>Önceki gün - 00:00</Text>
          </View>

          <View style={styles.exampleCard}>
            <Text style={styles.exampleTitle}>🎉🎂 Doğum Günü Kutlu Olsun!</Text>
            <Text style={styles.exampleText}>
              Ahmet bugün 25 yaşına girdi! 🎉 Kutlu olsun!
            </Text>
            <Text style={styles.exampleTime}>Doğum günü - 09:00</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 15,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 12,
  },
  disabledRow: {
    opacity: 0.5,
  },
  settingContent: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    lineHeight: 18,
  },
  disabledText: {
    color: '#BDC3C7',
  },
  permissionButton: {
    backgroundColor: '#6C5CE7',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#6C5CE7',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#2C3E50',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#6C5CE7',
    fontWeight: '600',
  },
  infoNote: {
    fontSize: 12,
    color: '#7F8C8D',
    lineHeight: 16,
    fontStyle: 'italic',
  },
  actionButton: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  disabledButton: {
    opacity: 0.5,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  actionButtonDescription: {
    fontSize: 12,
    color: '#7F8C8D',
  },
  exampleCard: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#6C5CE7',
  },
  exampleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  exampleText: {
    fontSize: 13,
    color: '#7F8C8D',
    marginBottom: 6,
  },
  exampleTime: {
    fontSize: 11,
    color: '#6C5CE7',
    fontWeight: '500',
  },
  debugInfo: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  debugItem: {
    marginBottom: 12,
    padding: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 6,
    borderLeftWidth: 2,
    borderLeftColor: '#6C5CE7',
  },
  debugTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 2,
  },
  debugBody: {
    fontSize: 11,
    color: '#7F8C8D',
    marginBottom: 4,
  },
  debugTime: {
    fontSize: 10,
    color: '#6C5CE7',
    fontWeight: '500',
  },
});

export default NotificationsScreen;