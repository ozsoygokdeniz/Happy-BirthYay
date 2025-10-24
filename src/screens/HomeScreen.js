import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  Dimensions,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SwipeListView } from 'react-native-swipe-list-view';
import { useFocusEffect } from '@react-navigation/native';
import BirthdayService from '../services/BirthdayService';
import NotificationService from '../services/NotificationService';
import EmojiService from '../services/EmojiService';
import { format, isToday, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { tr } from 'date-fns/locale';

const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const [birthdays, setBirthdays] = useState([]);
  const [upcomingBirthdays, setUpcomingBirthdays] = useState([]);
  const [selectedView, setSelectedView] = useState('Bugün');
  const [refreshing, setRefreshing] = useState(false);

  const viewTypes = ['Bugün', 'Hafta', 'Ay', 'Yıl'];

  const loadBirthdays = async () => {
    try {
      const allBirthdays = await BirthdayService.getAllBirthdays();
      const upcomingList = await BirthdayService.getUpcomingBirthdays();
      
      // Emojileri kontrol et ve ekle
      const birthdaysWithEmojis = allBirthdays.map(birthday => 
        EmojiService.ensureEmojiForBirthday(birthday)
      );
      
      setBirthdays(birthdaysWithEmojis);
      setUpcomingBirthdays(upcomingList);
    } catch (error) {
      console.error('Doğum günleri yüklenemedi:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadBirthdays();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBirthdays();
    setRefreshing(false);
  };

  const handleDeleteBirthday = async (birthdayId, birthdayName) => {
    Alert.alert(
      'Doğum Günü Sil',
      `${birthdayName} adlı kişinin doğum günü silinsin mi?`,
      [
        {
          text: 'İptal',
          style: 'cancel',
        },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              // Bildirimleri iptal et
              await NotificationService.cancelBirthdayNotifications(birthdayId);
              // Doğum günü sil
              await BirthdayService.deleteBirthday(birthdayId);
              // Listeyi yenile
              await loadBirthdays();
            } catch (error) {
              console.error('Doğum günü silinemedi:', error);
              Alert.alert('Hata', 'Doğum günü silinirken bir hata oluştu.');
            }
          },
        },
      ],
    );
  };

  // Seçilen görünüme göre doğum günlerini filtrele
  const getFilteredBirthdays = () => {
    const today = new Date();
    const todayMonth = today.getMonth();
    const todayDate = today.getDate();
    
    switch (selectedView) {
      case 'Bugün':
        // Bugünkü doğum günlerini bul
        return birthdays.filter(birthday => {
          const birthDate = new Date(birthday.birthDate);
          return birthDate.getMonth() === todayMonth && birthDate.getDate() === todayDate;
        }).map(birthday => {
          const birthDate = new Date(birthday.birthDate);
          const age = today.getFullYear() - birthDate.getFullYear();
          return {
            ...birthday,
            daysUntil: 0,
            nextAge: age,
            isToday: true
          };
        });
      
      case 'Hafta':
        const weekStart = startOfWeek(today, { locale: tr });
        const weekEnd = endOfWeek(today, { locale: tr });
        return birthdays.filter(birthday => {
          const birthDate = new Date(birthday.birthDate);
          const birthdayThisYear = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
          return birthdayThisYear >= weekStart && birthdayThisYear <= weekEnd;
        }).map(birthday => {
          const birthDate = new Date(birthday.birthDate);
          const birthdayThisYear = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
          const daysUntil = Math.ceil((birthdayThisYear - today) / (1000 * 60 * 60 * 24));
          const age = today.getFullYear() - birthDate.getFullYear();
          return {
            ...birthday,
            daysUntil: daysUntil < 0 ? 0 : daysUntil,
            nextAge: age,
            isToday: daysUntil === 0
          };
        }).sort((a, b) => a.daysUntil - b.daysUntil);
      
      case 'Ay':
        const monthStart = startOfMonth(today);
        const monthEnd = endOfMonth(today);
        return birthdays.filter(birthday => {
          const birthDate = new Date(birthday.birthDate);
          const birthdayThisYear = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
          return birthdayThisYear >= monthStart && birthdayThisYear <= monthEnd;
        }).map(birthday => {
          const birthDate = new Date(birthday.birthDate);
          const birthdayThisYear = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
          const daysUntil = Math.ceil((birthdayThisYear - today) / (1000 * 60 * 60 * 24));
          const age = today.getFullYear() - birthDate.getFullYear();
          return {
            ...birthday,
            daysUntil: daysUntil < 0 ? 0 : daysUntil,
            nextAge: age,
            isToday: daysUntil === 0
          };
        }).sort((a, b) => a.daysUntil - b.daysUntil);
      
      case 'Yıl':
        return upcomingBirthdays.slice(0, 20); // İlk 20 yaklaşan doğum günü
      
      default:
        return [];
    }
  };

  const renderViewButton = (viewType) => (
    <TouchableOpacity
      key={viewType}
      style={[
        styles.viewButton,
        selectedView === viewType && styles.selectedViewButton,
      ]}
      onPress={() => setSelectedView(viewType)}
    >
      <Text
        style={[
          styles.viewButtonText,
          selectedView === viewType && styles.selectedViewButtonText,
        ]}
      >
        {viewType}
      </Text>
    </TouchableOpacity>
  );

  const renderBirthdayItem = ({ item }) => {
    const daysText = item.daysUntil === 0 ? 'Bugün!' : 
                    item.daysUntil === 1 ? 'Yarın' : 
                    `${item.daysUntil} gün kaldı`;

    return (
      <View style={styles.birthdayCard}>
        <View style={styles.emojiContainer}>
          <Text style={styles.emoji}>{item.emoji}</Text>
        </View>
        
        <View style={styles.birthdayInfo}>
          <Text style={styles.birthdayName}>{item.name}</Text>
          <Text style={styles.birthdayDate}>
            {format(new Date(item.birthDate), 'd MMMM', { locale: tr })}
          </Text>
        </View>
        
        <View style={styles.birthdayMeta}>
          <Text style={[styles.daysLeft, item.daysUntil === 0 && styles.todayText]}>
            {daysText}
          </Text>
          <Text style={styles.ageText}>{item.nextAge} yaşında</Text>
        </View>
      </View>
    );
  };

  const renderHiddenItem = ({ item }) => (
    <View style={styles.hiddenItemContainer}>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteBirthday(item.id, item.name)}
      >
        <Text style={styles.deleteButtonText}>Sil</Text>
      </TouchableOpacity>
    </View>
  );

  const filteredBirthdays = getFilteredBirthdays();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Merhaba, Hoşgeldiniz! 👋</Text>
        <Text style={styles.subGreeting}>
          Bugün {format(new Date(), 'd MMMM yyyy, EEEE', { locale: tr })}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Takvim Görünüm Butonları */}
        <View style={styles.viewContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.viewButtonsContainer}
          >
            {viewTypes.map(renderViewButton)}
          </ScrollView>
        </View>

        {/* Doğum Günleri Listesi */}
        <View style={styles.birthdaySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {selectedView === 'Bugün' && 'Bugün'}
              {selectedView === 'Hafta' && 'Bu Hafta'}
              {selectedView === 'Ay' && 'Bu Ay'}
              {selectedView === 'Yıl' && 'Yaklaşan'}
            </Text>
            <Text style={styles.sectionCount}>
              {filteredBirthdays.length} doğum günü
            </Text>
          </View>

          {filteredBirthdays.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>🎈</Text>
              <Text style={styles.emptyText}>
                {selectedView === 'Bugün' && 'Bugün doğum günü yok'}
                {selectedView === 'Hafta' && 'Bu hafta doğum günü yok'}
                {selectedView === 'Ay' && 'Bu ay doğum günü yok'}
                {selectedView === 'Yıl' && 'Henüz doğum günü eklenmemiş'}
              </Text>
              <Text style={styles.emptySubtext}>
                Doğum günü eklemek için alt menüdeki pasta ikonuna dokunun
              </Text>
            </View>
          ) : (
            <SwipeListView
              data={filteredBirthdays.map(item => ({ key: item.id, ...item }))}
              renderItem={renderBirthdayItem}
              renderHiddenItem={renderHiddenItem}
              rightOpenValue={-85}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
              style={styles.birthdayList}
            />
          )}
        </View>

        {/* Yaklaşan Doğum Günleri (sadece diğer görünümlerde gösterme) */}
        {selectedView !== 'Yıl' && upcomingBirthdays.length > 0 && (
          <View style={styles.upcomingSection}>
            <Text style={styles.sectionTitle}>Yaklaşan Doğum Günleri</Text>
            <SwipeListView
              data={upcomingBirthdays.slice(0, 5).map(item => ({ key: item.id + '_upcoming', ...item }))}
              renderItem={renderBirthdayItem}
              renderHiddenItem={renderHiddenItem}
              rightOpenValue={-85}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
            />
          </View>
        )}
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
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 5,
  },
  subGreeting: {
    fontSize: 18,
    color: '#7F8C8D',
  },
  viewContainer: {
    paddingVertical: 20,
  },
  viewButtonsContainer: {
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 25,
    backgroundColor: '#F8F9FA',
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    minWidth: 80,
    alignItems: 'center',
  },
  selectedViewButton: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
  },
  viewButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#495057',
  },
  selectedViewButtonText: {
    color: '#FFFFFF',
  },
  birthdaySection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2C3E50',
  },
  sectionCount: {
    fontSize: 16,
    color: '#7F8C8D',
  },
  birthdayList: {
    flex: 1,
  },
  birthdayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  emojiContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  emoji: {
    fontSize: 32,
  },
  birthdayInfo: {
    flex: 1,
  },
  birthdayName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 6,
  },
  birthdayDate: {
    fontSize: 16,
    color: '#7F8C8D',
  },
  birthdayMeta: {
    alignItems: 'flex-end',
  },
  daysLeft: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6C5CE7',
    marginBottom: 4,
  },
  todayText: {
    color: '#E74C3C',
  },
  ageText: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  upcomingSection: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  hiddenItemContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    marginBottom: 12,
    borderRadius: 16,
  },
  deleteButton: {
    width: 85,
    height: '100%',
    backgroundColor: '#E74C3C',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HomeScreen;