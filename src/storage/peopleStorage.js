import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const STORAGE_KEY = 'people:list:v1';

export async function getAllPeople() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function persist(list) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// Returns next birthday Date for given birthDate (month/day), in local TZ
function computeNextBirthdayDate(birthDateIso) {
  const base = new Date(birthDateIso);
  const now = new Date();
  let year = now.getFullYear();
  let next = new Date(year, base.getMonth(), base.getDate(), 9, 0, 0, 0); // 09:00 default
  if (next < now) {
    next = new Date(year + 1, base.getMonth(), base.getDate(), 9, 0, 0, 0);
  }
  return next;
}

function oneHourBefore(date) {
  return new Date(date.getTime() - 60 * 60 * 1000);
}

async function scheduleReminder(name, when) {
  const trigger = when;
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Doğum Günü Hatırlatıcısı',
        body: `${name} için doğum günü hatırlatması!`,
        sound: null,
      },
      trigger,
    });
    return id;
  } catch {
    return null;
  }
}

export async function savePerson({ name, birthDate }) {
  const list = await getAllPeople();
  const id = generateId();
  const person = { id, name, birthDate: new Date(birthDate).toISOString() };
  list.push(person);
  await persist(list);

  const next = computeNextBirthdayDate(person.birthDate);
  await scheduleReminder(person.name, oneHourBefore(next));

  return person;
}

export async function updatePerson(id, updates) {
  const list = await getAllPeople();
  const idx = list.findIndex(p => p.id === id);
  if (idx === -1) return null;
  const updated = { ...list[idx], ...updates };
  if (updates.birthDate) {
    updated.birthDate = new Date(updates.birthDate).toISOString();
  }
  list[idx] = updated;
  await persist(list);

  const next = computeNextBirthdayDate(updated.birthDate);
  await scheduleReminder(updated.name, oneHourBefore(next));

  return updated;
}


