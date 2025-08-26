import React, { useEffect } from 'react';
import { StyleSheet, View, Animated, Easing, Text, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);
  const pulseAnim = new Animated.Value(1);
  const textAnim = new Animated.Value(0);
  const circleAnim = new Animated.Value(0);

  useEffect(() => {
    // Animação de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.elastic(1),
        useNativeDriver: true,
      }),
      Animated.timing(textAnim, {
        toValue: 1,
        duration: 1500,
        delay: 500,
        useNativeDriver: true,
      }),
      Animated.timing(circleAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ]).start();

    // Animação de pulso contínua
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    const timer = setTimeout(() => {
      navigation.replace('ImageStudio');
    }, 4500);

    return () => clearTimeout(timer);
  }, [navigation, fadeAnim, scaleAnim, pulseAnim, textAnim, circleAnim]);

  const circleScale = circleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });

  const circleOpacity = circleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.5, 0.3]
  });

  return (
    <LinearGradient
      colors={['#4A00E0', '#8E2DE2', '#000000']}
      style={styles.gradient}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 0.8 }}
    >
      <View style={styles.container}>
        <Animated.View style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}>
          <Animated.View
            style={[
              styles.logo,
              { transform: [{ scale: pulseAnim }] }
            ]}
          >
            <Text style={styles.logoText}>AI</Text>
            <Text style={styles.logoSubText}>Studio</Text>
          </Animated.View>
        </Animated.View>
        
        <Animated.Text style={[
          styles.welcomeText,
          {
            opacity: textAnim,
            transform: [{
              translateY: textAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0]
              })
            }]
          }
        ]}>
          Transforme suas fotos com IA
        </Animated.Text>
        
        <View style={styles.circlesContainer}>
          <Animated.View style={[
            styles.circle, 
            styles.circleLarge,
            {
              opacity: circleOpacity,
              transform: [{ scale: circleScale }]
            }
          ]} />
          <Animated.View style={[
            styles.circle, 
            styles.circleMedium,
            {
              opacity: circleOpacity,
              transform: [{ scale: circleScale }]
            }
          ]} />
          <Animated.View style={[
            styles.circle, 
            styles.circleSmall,
            {
              opacity: circleOpacity,
              transform: [{ scale: circleScale }]
            }
          ]} />
        </View>
        
        <View style={styles.loadingBar}>
          <Animated.View 
            style={[
              styles.progress, 
              { 
                width: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%']
                }) 
              }
            ]} 
          />
        </View>

        <Animated.Text style={[
          styles.footerText,
          {
            opacity: textAnim
          }
        ]}>
          Carregando recursos...
        </Animated.Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    padding: 20,
  },
  logoContainer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  logo: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  logoText: {
    color: 'white',
    fontSize: 42,
    fontWeight: 'bold',
  },
  logoSubText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '300',
    marginTop: -5,
  },
  welcomeText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '400',
    marginBottom: 60,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  circlesContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: -1,
  },
  circle: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 500,
  },
  circleLarge: {
    width: width * 1.5,
    height: width * 1.5,
  },
  circleMedium: {
    width: width * 1.2,
    height: width * 1.2,
  },
  circleSmall: {
    width: width * 0.8,
    height: width * 0.8,
  },
  loadingBar: {
    width: '70%',
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 20,
  },
  progress: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 3,
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontWeight: '300',
  },
});