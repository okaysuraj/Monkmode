import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import ToriiLogo from './ToriiLogo';
import { THEME } from '../theme';

const NAV_ITEMS = [
  { num: '01', title: 'Sanctuary', sub: 'Thresholds, gardens & chapters', jp: '伽藍', tab: 'sanctuary' },
  { num: '02', title: 'Focus Timer', sub: 'Deep work, zazen & reading sessions', jp: '集中', tab: 'focus' },
  { num: '03', title: 'Daily Rituals', sub: 'Discipline tracking & daily check-ins', jp: '神事', tab: 'rituals' },
  { num: '04', title: 'Journal & Stats', sub: 'Session history, totals & server health', jp: '記録', tab: 'journal' },
];

function Navbar({ activeTab, onChangeTab, onNavigateSection, health }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isConnected = health?.ok === true;
  const isChecking = health?.checking === true;
  const statusLabel = isChecking ? 'Syncing' : isConnected ? 'Live' : 'Offline';

  const handleBrandPress = () => {
    setMenuOpen(false);
    if (activeTab === 'sanctuary') {
      onNavigateSection?.('hero');
    } else {
      onChangeTab?.('sanctuary');
    }
  };

  const handleSelectTab = (tab) => {
    setMenuOpen(false);
    onChangeTab?.(tab);
  };

  return (
    <>
      <View style={styles.navWrapper}>
        <View style={styles.navShell}>
          <TouchableOpacity
            style={styles.brand}
            onPress={handleBrandPress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Monkmode home"
          >
            <ToriiLogo size={26} />
            <View style={styles.brandTx}>
              <Text style={styles.brandTitle} numberOfLines={1}>
                MONKMODE
              </Text>
              <Text style={styles.brandSub} numberOfLines={1}>
                KYOTO SANCTUARY
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statusPill}
            onPress={() => onChangeTab?.('journal')}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={`Backend status: ${statusLabel}`}
          >
            <View
              style={[
                styles.statusDot,
                isChecking
                  ? styles.dotChecking
                  : isConnected
                    ? styles.dotOnline
                    : styles.dotOffline,
              ]}
            />
            <Text style={styles.statusText}>{statusLabel}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.burgerBtn}
            onPress={() => setMenuOpen(true)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
          >
            <View style={styles.burgerInner}>
              <View style={styles.burgerLineTop} />
              <View style={styles.burgerLineBottom} />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={menuOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <LinearGradient
            colors={['rgba(4,6,8,0.96)', 'rgba(8,12,16,0.98)']}
            style={StyleSheet.absoluteFill}
          />
          <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom', 'left', 'right']}>
            <View style={styles.modalHeader}>
              <View style={styles.brand}>
                <ToriiLogo size={28} />
                <View style={styles.brandTx}>
                  <Text style={styles.brandTitle} numberOfLines={1}>
                    MONKMODE
                  </Text>
                  <Text style={styles.brandSub} numberOfLines={1}>
                    HIDDEN REALMS OF KYOTO
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setMenuOpen(false)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Close navigation menu"
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.menuLinks}>
              <Text style={styles.menuEyebrow}>SANCTUARY INDEX</Text>

              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeTab === item.tab;
                return (
                  <React.Fragment key={item.tab}>
                    <TouchableOpacity
                      style={[styles.menuItem, isActive && styles.menuItemActive]}
                      onPress={() => handleSelectTab(item.tab)}
                      activeOpacity={0.75}
                      accessibilityRole="button"
                      accessibilityLabel={item.title}
                    >
                      <View style={styles.menuItemLeft}>
                        <Text style={styles.menuNum}>{item.num}</Text>
                        <Text style={[styles.menuTitle, isActive && styles.menuTitleActive]}>
                          {item.title}
                        </Text>
                        <Text style={styles.menuSub}>{item.sub}</Text>
                      </View>
                      <Text style={[styles.menuJp, isActive && styles.menuJpActive]}>{item.jp}</Text>
                    </TouchableOpacity>
                    {idx < NAV_ITEMS.length - 1 ? <View style={styles.menuDivider} /> : null}
                  </React.Fragment>
                );
              })}
            </View>

            <View style={styles.modalFoot}>
              <Text style={styles.modalFootJp}>影の道 · 静けさは一つの技である</Text>
              <Text style={styles.modalFootNote}>
                {isConnected
                  ? `Connected to backend${health?.latencyMs != null ? ` (${health.latencyMs}ms)` : ''}`
                  : 'Offline — check server status in Journal'}
              </Text>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  navWrapper: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 4,
    zIndex: 50,
  },
  navShell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(10, 16, 22, 0.8)',
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    borderRadius: THEME.radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  brandTx: {
    flex: 1,
    justifyContent: 'center',
  },
  brandTitle: {
    color: THEME.colors.boneBright,
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: 2,
  },
  brandSub: {
    color: THEME.colors.boneDim,
    fontSize: 7.5,
    fontWeight: '400',
    letterSpacing: 1.2,
    opacity: 0.8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: THEME.radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotOnline: {
    backgroundColor: '#22c55e',
  },
  dotChecking: {
    backgroundColor: THEME.colors.amber,
  },
  dotOffline: {
    backgroundColor: THEME.colors.vermilion,
  },
  statusText: {
    color: THEME.colors.boneDim,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  burgerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  burgerInner: {
    width: 16,
    height: 9,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  burgerLineTop: {
    width: 16,
    height: 1.8,
    backgroundColor: THEME.colors.bone,
    borderRadius: 1,
  },
  burgerLineBottom: {
    width: 11,
    height: 1.8,
    backgroundColor: THEME.colors.bone,
    borderRadius: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: THEME.colors.ink,
  },
  modalSafe: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.lineSoft,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIcon: {
    color: THEME.colors.bone,
    fontSize: 16,
    fontWeight: '300',
  },
  menuLinks: {
    paddingVertical: 24,
    gap: 6,
  },
  menuEyebrow: {
    color: THEME.colors.vermilion,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2.5,
    marginBottom: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: THEME.radius.md,
  },
  menuItemActive: {
    backgroundColor: 'rgba(226, 38, 30, 0.1)',
  },
  menuItemLeft: {
    flex: 1,
    gap: 2,
  },
  menuNum: {
    color: THEME.colors.vermilion,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  menuTitle: {
    color: THEME.colors.bone,
    fontSize: 23,
    fontWeight: '400',
    letterSpacing: -0.3,
  },
  menuTitleActive: {
    color: THEME.colors.boneBright,
  },
  menuSub: {
    color: THEME.colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  menuJp: {
    color: THEME.colors.boneDim,
    fontSize: 20,
    opacity: 0.45,
  },
  menuJpActive: {
    opacity: 0.85,
  },
  menuDivider: {
    height: 1,
    backgroundColor: THEME.colors.lineSoft,
  },
  modalFoot: {
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.lineSoft,
    paddingTop: 18,
    gap: 4,
  },
  modalFootJp: {
    color: THEME.colors.boneDim,
    fontSize: 13,
    letterSpacing: 1,
    opacity: 0.7,
  },
  modalFootNote: {
    color: THEME.colors.muted,
    fontSize: 11.5,
    letterSpacing: 0.4,
  },
});

export default React.memo(Navbar);
