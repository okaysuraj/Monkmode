import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { THEME } from '../theme';

const TABS = [
  { id: 'sanctuary', label: 'Sanctuary' },
  { id: 'focus', label: 'Focus' },
  { id: 'rituals', label: 'Rituals' },
  { id: 'journal', label: 'Journal' },
];

function TabIcon({ id, active }) {
  const color = active ? THEME.colors.boneBright : THEME.colors.muted;
  const accent = active ? THEME.colors.vermilion : THEME.colors.muted;

  if (id === 'sanctuary') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Circle cx={12} cy={13.5} r={4.2} fill={active ? accent : 'none'} stroke={accent} strokeWidth={1.6} />
        <Path d="M3.5 7.5h17M6 10.5h12M12 5v14.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      </Svg>
    );
  }

  if (id === 'focus') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Circle cx={12} cy={12} r={8.2} stroke={color} strokeWidth={1.6} />
        <Path d="M12 7.5v4.8l3.2 1.8" stroke={accent} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }

  if (id === 'rituals') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Rect x={4.5} y={4.5} width={15} height={15} rx={4} stroke={color} strokeWidth={1.6} />
        <Path d="M8.5 12.2l2.4 2.4 4.8-5.1" stroke={accent} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }

  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M5 18.5V12M10 18.5V8M15 18.5v-5M20 18.5V6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={20} cy={6} r={1.8} fill={accent} />
    </Svg>
  );
}

function TabBar({ activeTab, onChangeTab, timerRunning, pendingRituals }) {
  return (
    <View style={styles.outer} pointerEvents="box-none">
      <View style={styles.bar} accessibilityRole="tablist">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          const showDot =
            (tab.id === 'focus' && timerRunning) ||
            (tab.id === 'rituals' && pendingRituals > 0 && !active);

          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => onChangeTab(tab.id)}
              activeOpacity={0.78}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: active }}
            >
              <View style={styles.iconWrap}>
                <TabIcon id={tab.id} active={active} />
                {showDot ? (
                  <View
                    style={[
                      styles.badgeDot,
                      tab.id === 'focus' && timerRunning ? styles.badgeDotPulse : styles.badgeDotMuted,
                    ]}
                  />
                ) : null}
              </View>
              <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 8,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 16, 22, 0.94)',
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    borderRadius: THEME.radius.xl,
    paddingHorizontal: 6,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: THEME.radius.lg,
    gap: 3,
    minHeight: 50,
  },
  tabActive: {
    backgroundColor: 'rgba(226, 38, 30, 0.14)',
  },
  iconWrap: {
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.2,
    borderColor: 'rgba(10, 16, 22, 0.94)',
  },
  badgeDotPulse: {
    backgroundColor: THEME.colors.vermilion,
  },
  badgeDotMuted: {
    backgroundColor: THEME.colors.amber,
  },
  label: {
    color: THEME.colors.muted,
    fontSize: 10.5,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  labelActive: {
    color: THEME.colors.boneBright,
    fontWeight: '600',
  },
});

export default React.memo(TabBar);
