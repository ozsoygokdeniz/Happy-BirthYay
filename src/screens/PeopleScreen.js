import { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getAllPeople, savePerson, updatePerson } from '../storage/peopleStorage';

export default function PeopleScreen() {
  const [people, setPeople] = useState([]);
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState(''); // ISO: YYYY-MM-DD
  const [showPicker, setShowPicker] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const refresh = async () => {
    const list = await getAllPeople();
    setPeople(list);
  };

  useEffect(() => {
    refresh();
  }, []);

  const onSubmit = async () => {
    if (!name || !birthDate) return;
    if (editingId) {
      await updatePerson(editingId, { name, birthDate });
    } else {
      await savePerson({ name, birthDate });
    }
    setName('');
    setBirthDate('');
    setEditingId(null);
    refresh();
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setName(p.name);
    setBirthDate(p.birthDate.slice(0, 10));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Kişi Ekle/Düzenle</Text>
      <TextInput
        style={styles.input}
        placeholder="Ad Soyad"
        value={name}
        onChangeText={setName}
      />
      <TouchableOpacity onPress={() => setShowPicker(true)} style={[styles.input, styles.dateBtn]}>
        <Text style={{ color: birthDate ? '#000' : '#888' }}>
          {birthDate ? birthDate : 'Doğum Tarihi Seç'}
        </Text>
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={birthDate ? new Date(birthDate) : new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={(event, date) => {
            if (Platform.OS !== 'ios') setShowPicker(false);
            if (date) {
              const iso = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
                .toISOString()
                .slice(0, 10);
              setBirthDate(iso);
            }
          }}
          maximumDate={new Date()}
        />
      )}
      <Button title={editingId ? 'Güncelle' : 'Ekle'} onPress={onSubmit} />

      <Text style={[styles.title, { marginTop: 24 }]}>Kayıtlı Kişiler</Text>
      <FlatList
        data={people}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => startEdit(item)} style={styles.row}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.date}>{item.birthDate.slice(0, 10)}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ddd' },
  name: { fontSize: 16 },
  date: { fontSize: 16, color: '#444' },
});


