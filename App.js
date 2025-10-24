import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Screens
import WelcomeScreen from './src/screens/WelcomeScreen';
import HomeScreen from './src/screens/HomeScreen';
import AddBirthdayScreen from './src/screens/AddBirthdayScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';

// Bildirim ayarları
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Tab Navigator
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Ana Sayfa') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Doğum Günü Ekle') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'Bildirimler') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6C5CE7',
        tabBarInactiveTintColor: '#7F8C8D',
        tabBarStyle: {
          paddingBottom: 5,
          height: 60,
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E9ECEF',
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen 
        name="Ana Sayfa" 
        component={HomeScreen}
      />
      <Tab.Screen 
        name="Doğum Günü Ekle" 
        component={AddBirthdayScreen}
        options={{
          tabBarIcon: ({ focused, color, size }) => (
            <View style={{
              backgroundColor: focused ? '#6C5CE7' : '#F8F9FA',
              borderRadius: 25,
              width: 50,
              height: 50,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 20,
              shadowColor: focused ? '#6C5CE7' : 'transparent',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: focused ? 6 : 0,
            }}>
              <Text style={{ fontSize: 24 }}>🎂</Text>
            </View>
          ),
          tabBarLabel: 'Doğum Günü Ekle',
        }}
      />
      <Tab.Screen 
        name="Bildirimler" 
        component={NotificationsScreen}
      />
    </Tab.Navigator>
  );
};

export default function App() {
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);
  const [permissionChecked, setPermissionChecked] = useState(false);

  useEffect(() => {
    const checkFirstLaunch = async () => {
      try {
        const hasLaunchedBefore = await AsyncStorage.getItem('hasLaunchedBefore');
        if (hasLaunchedBefore === null) {
          setIsFirstLaunch(true);
        } else {
          setIsFirstLaunch(false);
        }
      } catch (error) {
        console.error('İlk açılış kontrolü hatası:', error);
        setIsFirstLaunch(false);
      }
    };

    const requestPermissions = async () => {
      try {
        const settings = await Notifications.getPermissionsAsync();
        if (!settings.granted) {
          await Notifications.requestPermissionsAsync();
        }
        setPermissionChecked(true);
      } catch (error) {
        console.error('Bildirim izni hatası:', error);
        setPermissionChecked(true);
      }
    };

    checkFirstLaunch();
    requestPermissions();
  }, []);

  const handleGetStarted = async () => {
    try {
      await AsyncStorage.setItem('hasLaunchedBefore', 'true');
      setIsFirstLaunch(false);
    } catch (error) {
      console.error('İlk açılış kaydetme hatası:', error);
      setIsFirstLaunch(false);
    }
  };

  if (isFirstLaunch === null || !permissionChecked) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: '#F8F9FA' 
      }}>
        <Text style={{ 
          fontSize: 18, 
          color: '#2C3E50',
          fontWeight: '600'
        }}>
          Yükleniyor... 🎉
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isFirstLaunch ? (
            <Stack.Screen name="Welcome">
              {(props) => <WelcomeScreen {...props} onGetStarted={handleGetStarted} />}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="Main" component={TabNavigator} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
