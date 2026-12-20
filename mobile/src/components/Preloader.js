import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  useAnimatedValue,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ToriiLogo from './ToriiLogo';
import { THEME } from '../theme';

// Brief branded entrance fade that reveals the interactive app quickly on cold launch.
function Preloader({ onComplete }) {
  const { width } = useWindowDimensions();
  const fadeAnim = useAnimatedValue(1);
  const scaleAnim = useAnimatedValue(0.92);

  useEffect(() => {
    const enter = Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: true,
    });
    const hold = Animated.delay(220);
    const exit = Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 380,
      useNativeDriver: true,
    });

    const sequence = Animated.sequence([Animated.parallel([enter, hold]), exit]);
    sequence.start(({ finished }) => {
      if (finished) onComplete?.();
    });

    return () => sequence.stop();
  }, [fadeAnim, scaleAnim, onComplete]);

  const haloSize = width * 0.85;

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]} pointerEvents="none">
      <LinearGradient colors={['#040608', '#080c10', '#040608']} style={StyleSheet.absoluteFill} />
      <View
        style={[
          styles.haloGlow,
          { width: haloSize, height: haloSize, borderRadius: haloSize / 2 },
        ]}
      />
      <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoWrap}>
          <ToriiLogo size={48} />
        </View>
        <Text style={styles.brand}>MONKMODE</Text>
        <Text style={styles.kanji}>影の道</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: THEME.colors.ink,
  },
  haloGlow: {
    position: 'absolute',
    backgroundColor: 'rgba(226, 38, 30, 0.08)',
  },
  content: {
    alignItems: 'center',
  },
  logoWrap: {
    marginBottom: 16,
    padding: 14,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: THEME.colors.lineSoft,
  },
  brand: {
    color: THEME.colors.boneBright,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 4,
    marginBottom: 6,
  },
  kanji: {
    color: THEME.colors.boneDim,
    fontSize: 18,
    fontWeight: '300',
    letterSpacing: 5,
    opacity: 0.85,
  },
});

export default React.memo(Preloader);
