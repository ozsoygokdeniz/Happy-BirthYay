import { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { getAllPeople } from '../storage/peopleStorage';
import { format, getMonth } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function BirthdaysScreen() {
  const [people, setPeople] = useState([]);

  useEffect(() => {
    (async () => {
      const list = await getAllPeople();
      setPeople(list);
    })();
  }, []);

  const currentMonth = new Date().getMonth();
  const thisMonth = useMemo(() => {
    return people.filter(p => {
      try {
        const d = new Date(p.birthDate);
        return getMonth(d) === currentMonth;
      } catch {
        return false;
      }
    });
  }, [people, currentMonth]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bu Ay Doğum Günü Olanlar</Text>
      {thisMonth.length === 0 ? (
        <Text style={styles.empty}>Bu ay için kayıt yok.</Text>
      ) : (
        <FlatList
          data={thisMonth}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.date}>{format(new Date(item.birthDate), 'd MMMM', { locale: tr })}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  empty: { color: '#666' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ddd' },
  name: { fontSize: 16 },
  date: { fontSize: 16, color: '#444' },
});


