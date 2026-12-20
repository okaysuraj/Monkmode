import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import ToriiLogo from './ToriiLogo';
import { THEME } from '../theme';
import { ASSETS } from '../assets';

const SECTION_LINKS = [
  { title: 'The Sanmon', target: 'gate' },
  { title: 'Still Gardens', target: 'pathways' },
  { title: 'Sacred Craft', target: 'lessons' },
  { title: 'Afterlight', target: 'eternity' },
];

const APP_LINKS = [
  { title: 'Focus Timer', tab: 'focus' },
  { title: 'Daily Rituals', tab: 'rituals' },
  { title: 'Journal & Stats', tab: 'journal' },
];

function Footer({ onNavigate, onChangeTab }) {
  return (
    <View style={styles.container}>
      <View style={styles.foliageStrip}>
        <Image
          source={ASSETS.gardenBush}
          style={styles.bushImg}
          resizeMode="contain"
          fadeDuration={0}
        />
        <Image
          source={ASSETS.tallGrass}
          style={styles.grassImg}
          resizeMode="cover"
          fadeDuration={0}
        />
      </View>

      <View style={styles.mainContent}>
        <View style={styles.brandRow}>
          <ToriiLogo size={34} />
          <Text style={styles.missionText}>
            Monkmode combines quiet Kyoto sanctuary storytelling with a live focus timer, daily
            rituals tracker, and Neon PostgreSQL-backed journal.
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.linksGrid}>
          <View style={styles.linkCol}>
            <Text style={styles.colTitle}>Sanctuary</Text>
            {SECTION_LINKS.map((ch) => (
              <TouchableOpacity
                key={ch.title}
                onPress={() => onNavigate?.(ch.target)}
                activeOpacity={0.7}
                style={styles.linkItem}
                accessibilityRole="button"
                accessibilityLabel={`Scroll to ${ch.title}`}
              >
                <Text style={styles.linkText}>{ch.title}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.linkCol}>
            <Text style={styles.colTitle}>Practice</Text>
            {APP_LINKS.map((item) => (
              <TouchableOpacity
                key={item.tab}
                onPress={() => onChangeTab?.(item.tab)}
                activeOpacity={0.7}
                style={styles.linkItem}
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.title}`}
              >
                <Text style={styles.linkText}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.colophon}>
          <Text style={styles.copy}>© 2026 Monkmode — Kage no Michi</Text>
          <Text style={styles.philosophyJp}>静けさは一つの技である</Text>
          <Text style={styles.techTag}>React Native · Expo 58 · Neon PostgreSQL</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#030507',
    borderTopWidth: 1,
    borderTopColor: THEME.colors.lineSoft,
    paddingBottom: 24,
  },
  foliageStrip: {
    height: 40,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  bushImg: {
    position: 'absolute',
    left: 10,
    bottom: -15,
    width: 130,
    height: 60,
    opacity: 0.35,
  },
  grassImg: {
    position: 'absolute',
    right: 0,
    bottom: -12,
    width: 140,
    height: 50,
    opacity: 0.35,
  },
  mainContent: {
    paddingHorizontal: 22,
    paddingTop: 14,
  },
  brandRow: {
    gap: 14,
    marginBottom: 16,
  },
  missionText: {
    color: '#8e9c93',
    fontSize: 13,
    lineHeight: 21,
    fontWeight: '300',
  },
  divider: {
    height: 1,
    backgroundColor: THEME.colors.lineSoft,
    marginVertical: 16,
  },
  linksGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  linkCol: {
    flex: 1,
    gap: 8,
  },
  colTitle: {
    color: THEME.colors.bone,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  linkItem: {
    paddingVertical: 3,
  },
  linkText: {
    color: '#a2aea6',
    fontSize: 13,
    fontWeight: '300',
  },
  colophon: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
  },
  copy: {
    color: THEME.colors.muted,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  philosophyJp: {
    color: THEME.colors.boneDim,
    fontSize: 13,
    letterSpacing: 1.8,
    opacity: 0.65,
  },
  techTag: {
    color: THEME.colors.muted,
    fontSize: 10,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
});

export default React.memo(Footer);
