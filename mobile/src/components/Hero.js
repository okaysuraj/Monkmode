import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  useAnimatedValue,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../theme';
import { ASSETS } from '../assets';

const pathways = [
  {
    num: '01',
    title: 'Thresholds',
    desc: 'Enter the sanctuary and read the mountain gate chapters.',
    target: 'gate',
  },
  {
    num: '02',
    title: 'Still Gardens',
    desc: 'Explore field notes from the quiet temple courts.',
    target: 'pathways',
  },
  {
    num: '03',
    title: 'Focus Timer',
    desc: 'Start a deep work, zazen, meditation, or reading session.',
    tab: 'focus',
  },
  {
    num: '04',
    title: 'Daily Rituals',
    desc: 'Check off and track your daily Monkmode disciplines.',
    tab: 'rituals',
  },
];

function Hero({ onSelectChapter, onChangeTab, onOpenPreview, todayMinutes, completedRituals, totalRituals }) {
  const cueAnim = useAnimatedValue(0);

  useEffect(() => {
    const cue = Animated.loop(
      Animated.sequence([
        Animated.timing(cueAnim, {
          toValue: 8,
          duration: 1600,
          useNativeDriver: true,
        }),
        Animated.timing(cueAnim, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true,
        }),
      ]),
    );
    cue.start();
    return () => cue.stop();
  }, [cueAnim]);

  return (
    <View style={styles.container}>
      <View style={styles.watermarkKanji} pointerEvents="none">
        <Text style={styles.kanjiVertical}>
          影{'\n'}の{'\n'}道
        </Text>
      </View>

      <View style={styles.heroTop}>
        <View style={styles.eyebrowBadge}>
          <View style={styles.eyebrowDot} />
          <Text style={styles.eyebrowText}>Chapter 00 — The Hidden Gate</Text>
        </View>

        <Text style={styles.displayTitle}>
          WHERE STILLNESS{'\n'}
          REVEALS THE{'\n'}
          <Text style={styles.highlightText}>UNSEEN.</Text>
        </Text>

        <Text style={styles.heroSub}>
          A sanctuary for deep focus, daily rituals, and deliberate stillness — synced live with
          your Monkmode journal.
        </Text>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.primaryCta}
            onPress={() => onChangeTab?.('focus')}
            activeOpacity={0.86}
            accessibilityRole="button"
            accessibilityLabel="Start focus session"
          >
            <LinearGradient
              colors={['#e2261e', '#a91811']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryCtaInner}
            >
              <Text style={styles.primaryCtaText}>Start focus</Text>
              <Text style={styles.primaryCtaArrow}>↗</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryCta}
            onPress={() => onChangeTab?.('rituals')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Open daily rituals"
          >
            <Text style={styles.secondaryCtaText}>
              Rituals {totalRituals > 0 ? `${completedRituals}/${totalRituals}` : ''}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.todayStrip}>
          <View style={styles.todayItem}>
            <Text style={styles.todayNum}>{todayMinutes || 0}m</Text>
            <Text style={styles.todayLabel}>Focused today</Text>
          </View>
          <View style={styles.todayDivider} />
          <View style={styles.todayItem}>
            <Text style={styles.todayNum}>
              {totalRituals > 0 ? `${completedRituals}/${totalRituals}` : '—'}
            </Text>
            <Text style={styles.todayLabel}>Rituals done</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.previewCard}
        onPress={() =>
          onOpenPreview?.({
            title: 'Sanmon — Before the Bell',
            subtitle: 'Threshold of the Mountain Temple',
            chapter: 'Chapter 00 — Preview',
            jp: '山門',
            image: ASSETS.sanmonPreview,
            description:
              'The great two-story Sanmon gate stands silent in the pre-dawn mountain air. Before the heavy bronze bell sounds the dawn hour, dew gathers on charred cedar beams and worn granite steps.',
            quote:
              'To cross a threshold is not to change places, but to change how you look at what was always there.',
          })
        }
        activeOpacity={0.88}
        accessibilityRole="button"
        accessibilityLabel="Open Sanmon preview field note"
      >
        <View style={styles.previewShell}>
          <Image
            source={ASSETS.sanmonPreview}
            style={styles.previewImage}
            resizeMode="cover"
            fadeDuration={0}
          />
          <LinearGradient
            colors={['transparent', 'rgba(4,6,8,0.4)', 'rgba(4,6,8,0.92)']}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.playBadge}>
            <View style={styles.playIconCircle}>
              <Text style={styles.playTriangle}>↗</Text>
            </View>
          </View>

          <View style={styles.previewMeta}>
            <Text style={styles.previewJp}>山門</Text>
            <Text style={styles.previewCaption}>Sanmon — before the bell</Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.chipsSection}>
        <View style={styles.chipsSectionHeader}>
          <Text style={styles.chipsSectionTitle}>EXPERIENCE PATHWAYS</Text>
          <View style={styles.chipsLine} />
        </View>

        <View style={styles.chipsGrid}>
          {pathways.map((item) => (
            <TouchableOpacity
              key={item.num}
              style={styles.chipCard}
              onPress={() => (item.tab ? onChangeTab?.(item.tab) : onSelectChapter?.(item.target))}
              activeOpacity={0.78}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}: ${item.desc}`}
            >
              <View style={styles.chipNumBox}>
                <Text style={styles.chipNum}>{item.num}</Text>
              </View>
              <View style={styles.chipContent}>
                <Text style={styles.chipTitle}>{item.title}</Text>
                <Text style={styles.chipDesc} numberOfLines={2}>
                  {item.desc}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.cueWrap}>
        <Text style={styles.cueText}>Scroll to explore</Text>
        <Animated.View style={[styles.cueLineTrack, { transform: [{ translateY: cueAnim }] }]}>
          <View style={styles.cueLineDot} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 30,
    position: 'relative',
  },
  watermarkKanji: {
    position: 'absolute',
    top: 28,
    right: 12,
    opacity: 0.04,
  },
  kanjiVertical: {
    color: THEME.colors.bone,
    fontSize: 78,
    fontWeight: '300',
    lineHeight: 88,
  },
  heroTop: {
    marginBottom: 24,
  },
  eyebrowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.colors.vermilion,
  },
  eyebrowText: {
    color: THEME.colors.boneDim,
    fontSize: 10.5,
    fontWeight: '500',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  displayTitle: {
    color: THEME.colors.boneBright,
    fontSize: 33,
    fontWeight: '400',
    letterSpacing: -0.6,
    lineHeight: 39,
    marginBottom: 14,
  },
  highlightText: {
    color: THEME.colors.bone,
    fontWeight: '700',
  },
  heroSub: {
    color: '#9aa5a0',
    fontSize: 14.5,
    lineHeight: 23,
    fontWeight: '300',
    marginBottom: 20,
  },
  quickActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  primaryCta: {
    flex: 1,
    borderRadius: THEME.radius.pill,
    overflow: 'hidden',
  },
  primaryCtaInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  primaryCtaText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  primaryCtaArrow: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryCta: {
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: THEME.radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
  },
  secondaryCtaText: {
    color: THEME.colors.bone,
    fontSize: 13.5,
    fontWeight: '500',
    letterSpacing: 0.4,
  },
  todayStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 16, 22, 0.72)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  todayItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  todayNum: {
    color: THEME.colors.boneBright,
    fontSize: 20,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  todayLabel: {
    color: THEME.colors.muted,
    fontSize: 10.5,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  todayDivider: {
    width: 1,
    height: 28,
    backgroundColor: THEME.colors.lineSoft,
  },
  previewCard: {
    marginBottom: 28,
  },
  previewShell: {
    height: 210,
    borderRadius: THEME.radius.lg,
    overflow: 'hidden',
    backgroundColor: THEME.colors.ink2,
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  playBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
  playIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(6, 10, 14, 0.74)',
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playTriangle: {
    color: THEME.colors.bone,
    fontSize: 13,
  },
  previewMeta: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  previewJp: {
    color: THEME.colors.boneBright,
    fontSize: 22,
    fontWeight: '300',
    letterSpacing: 1.5,
  },
  previewCaption: {
    color: THEME.colors.boneDim,
    fontSize: 12,
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  chipsSection: {
    marginBottom: 24,
  },
  chipsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  chipsSectionTitle: {
    color: THEME.colors.vermilion,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2.2,
  },
  chipsLine: {
    flex: 1,
    height: 1,
    backgroundColor: THEME.colors.lineSoft,
  },
  chipsGrid: {
    gap: 10,
  },
  chipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 16, 22, 0.68)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.md,
    padding: 14,
    gap: 14,
  },
  chipNumBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(226, 38, 30, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(226, 38, 30, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipNum: {
    color: THEME.colors.vermilion,
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  chipContent: {
    flex: 1,
  },
  chipTitle: {
    color: THEME.colors.boneBright,
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  chipDesc: {
    color: THEME.colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  cueWrap: {
    alignItems: 'center',
    paddingTop: 6,
    gap: 8,
  },
  cueText: {
    color: THEME.colors.boneDim,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  cueLineTrack: {
    width: 1,
    height: 22,
    backgroundColor: THEME.colors.lineSoft,
    alignItems: 'center',
  },
  cueLineDot: {
    width: 3,
    height: 7,
    borderRadius: 2,
    backgroundColor: THEME.colors.vermilion,
  },
});

export default React.memo(Hero);
