import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import BirthdayService from '../services/BirthdayService';
import EmojiService from '../services/EmojiService';
import NotificationService from '../services/NotificationService';

const AddBirthdayScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedEmoji, setSelectedEmoji] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Rastgele emoji önerileri
  const [emojiSuggestions, setEmojiSuggestions] = useState(() => 
    EmojiService.getRandomEmojis(16)
  );

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setBirthDate(selectedDate);
      // İsim girilmişse otomatik emoji öner
      if (name.trim()) {
        setSelectedEmoji(EmojiService.suggestEmojiForName(name));
      }
    }
  };

  const handleNameChange = (text) => {
    setName(text);
    // İsim değiştiğinde yeni emoji öner
    if (text.trim() && !selectedEmoji) {
      setSelectedEmoji(EmojiService.suggestEmojiForName(text));
    }
  };

  const refreshEmojiSuggestions = () => {
    // Yeni emoji önerileri getir
    const newSuggestions = EmojiService.getRandomEmojis(16);
    setEmojiSuggestions(newSuggestions);
  };

  const handleSaveBirthday = async () => {
    if (!name.trim()) {
      Alert.alert('Hata', 'Lütfen bir isim girin.');
      return;
    }

    if (birthDate > new Date()) {
      Alert.alert('Hata', 'Doğum tarihi bugünden sonra olamaz.');
      return;
    }

    setIsLoading(true);

    try {
      const birthdayData = {
        name: name.trim(),
        birthDate: birthDate.toISOString(),
        emoji: selectedEmoji || EmojiService.suggestEmojiForName(name),
      };

      // Doğum gününü kaydet
      const savedBirthday = await BirthdayService.addBirthday(birthdayData);

      // Bildirimleri planla
      try {
        await NotificationService.scheduleBirthdayNotifications(savedBirthday);
      } catch (notificationError) {
        console.warn('Bildirimler planlanamadı:', notificationError);
        // Bildirim hatası doğum günü eklemeyi engellemez
      }

      Alert.alert(
        'Başarılı! 🎉',
        `${name} için doğum günü başarıyla eklendi.`,
        [
          {
            text: 'Tamam',
            onPress: () => {
              setName('');
              setBirthDate(new Date());
              setSelectedEmoji('');
              navigation.goBack();
            },
          },
        ]
      );
    } catch (error) {
      console.error('Doğum günü eklenemedi:', error);
      Alert.alert('Hata', 'Doğum günü eklenirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🎂 Doğum Günü Ekle</Text>
          <Text style={styles.subtitle}>
            Sevdiklerinizin doğum günlerini kaydedin ve asla kaçırmayın!
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* İsim */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>İsim *</Text>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={handleNameChange}
              placeholder="Örn: Ahmet Yılmaz"
              placeholderTextColor="#95A5A6"
              maxLength={50}
            />
          </View>

          {/* Doğum Tarihi */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Doğum Tarihi *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateButtonText}>
                {format(birthDate, 'd MMMM yyyy', { locale: tr })}
              </Text>
              <Text style={styles.dateIcon}>📅</Text>
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={birthDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )}

          {/* Emoji Seçimi */}
          <View style={styles.inputContainer}>
            <View style={styles.emojiHeader}>
              <Text style={styles.label}>Profil Emojisi</Text>
              <TouchableOpacity
                style={styles.refreshButton}
                onPress={refreshEmojiSuggestions}
              >
                <Text style={styles.refreshButtonText}>🔄 Yenile</Text>
              </TouchableOpacity>
            </View>
            
            {/* Seçilen Emoji */}
            {selectedEmoji && (
              <View style={styles.selectedEmojiContainer}>
                <Text style={styles.selectedEmojiLabel}>Seçilen:</Text>
                <Text style={styles.selectedEmoji}>{selectedEmoji}</Text>
              </View>
            )}

            {/* Emoji Önerileri */}
            <View style={styles.emojiGrid}>
              {emojiSuggestions.map((emoji, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.emojiButton,
                    selectedEmoji === emoji && styles.selectedEmojiButton,
                  ]}
                  onPress={() => setSelectedEmoji(emoji)}
                >
                  <Text style={styles.emojiText}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.emojiNote}>
              Emoji seçmezseniz otomatik olarak bir emoji atanacaktır.
            </Text>
          </View>
        </View>

        {/* Kaydet Butonu */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.saveButton,
              (isLoading || !name.trim()) && styles.disabledButton,
            ]}
            onPress={handleSaveBirthday}
            disabled={isLoading || !name.trim()}
          >
            <Text style={styles.saveButtonText}>
              {isLoading ? 'Kaydediliyor...' : 'Kaydet'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>İptal</Text>
          </TouchableOpacity>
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
  scrollView: {
    flex: 1,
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
    lineHeight: 22,
  },
  form: {
    paddingHorizontal: 20,
  },
  inputContainer: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#2C3E50',
    backgroundColor: '#F8F9FA',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F8F9FA',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#2C3E50',
  },
  dateIcon: {
    fontSize: 20,
  },
  emojiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#6C5CE7',
    borderRadius: 16,
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedEmojiContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#6C5CE7',
  },
  selectedEmojiLabel: {
    fontSize: 14,
    color: '#6C5CE7',
    marginRight: 10,
  },
  selectedEmoji: {
    fontSize: 24,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emojiButton: {
    width: '11.5%',
    aspectRatio: 1,
    borderRadius: 25,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  selectedEmojiButton: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
  },
  emojiText: {
    fontSize: 20,
  },
  emojiNote: {
    fontSize: 12,
    color: '#95A5A6',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  saveButton: {
    backgroundColor: '#6C5CE7',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#6C5CE7',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  disabledButton: {
    backgroundColor: '#BDC3C7',
    shadowOpacity: 0,
    elevation: 0,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  cancelButton: {
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  cancelButtonText: {
    color: '#7F8C8D',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default AddBirthdayScreen;