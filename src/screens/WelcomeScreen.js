import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Balon komponenti
const BalloonComponent = ({ animatedValue, delay, color, size, startX, startY }) => {
  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [startY, -100],
  });

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [startX, startX + (Math.random() - 0.5) * 100],
  });

  const scale = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.8, 1.2, 1],
  });

  const rotate = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '15deg'],
  });

  return (
    <Animated.View
      style={[
        styles.balloon,
        {
          backgroundColor: color,
          width: size,
          height: size,
          transform: [
            { translateX },
            { translateY },
            { scale },
            { rotate },
          ],
        },
      ]}
    />
  );
};

const WelcomeScreen = ({ onGetStarted }) => {
  const balloonAnimation = useRef(new Animated.Value(0)).current;
  const titleAnimation = useRef(new Animated.Value(0)).current;
  const buttonAnimation = useRef(new Animated.Value(0)).current;

  // Balon renkleri ve pozisyonları
  const balloons = [
    { color: '#FF6B6B', size: 60, startX: 50, startY: height * 0.8, delay: 0 },
    { color: '#4ECDC4', size: 70, startX: width - 100, startY: height * 0.85, delay: 200 },
    { color: '#45B7D1', size: 55, startX: width * 0.3, startY: height * 0.9, delay: 400 },
    { color: '#96CEB4', size: 65, startX: width * 0.7, startY: height * 0.75, delay: 600 },
    { color: '#FFEAA7', size: 50, startX: width * 0.15, startY: height * 0.7, delay: 800 },
    { color: '#DDA0DD', size: 75, startX: width * 0.85, startY: height * 0.6, delay: 1000 },
    { color: '#98D8C8', size: 45, startX: width * 0.5, startY: height * 0.95, delay: 1200 },
    { color: '#F7DC6F', size: 55, startX: width * 0.25, startY: height * 0.65, delay: 1400 },
  ];

  useEffect(() => {
    // Animasyonları sıralı olarak başlat
    const startAnimations = () => {
      // Balonlar animasyonu
      Animated.timing(balloonAnimation, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      }).start();

      // Başlık animasyonu
      setTimeout(() => {
        Animated.spring(titleAnimation, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }).start();
      }, 1000);

      // Buton animasyonu
      setTimeout(() => {
        Animated.spring(buttonAnimation, {
          toValue: 1,
          useNativeDriver: true,
          tension: 80,
          friction: 6,
        }).start();
      }, 1500);
    };

    startAnimations();
  }, []);

  const titleScale = titleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  const titleOpacity = titleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const buttonScale = buttonAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });

  const buttonOpacity = buttonAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {/* Balonlar */}
      {balloons.map((balloon, index) => (
        <BalloonComponent
          key={index}
          animatedValue={balloonAnimation}
          delay={balloon.delay}
          color={balloon.color}
          size={balloon.size}
          startX={balloon.startX}
          startY={balloon.startY}
        />
      ))}

      {/* İçerik */}
      <View style={styles.content}>
        <Animated.View
          style={[
            styles.titleContainer,
            {
              transform: [{ scale: titleScale }],
              opacity: titleOpacity,
            },
          ]}
        >
          <Text style={styles.title}>🎉</Text>
          <Text style={styles.mainTitle}>Doğum Günü</Text>
          <Text style={styles.mainTitle}>Hatırlatıcısı</Text>
          <Text style={styles.subtitle}>
            Sevdiklerinizin önemli günlerini asla kaçırmayın!
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.buttonContainer,
            {
              transform: [{ scale: buttonScale }],
              opacity: buttonOpacity,
            },
          ]}
        >
          <TouchableOpacity style={styles.getStartedButton} onPress={onGetStarted}>
            <Text style={styles.buttonText}>Haydi Başlayalım!</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  balloon: {
    position: 'absolute',
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 80,
  },
  title: {
    fontSize: 80,
    marginBottom: 20,
  },
  mainTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
    marginTop: 15,
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
  },
  getStartedButton: {
    backgroundColor: '#6C5CE7',
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 30,
    shadowColor: '#6C5CE7',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default WelcomeScreen;