import React, { useState, useEffect, useRef, useCallback, useImperativeHandle } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  AppState,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../theme';
import { FOCUS_PRESETS, SESSION_MODES } from '../config';
import { createSession } from '../api/client';
import { formatClock, formatMinutes } from '../utils/format';
import StatusBanner from '../components/StatusBanner';

const RING_SIZE = 228;
const STROKE_WIDTH = 7;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * @typedef {Object} FocusScreenProps
 * @property {import('../api/client').Chapter[]} chapters
 * @property {import('../api/client').SessionStats | null} stats
 * @property {() => Promise<void> | void} [onSessionSaved]
 * @property {(running: boolean) => void} [onRunningChange]
 */

/**
 * @typedef {{ selectChapter: (chapter: import('../api/client').Chapter) => void }} FocusScreenHandle
 */

const FocusScreen = React.forwardRef(
  /**
   * @param {FocusScreenProps} props
   * @param {React.ForwardedRef<FocusScreenHandle>} ref
   */
  function FocusScreen({ chapters, stats, onSessionSaved, onRunningChange }, ref) {
  const [mode, setMode] = useState('deep_work');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState(null);
  const [notes, setNotes] = useState('');

  const [isRunning, setIsRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [startedDurationSeconds, setStartedDurationSeconds] = useState(25 * 60);
  const [hasStarted, setHasStarted] = useState(false);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const endTimestampRef = useRef(null);
  const savingRef = useRef(false);

  useEffect(() => {
    onRunningChange?.(isRunning);
  }, [isRunning, onRunningChange]);

  // Expose imperative chapter selection so Sanctuary events configure the timer without effects.
  useImperativeHandle(
    ref,
    () => ({
      selectChapter(chapter) {
        if (!chapter || isRunning) return;
        const nextMinutes = Math.min(Math.max(Number(chapter.duration_minutes) || 25, 1), 1440);
        setSelectedChapterId(chapter.id);
        setDurationMinutes(nextMinutes);
        setCustomMinutes('');
        setRemainingSeconds(nextMinutes * 60);
        setStartedDurationSeconds(nextMinutes * 60);
        setHasStarted(false);
        setFeedback(null);
      },
    }),
    [isRunning],
  );

  const persistSession = useCallback(
    async (minutesToSave) => {
      if (savingRef.current) return;
      const safeMinutes = Math.min(Math.max(Math.round(minutesToSave), 1), 1440);

      savingRef.current = true;
      setSaving(true);
      setFeedback(null);

      try {
        await createSession({
          duration_minutes: safeMinutes,
          mode,
          chapter_id: selectedChapterId,
          notes: notes.trim() || null,
        });

        setNotes('');
        setHasStarted(false);
        setIsRunning(false);
        endTimestampRef.current = null;
        setRemainingSeconds(durationMinutes * 60);
        setStartedDurationSeconds(durationMinutes * 60);
        setFeedback({
          tone: 'success',
          message: `Saved ${safeMinutes}m session to your journal.`,
        });
        await onSessionSaved?.();
      } catch (err) {
        setFeedback({
          tone: 'error',
          message: err?.message || 'Failed to save focus session.',
        });
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [mode, selectedChapterId, notes, durationMinutes, onSessionSaved],
  );

  // Use wall-clock timestamps so the countdown stays accurate if the app backgrounds.
  useEffect(() => {
    if (!isRunning) return undefined;

    const syncClock = () => {
      if (!endTimestampRef.current) return;
      const leftMs = endTimestampRef.current - Date.now();
      if (leftMs <= 0) {
        endTimestampRef.current = null;
        setIsRunning(false);
        setRemainingSeconds(0);
        const completedMinutes = Math.max(1, Math.round(startedDurationSeconds / 60));
        persistSession(completedMinutes);
        return;
      }
      setRemainingSeconds(Math.ceil(leftMs / 1000));
    };

    syncClock();
    const interval = setInterval(syncClock, 250);
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') syncClock();
    });

    return () => {
      clearInterval(interval);
      appStateSub.remove();
    };
  }, [isRunning, startedDurationSeconds, persistSession]);

  const handleSelectDuration = (mins) => {
    if (isRunning) return;
    setDurationMinutes(mins);
    setCustomMinutes('');
    setRemainingSeconds(mins * 60);
    setStartedDurationSeconds(mins * 60);
    setHasStarted(false);
    setFeedback(null);
  };

  const handleCustomMinutesChange = (value) => {
    const digitsOnly = value.replace(/[^0-9]/g, '').slice(0, 4);
    setCustomMinutes(digitsOnly);
    if (isRunning) return;
    const parsed = Number.parseInt(digitsOnly, 10);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 1440) {
      setDurationMinutes(parsed);
      setRemainingSeconds(parsed * 60);
      setStartedDurationSeconds(parsed * 60);
      setHasStarted(false);
    }
  };

  const handleToggleStart = () => {
    setFeedback(null);
    if (isRunning) {
      if (endTimestampRef.current) {
        setRemainingSeconds(Math.max(1, Math.ceil((endTimestampRef.current - Date.now()) / 1000)));
      }
      endTimestampRef.current = null;
      setIsRunning(false);
      return;
    }

    const baseSeconds = remainingSeconds > 0 ? remainingSeconds : durationMinutes * 60;
    if (!hasStarted) {
      setStartedDurationSeconds(baseSeconds);
      setHasStarted(true);
    }
    endTimestampRef.current = Date.now() + baseSeconds * 1000;
    setIsRunning(true);
  };

  const handleReset = () => {
    endTimestampRef.current = null;
    setIsRunning(false);
    setHasStarted(false);
    setRemainingSeconds(durationMinutes * 60);
    setStartedDurationSeconds(durationMinutes * 60);
    setFeedback(null);
  };

  const handleLogNow = () => {
    const elapsedSeconds = startedDurationSeconds - remainingSeconds;
    const minutesToSave =
      hasStarted && elapsedSeconds >= 60 ? Math.round(elapsedSeconds / 60) : durationMinutes;
    endTimestampRef.current = null;
    setIsRunning(false);
    persistSession(minutesToSave);
  };

  const progress =
    startedDurationSeconds > 0
      ? Math.min(1, Math.max(0, 1 - remainingSeconds / startedDurationSeconds))
      : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const activeMode = SESSION_MODES.find((m) => m.id === mode);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.eyebrow}>FOCUS CHAMBER</Text>
            <Text style={styles.jp}>{activeMode?.jp || '集中'}</Text>
          </View>
          <Text style={styles.heading}>Single-pointed stillness.</Text>
          <Text style={styles.subheading}>
            Today: {formatMinutes(stats?.today?.today_minutes)} across{' '}
            {stats?.today?.today_sessions || 0} session
            {(stats?.today?.today_sessions || 0) === 1 ? '' : 's'}
          </Text>
        </View>

        {feedback ? (
          <View style={styles.bannerWrap}>
            <StatusBanner
              tone={feedback.tone}
              message={feedback.message}
              actionLabel={feedback.tone === 'success' ? 'Dismiss' : undefined}
              onAction={feedback.tone === 'success' ? () => setFeedback(null) : undefined}
            />
          </View>
        ) : null}

        <View style={styles.ringSection}>
          <View style={styles.ringWrap}>
            <Svg width={RING_SIZE} height={RING_SIZE}>
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke="rgba(223, 231, 224, 0.09)"
                strokeWidth={STROKE_WIDTH}
                fill="rgba(8, 12, 16, 0.72)"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke={isRunning ? THEME.colors.vermilion : THEME.colors.gold}
                strokeWidth={STROKE_WIDTH}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                rotation={-90}
                origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
              />
            </Svg>

            <View style={styles.ringCenter} pointerEvents="none">
              <Text style={styles.clockText}>{formatClock(remainingSeconds)}</Text>
              <Text style={styles.clockStatus}>
                {saving
                  ? 'Saving…'
                  : isRunning
                    ? activeMode?.label || 'Focusing'
                    : hasStarted
                      ? 'Paused'
                      : 'Ready'}
              </Text>
            </View>
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={[styles.secondaryBtn, (!hasStarted && !isRunning) && styles.btnDisabled]}
              onPress={handleReset}
              disabled={(!hasStarted && !isRunning) || saving}
              activeOpacity={0.78}
              accessibilityRole="button"
              accessibilityLabel="Reset timer"
            >
              <Text style={styles.secondaryBtnText}>Reset</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleToggleStart}
              disabled={saving}
              activeOpacity={0.86}
              accessibilityRole="button"
              accessibilityLabel={isRunning ? 'Pause timer' : 'Start timer'}
            >
              <LinearGradient
                colors={isRunning ? ['#2d3740', '#182028'] : ['#e2261e', '#a91811']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryBtnInner}
              >
                <Text style={styles.primaryBtnText}>
                  {isRunning ? 'Pause' : hasStarted ? 'Resume' : 'Begin'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryBtn, saving && styles.btnDisabled]}
              onPress={handleLogNow}
              disabled={saving}
              activeOpacity={0.78}
              accessibilityRole="button"
              accessibilityLabel="Save session to backend"
            >
              {saving ? (
                <ActivityIndicator size="small" color={THEME.colors.bone} />
              ) : (
                <Text style={styles.secondaryBtnText}>{hasStarted ? 'Finish' : 'Log'}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>MODE</Text>
          <View style={styles.chipWrap}>
            {SESSION_MODES.map((item) => {
              const selected = mode === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.pill, selected && styles.pillActive]}
                  onPress={() => setMode(item.id)}
                  activeOpacity={0.78}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.pillText, selected && styles.pillTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, styles.sectionSpacer]}>DURATION (MINUTES)</Text>
          <View style={styles.chipWrap}>
            {FOCUS_PRESETS.map((mins) => {
              const selected = durationMinutes === mins && !customMinutes;
              return (
                <TouchableOpacity
                  key={mins}
                  style={[styles.pill, selected && styles.pillActive, isRunning && styles.btnDisabled]}
                  onPress={() => handleSelectDuration(mins)}
                  disabled={isRunning}
                  activeOpacity={0.78}
                >
                  <Text style={[styles.pillText, selected && styles.pillTextActive]}>{mins}m</Text>
                </TouchableOpacity>
              );
            })}
            <TextInput
              style={styles.customInput}
              value={customMinutes}
              onChangeText={handleCustomMinutesChange}
              placeholder="Custom"
              placeholderTextColor={THEME.colors.muted}
              keyboardType="number-pad"
              editable={!isRunning}
              accessibilityLabel="Custom duration in minutes"
            />
          </View>

          {chapters.length > 0 ? (
            <>
              <Text style={[styles.sectionLabel, styles.sectionSpacer]}>CHAPTER (OPTIONAL)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalPills}
              >
                <TouchableOpacity
                  style={[styles.pill, selectedChapterId === null && styles.pillActive]}
                  onPress={() => setSelectedChapterId(null)}
                  activeOpacity={0.78}
                >
                  <Text
                    style={[
                      styles.pillText,
                      selectedChapterId === null && styles.pillTextActive,
                    ]}
                  >
                    None
                  </Text>
                </TouchableOpacity>
                {chapters.map((chapter) => {
                  const selected = selectedChapterId === chapter.id;
                  return (
                    <TouchableOpacity
                      key={chapter.id}
                      style={[styles.pill, selected && styles.pillActive]}
                      onPress={() => setSelectedChapterId(chapter.id)}
                      activeOpacity={0.78}
                    >
                      <Text style={[styles.pillText, selected && styles.pillTextActive]}>
                        {String(chapter.order_index).padStart(2, '0')} · {chapter.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </>
          ) : null}

          <Text style={[styles.sectionLabel, styles.sectionSpacer]}>REFLECTION NOTE (OPTIONAL)</Text>
          <TextInput
            style={styles.noteInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="What did you build, study, or observe?"
            placeholderTextColor={THEME.colors.muted}
            multiline
            maxLength={1000}
            textAlignVertical="top"
            accessibilityLabel="Session reflection note"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
});

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 16,
  },
  header: {
    gap: 4,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: THEME.colors.vermilion,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2.2,
  },
  jp: {
    color: THEME.colors.boneDim,
    fontSize: 16,
    opacity: 0.7,
  },
  heading: {
    color: THEME.colors.boneBright,
    fontSize: 26,
    fontWeight: '400',
    letterSpacing: -0.5,
  },
  subheading: {
    color: THEME.colors.boneDim,
    fontSize: 13,
    fontWeight: '300',
  },
  bannerWrap: {
    marginTop: 2,
  },
  ringSection: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 20,
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  clockText: {
    color: THEME.colors.boneBright,
    fontSize: 44,
    fontWeight: '300',
    letterSpacing: 1,
    fontVariant: ['tabular-nums'],
  },
  clockStatus: {
    color: THEME.colors.boneDim,
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  primaryBtn: {
    flex: 1.4,
    borderRadius: THEME.radius.pill,
    overflow: 'hidden',
  },
  primaryBtnInner: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    backgroundColor: 'rgba(10, 16, 22, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  secondaryBtnText: {
    color: THEME.colors.bone,
    fontSize: 13.5,
    fontWeight: '500',
  },
  btnDisabled: {
    opacity: 0.45,
  },
  card: {
    backgroundColor: 'rgba(10, 16, 22, 0.74)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.lg,
    padding: 16,
  },
  sectionLabel: {
    color: THEME.colors.muted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.8,
    marginBottom: 10,
  },
  sectionSpacer: {
    marginTop: 16,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  horizontalPills: {
    gap: 8,
    paddingRight: 8,
  },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  pillActive: {
    backgroundColor: 'rgba(226, 38, 30, 0.16)',
    borderColor: 'rgba(226, 38, 30, 0.55)',
  },
  pillText: {
    color: THEME.colors.boneDim,
    fontSize: 12.5,
    fontWeight: '500',
  },
  pillTextActive: {
    color: THEME.colors.boneBright,
  },
  customInput: {
    minWidth: 82,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    color: THEME.colors.boneBright,
    fontSize: 12.5,
    textAlign: 'center',
  },
  noteInput: {
    minHeight: 74,
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(4, 6, 8, 0.6)',
    color: THEME.colors.boneBright,
    padding: 12,
    fontSize: 13.5,
    lineHeight: 19,
  },
});

export default React.memo(FocusScreen);
