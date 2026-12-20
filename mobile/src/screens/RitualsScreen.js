import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../theme';
import { RITUAL_CATEGORIES } from '../config';
import { createRitual, logRitual, unlogRitual, deleteRitual } from '../api/client';
import { getCategoryLabel } from '../utils/format';
import StatusBanner from '../components/StatusBanner';

function RitualsScreen({ rituals, loading, error, onRefresh }) {
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [banner, setBanner] = useState(null);

  // Create ritual modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newJp, setNewJp] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('discipline');
  const [newTarget, setNewTarget] = useState('30');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState(null);

  // Log detail modal state
  const [logTarget, setLogTarget] = useState(null);
  const [logMinutes, setLogMinutes] = useState('');
  const [logNotes, setLogNotes] = useState('');
  const [logging, setLogging] = useState(false);

  const completedCount = rituals.filter((r) => r.completed_today).length;
  const totalCount = rituals.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setBanner(null);
    try {
      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh]);

  const handleToggleRitual = useCallback(
    async (ritual) => {
      if (busyId) return;
      setBusyId(ritual.id);
      setBanner(null);

      try {
        if (ritual.completed_today) {
          await unlogRitual(ritual.id);
          setBanner({ tone: 'warning', message: `Unmarked "${ritual.title}" for today.` });
        } else {
          await logRitual(ritual.id, {
            duration_minutes: ritual.target_daily_minutes || 0,
            notes: null,
          });
          setBanner({ tone: 'success', message: `Completed "${ritual.title}" today.` });
        }
        await onRefresh?.();
      } catch (err) {
        setBanner({ tone: 'error', message: err?.message || 'Failed to update ritual.' });
      } finally {
        setBusyId(null);
      }
    },
    [busyId, onRefresh],
  );

  const openLogModal = (ritual) => {
    setLogTarget(ritual);
    setLogMinutes(String(ritual.today_minutes ?? ritual.target_daily_minutes ?? 15));
    setLogNotes(ritual.today_notes || '');
  };

  const handleSaveLog = async () => {
    if (!logTarget || logging) return;
    const mins = Number.parseInt(logMinutes, 10);
    if (!Number.isInteger(mins) || mins < 0 || mins > 1440) {
      Alert.alert('Invalid duration', 'Enter minutes between 0 and 1440.');
      return;
    }

    setLogging(true);
    try {
      await logRitual(logTarget.id, {
        duration_minutes: mins,
        notes: logNotes.trim() || null,
      });
      setLogTarget(null);
      setBanner({ tone: 'success', message: `Logged ${mins}m for "${logTarget.title}".` });
      await onRefresh?.();
    } catch (err) {
      Alert.alert('Could not save log', err?.message || 'Please try again.');
    } finally {
      setLogging(false);
    }
  };

  const handleDeleteRitual = (ritual) => {
    Alert.alert(
      'Delete ritual',
      `Remove "${ritual.title}" and all of its completion logs?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setBusyId(ritual.id);
            setBanner(null);
            try {
              await deleteRitual(ritual.id);
              setBanner({ tone: 'warning', message: `Deleted "${ritual.title}".` });
              await onRefresh?.();
            } catch (err) {
              setBanner({ tone: 'error', message: err?.message || 'Failed to delete ritual.' });
            } finally {
              setBusyId(null);
            }
          },
        },
      ],
    );
  };

  const handleCreateRitual = async () => {
    const trimmedTitle = newTitle.trim();
    const targetMins = Number.parseInt(newTarget, 10);

    if (!trimmedTitle) {
      setFormError('Title is required.');
      return;
    }
    if (!Number.isInteger(targetMins) || targetMins <= 0 || targetMins > 1440) {
      setFormError('Daily target must be between 1 and 1440 minutes.');
      return;
    }

    setCreating(true);
    setFormError(null);

    try {
      await createRitual({
        title: trimmedTitle,
        japanese_title: newJp.trim() || null,
        description: newDesc.trim() || null,
        category: newCategory,
        target_daily_minutes: targetMins,
      });
      setCreateOpen(false);
      setNewTitle('');
      setNewJp('');
      setNewDesc('');
      setNewCategory('discipline');
      setNewTarget('30');
      setBanner({ tone: 'success', message: `Added ritual "${trimmedTitle}".` });
      await onRefresh?.();
    } catch (err) {
      setFormError(err?.message || 'Failed to create ritual.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={THEME.colors.vermilion}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>DAILY RITUALS</Text>
            <Text style={styles.heading}>Keep the vow.</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setFormError(null);
              setCreateOpen(true);
            }}
            activeOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel="Add new ritual"
          >
            <Text style={styles.addBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.progressLabel}>Today&apos;s Completion</Text>
            <Text style={styles.progressCount}>
              {completedCount} / {totalCount}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={['#e2261e', '#ff6442']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${progressPct}%` }]}
            />
          </View>
          <Text style={styles.progressSub}>
            {totalCount === 0
              ? 'Add your first discipline to begin tracking.'
              : progressPct === 100
                ? 'Every ritual honored today.'
                : `${progressPct}% complete · pull down to sync`}
          </Text>
        </View>

        {error ? (
          <StatusBanner tone="error" message={error} actionLabel="Retry" onAction={handleRefresh} />
        ) : null}

        {banner ? (
          <StatusBanner
            tone={banner.tone}
            message={banner.message}
            actionLabel="Dismiss"
            onAction={() => setBanner(null)}
          />
        ) : null}

        {loading && rituals.length === 0 ? (
          <View style={styles.stateBox}>
            <ActivityIndicator color={THEME.colors.vermilion} size="small" />
            <Text style={styles.stateSub}>Loading rituals from backend…</Text>
          </View>
        ) : null}

        {!loading && !error && rituals.length === 0 ? (
          <View style={styles.stateBox}>
            <Text style={styles.stateTitle}>No rituals yet</Text>
            <Text style={styles.stateSub}>
              Create a daily discipline or seed the default Kyoto rituals on your backend.
            </Text>
            <TouchableOpacity
              style={styles.stateBtn}
              onPress={() => setCreateOpen(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.stateBtnText}>Create first ritual</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.list}>
          {rituals.map((ritual) => {
            const isBusy = busyId === ritual.id;
            const done = Boolean(ritual.completed_today);

            return (
              <View
                key={ritual.id}
                style={[styles.ritualCard, done && styles.ritualCardDone]}
              >
                <View style={styles.ritualRow}>
                  <TouchableOpacity
                    style={[styles.checkCircle, done && styles.checkCircleDone]}
                    onPress={() => handleToggleRitual(ritual)}
                    disabled={isBusy}
                    activeOpacity={0.75}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done }}
                    accessibilityLabel={`Mark ${ritual.title} as ${done ? 'incomplete' : 'complete'}`}
                  >
                    {isBusy ? (
                      <ActivityIndicator size="small" color={THEME.colors.boneBright} />
                    ) : done ? (
                      <Text style={styles.checkMark}>✓</Text>
                    ) : null}
                  </TouchableOpacity>

                  <View style={styles.ritualBody}>
                    <View style={styles.ritualTitleRow}>
                      <Text
                        style={[styles.ritualTitle, done && styles.ritualTitleDone]}
                        numberOfLines={1}
                      >
                        {ritual.title}
                      </Text>
                      {ritual.japanese_title ? (
                        <Text style={styles.ritualJp}>{ritual.japanese_title}</Text>
                      ) : null}
                    </View>

                    <View style={styles.metaRow}>
                      <View style={styles.catBadge}>
                        <Text style={styles.catText}>{getCategoryLabel(ritual.category)}</Text>
                      </View>
                      <Text style={styles.metaTarget}>
                        Target {ritual.target_daily_minutes}m
                        {done && ritual.today_minutes != null
                          ? ` · Logged ${ritual.today_minutes}m`
                          : ''}
                      </Text>
                    </View>

                    {ritual.description ? (
                      <Text style={styles.ritualDesc}>{ritual.description}</Text>
                    ) : null}

                    {done && ritual.today_notes ? (
                      <Text style={styles.todayNote}>“{ritual.today_notes}”</Text>
                    ) : null}

                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        style={styles.inlineAction}
                        onPress={() => openLogModal(ritual)}
                        activeOpacity={0.75}
                      >
                        <Text style={styles.inlineActionText}>
                          {done ? 'Edit log' : 'Log details'}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.inlineAction}
                        onPress={() => handleDeleteRitual(ritual)}
                        activeOpacity={0.75}
                      >
                        <Text style={styles.deleteText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Create Ritual Modal */}
      <Modal
        visible={createOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setCreateOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalSheetWrap}
          >
            <SafeAreaView style={styles.modalSheet} edges={['bottom']}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>New Daily Ritual</Text>
                <TouchableOpacity onPress={() => setCreateOpen(false)} style={styles.modalClose}>
                  <Text style={styles.modalCloseText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalForm}>
                {formError ? <StatusBanner tone="error" message={formError} /> : null}

                <Text style={styles.fieldLabel}>TITLE *</Text>
                <TextInput
                  style={styles.input}
                  value={newTitle}
                  onChangeText={setNewTitle}
                  placeholder="e.g. Dawn Breathwork"
                  placeholderTextColor={THEME.colors.muted}
                  maxLength={100}
                />

                <Text style={styles.fieldLabel}>JAPANESE SUBTITLE (OPTIONAL)</Text>
                <TextInput
                  style={styles.input}
                  value={newJp}
                  onChangeText={setNewJp}
                  placeholder="e.g. 呼吸"
                  placeholderTextColor={THEME.colors.muted}
                  maxLength={50}
                />

                <Text style={styles.fieldLabel}>CATEGORY</Text>
                <View style={styles.categoryRow}>
                  {RITUAL_CATEGORIES.map((cat) => {
                    const active = newCategory === cat.id;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        style={[styles.catPill, active && styles.catPillActive]}
                        onPress={() => setNewCategory(cat.id)}
                        activeOpacity={0.78}
                      >
                        <Text style={[styles.catPillText, active && styles.catPillTextActive]}>
                          {cat.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.fieldLabel}>TARGET DAILY MINUTES *</Text>
                <TextInput
                  style={styles.input}
                  value={newTarget}
                  onChangeText={(val) => setNewTarget(val.replace(/[^0-9]/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  placeholder="30"
                  placeholderTextColor={THEME.colors.muted}
                />

                <Text style={styles.fieldLabel}>DESCRIPTION (OPTIONAL)</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={newDesc}
                  onChangeText={setNewDesc}
                  placeholder="Describe the ritual intention..."
                  placeholderTextColor={THEME.colors.muted}
                  multiline
                  maxLength={500}
                  textAlignVertical="top"
                />

                <TouchableOpacity
                  style={styles.submitBtn}
                  onPress={handleCreateRitual}
                  disabled={creating}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#e2261e', '#a91811']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.submitBtnInner}
                  >
                    {creating ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text style={styles.submitBtnText}>Create Ritual</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </ScrollView>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Log Details Modal */}
      <Modal
        visible={Boolean(logTarget)}
        animationType="fade"
        transparent
        onRequestClose={() => setLogTarget(null)}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalSheetWrap}
          >
            <SafeAreaView style={styles.modalSheet} edges={['bottom']}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  Log · {logTarget?.title}
                </Text>
                <TouchableOpacity onPress={() => setLogTarget(null)} style={styles.modalClose}>
                  <Text style={styles.modalCloseText}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalForm}>
                <Text style={styles.fieldLabel}>MINUTES COMPLETED TODAY</Text>
                <TextInput
                  style={styles.input}
                  value={logMinutes}
                  onChangeText={(val) => setLogMinutes(val.replace(/[^0-9]/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  placeholder="20"
                  placeholderTextColor={THEME.colors.muted}
                />

                <Text style={styles.fieldLabel}>NOTES (OPTIONAL)</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={logNotes}
                  onChangeText={setLogNotes}
                  placeholder="Reflection on today's practice..."
                  placeholderTextColor={THEME.colors.muted}
                  multiline
                  maxLength={500}
                  textAlignVertical="top"
                />

                <TouchableOpacity
                  style={styles.submitBtn}
                  onPress={handleSaveLog}
                  disabled={logging}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#e2261e', '#a91811']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.submitBtnInner}
                  >
                    {logging ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text style={styles.submitBtnText}>Save Log</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    color: THEME.colors.vermilion,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2.2,
  },
  heading: {
    color: THEME.colors.boneBright,
    fontSize: 26,
    fontWeight: '400',
    letterSpacing: -0.5,
  },
  addBtn: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: THEME.radius.pill,
    backgroundColor: 'rgba(226, 38, 30, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(226, 38, 30, 0.5)',
  },
  addBtnText: {
    color: THEME.colors.boneBright,
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  progressCard: {
    backgroundColor: 'rgba(10, 16, 22, 0.78)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.lg,
    padding: 16,
    gap: 10,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  progressLabel: {
    color: THEME.colors.boneDim,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  progressCount: {
    color: THEME.colors.boneBright,
    fontSize: 20,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressSub: {
    color: THEME.colors.muted,
    fontSize: 12,
  },
  stateBox: {
    padding: 24,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(10, 16, 22, 0.65)',
    alignItems: 'center',
    gap: 8,
  },
  stateTitle: {
    color: THEME.colors.boneBright,
    fontSize: 15.5,
    fontWeight: '500',
  },
  stateSub: {
    color: THEME.colors.muted,
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
  stateBtn: {
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  stateBtnText: {
    color: THEME.colors.boneBright,
    fontSize: 12.5,
    fontWeight: '600',
  },
  list: {
    gap: 12,
  },
  ritualCard: {
    backgroundColor: 'rgba(10, 16, 22, 0.72)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.lg,
    padding: 15,
  },
  ritualCardDone: {
    borderColor: 'rgba(34, 197, 94, 0.36)',
    backgroundColor: 'rgba(10, 20, 16, 0.72)',
  },
  ritualRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.8,
    borderColor: THEME.colors.lineBright,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  checkCircleDone: {
    backgroundColor: '#22c55e',
    borderColor: '#22c55e',
  },
  checkMark: {
    color: '#04120a',
    fontSize: 15,
    fontWeight: '800',
  },
  ritualBody: {
    flex: 1,
    gap: 6,
  },
  ritualTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  ritualTitle: {
    color: THEME.colors.boneBright,
    fontSize: 16,
    fontWeight: '500',
    flexShrink: 1,
  },
  ritualTitleDone: {
    color: '#b6f0c9',
  },
  ritualJp: {
    color: THEME.colors.boneDim,
    fontSize: 13,
    opacity: 0.7,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  catBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  catText: {
    color: THEME.colors.boneDim,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  metaTarget: {
    color: THEME.colors.muted,
    fontSize: 11.5,
  },
  ritualDesc: {
    color: '#95a39a',
    fontSize: 13,
    lineHeight: 19,
  },
  todayNote: {
    color: '#b6f0c9',
    fontSize: 12,
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 4,
  },
  inlineAction: {
    paddingVertical: 4,
  },
  inlineActionText: {
    color: THEME.colors.boneDim,
    fontSize: 12,
    fontWeight: '500',
  },
  deleteText: {
    color: THEME.colors.ember,
    fontSize: 12,
    fontWeight: '500',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalSheetWrap: {
    maxHeight: '90%',
  },
  modalSheet: {
    backgroundColor: THEME.colors.ink2,
    borderTopLeftRadius: THEME.radius.xl,
    borderTopRightRadius: THEME.radius.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: THEME.colors.lineBright,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.lineSoft,
    gap: 12,
  },
  modalTitle: {
    color: THEME.colors.boneBright,
    fontSize: 18,
    fontWeight: '500',
    flex: 1,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  modalCloseText: {
    color: THEME.colors.bone,
    fontSize: 14,
  },
  modalForm: {
    padding: 20,
    gap: 10,
  },
  fieldLabel: {
    color: THEME.colors.muted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.6,
    marginTop: 4,
  },
  input: {
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(4, 6, 8, 0.8)',
    color: THEME.colors.boneBright,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 78,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  catPillActive: {
    borderColor: 'rgba(226, 38, 30, 0.55)',
    backgroundColor: 'rgba(226, 38, 30, 0.16)',
  },
  catPillText: {
    color: THEME.colors.boneDim,
    fontSize: 12,
  },
  catPillTextActive: {
    color: THEME.colors.boneBright,
    fontWeight: '600',
  },
  submitBtn: {
    borderRadius: THEME.radius.pill,
    overflow: 'hidden',
    marginTop: 10,
  },
  submitBtnInner: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 14.5,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});

export default React.memo(RitualsScreen);
