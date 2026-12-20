import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { THEME } from '../theme';
import { API_BASE_URL } from '../config';
import { deleteSession } from '../api/client';
import { formatMinutes, formatSessionTimestamp, getModeLabel } from '../utils/format';
import StatusBanner from '../components/StatusBanner';

function JournalScreen({
  health,
  stats,
  sessions,
  loading,
  error,
  hasMore,
  loadingMore,
  onRefresh,
  onLoadMore,
  onStartFocus,
}) {
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [banner, setBanner] = useState(null);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setBanner(null);
    try {
      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh]);

  const handleDeleteSession = useCallback(
    (session) => {
      Alert.alert(
        'Delete session',
        `Remove this ${session.duration_minutes}m ${getModeLabel(session.mode)} session from your journal?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              setDeletingId(session.id);
              setBanner(null);
              try {
                await deleteSession(session.id);
                setBanner({ tone: 'warning', message: 'Session deleted.' });
                await onRefresh?.();
              } catch (err) {
                setBanner({ tone: 'error', message: err?.message || 'Failed to delete session.' });
              } finally {
                setDeletingId(null);
              }
            },
          },
        ],
      );
    },
    [onRefresh],
  );

  const totalMinutes = Number(stats?.overall?.total_focus_minutes) || 0;
  const modes = Array.isArray(stats?.modes) ? stats.modes : [];
  const maxModeMinutes = modes.reduce((max, m) => Math.max(max, Number(m.total_minutes) || 0), 0);

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      <View style={styles.titleBlock}>
        <Text style={styles.eyebrow}>JOURNAL &amp; STATS</Text>
        <Text style={styles.heading}>Measured stillness.</Text>
      </View>

      {/* Backend Health Card */}
      <View style={styles.healthCard}>
        <View style={styles.healthTop}>
          <View style={styles.healthStatusRow}>
            <View
              style={[
                styles.healthDot,
                health?.ok ? styles.dotOk : styles.dotFail,
              ]}
            />
            <Text style={styles.healthTitle}>
              {health?.checking
                ? 'Checking server…'
                : health?.ok
                  ? 'Neon PostgreSQL Connected'
                  : 'Backend Offline'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.pingBtn}
            onPress={handleRefresh}
            activeOpacity={0.78}
            accessibilityRole="button"
            accessibilityLabel="Ping backend server"
          >
            <Text style={styles.pingBtnText}>Sync</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.healthMeta} numberOfLines={2}>
          {health?.ok
            ? `${API_BASE_URL} · ${health.latencyMs ?? '—'}ms latency`
            : `${health?.error || 'Unreachable'} · ${API_BASE_URL}`}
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

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statTile}>
          <Text style={styles.statNum}>{formatMinutes(stats?.today?.today_minutes)}</Text>
          <Text style={styles.statLabel}>Today</Text>
        </View>
        <View style={styles.statTile}>
          <Text style={styles.statNum}>{formatMinutes(totalMinutes)}</Text>
          <Text style={styles.statLabel}>Total Focus</Text>
        </View>
        <View style={styles.statTile}>
          <Text style={styles.statNum}>{stats?.overall?.total_sessions || 0}</Text>
          <Text style={styles.statLabel}>Sessions</Text>
        </View>
        <View style={styles.statTile}>
          <Text style={styles.statNum}>
            {formatMinutes(stats?.overall?.avg_duration_minutes)}
          </Text>
          <Text style={styles.statLabel}>Average</Text>
        </View>
      </View>

      {/* Mode Breakdown */}
      {modes.length > 0 ? (
        <View style={styles.modesCard}>
          <Text style={styles.sectionLabel}>FOCUS BREAKDOWN</Text>
          <View style={styles.modesList}>
            {modes.map((item) => {
              const mins = Number(item.total_minutes) || 0;
              const widthPct = maxModeMinutes > 0 ? Math.max(8, (mins / maxModeMinutes) * 100) : 0;
              return (
                <View key={item.mode} style={styles.modeRow}>
                  <View style={styles.modeMeta}>
                    <Text style={styles.modeName}>{getModeLabel(item.mode)}</Text>
                    <Text style={styles.modeVal}>
                      {formatMinutes(mins)} · {item.session_count}
                    </Text>
                  </View>
                  <View style={styles.modeTrack}>
                    <View style={[styles.modeBar, { width: `${widthPct}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={styles.historyHead}>
        <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
        <Text style={styles.historyCount}>{sessions.length} loaded</Text>
      </View>
    </View>
  );

  const renderItem = ({ item }) => {
    const deleting = deletingId === item.id;
    return (
      <View style={styles.sessionCard}>
        <View style={styles.sessionTop}>
          <View style={styles.sessionBadgeRow}>
            <View style={styles.modePill}>
              <Text style={styles.modePillText}>{getModeLabel(item.mode)}</Text>
            </View>
            <Text style={styles.sessionDuration}>{formatMinutes(item.duration_minutes)}</Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDeleteSession(item)}
            disabled={deleting}
            activeOpacity={0.75}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Delete session"
          >
            {deleting ? (
              <ActivityIndicator size="small" color={THEME.colors.ember} />
            ) : (
              <Text style={styles.deleteText}>Delete</Text>
            )}
          </TouchableOpacity>
        </View>

        {item.chapter_title ? (
          <Text style={styles.chapterTag}>
            {item.chapter_title}
            {item.chapter_japanese_title ? ` · ${item.chapter_japanese_title}` : ''}
          </Text>
        ) : null}

        {item.notes ? <Text style={styles.sessionNotes}>{item.notes}</Text> : null}

        <Text style={styles.sessionTime}>{formatSessionTimestamp(item.completed_at)}</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.emptyBox}>
          <ActivityIndicator color={THEME.colors.vermilion} size="small" />
          <Text style={styles.emptySub}>Loading sessions from backend…</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyTitle}>No focus sessions recorded</Text>
        <Text style={styles.emptySub}>
          Complete a session in the Focus tab and it will appear here immediately.
        </Text>
        <TouchableOpacity style={styles.emptyBtn} onPress={onStartFocus} activeOpacity={0.8}>
          <Text style={styles.emptyBtnText}>Open Focus Timer</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderFooter = () => {
    if (!hasMore) return <View style={styles.footerPad} />;
    return (
      <TouchableOpacity
        style={styles.loadMoreBtn}
        onPress={onLoadMore}
        disabled={loadingMore}
        activeOpacity={0.8}
      >
        {loadingMore ? (
          <ActivityIndicator size="small" color={THEME.colors.bone} />
        ) : (
          <Text style={styles.loadMoreText}>Load more sessions</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      style={styles.flex}
      contentContainerStyle={styles.content}
      data={sessions}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
      ListFooterComponent={renderFooter}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={THEME.colors.vermilion}
        />
      }
    />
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
  },
  headerBlock: {
    gap: 14,
    marginBottom: 12,
  },
  titleBlock: {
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
  healthCard: {
    backgroundColor: 'rgba(10, 16, 22, 0.78)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.lg,
    padding: 14,
    gap: 6,
  },
  healthTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  healthStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  healthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotOk: {
    backgroundColor: '#22c55e',
  },
  dotFail: {
    backgroundColor: THEME.colors.vermilion,
  },
  healthTitle: {
    color: THEME.colors.boneBright,
    fontSize: 13.5,
    fontWeight: '500',
    flexShrink: 1,
  },
  pingBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  pingBtnText: {
    color: THEME.colors.bone,
    fontSize: 11.5,
    fontWeight: '600',
  },
  healthMeta: {
    color: THEME.colors.muted,
    fontSize: 11.5,
    lineHeight: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statTile: {
    width: '48.4%',
    backgroundColor: 'rgba(10, 16, 22, 0.72)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.md,
    padding: 14,
    gap: 4,
  },
  statNum: {
    color: THEME.colors.boneBright,
    fontSize: 24,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    color: THEME.colors.muted,
    fontSize: 10.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  modesCard: {
    backgroundColor: 'rgba(10, 16, 22, 0.72)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.lg,
    padding: 15,
    gap: 12,
  },
  sectionLabel: {
    color: THEME.colors.muted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.8,
  },
  modesList: {
    gap: 10,
  },
  modeRow: {
    gap: 6,
  },
  modeMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modeName: {
    color: THEME.colors.bone,
    fontSize: 13,
    fontWeight: '500',
  },
  modeVal: {
    color: THEME.colors.boneDim,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  modeTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    overflow: 'hidden',
  },
  modeBar: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: THEME.colors.vermilion,
  },
  historyHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  historyCount: {
    color: THEME.colors.muted,
    fontSize: 11,
  },
  separator: {
    height: 10,
  },
  sessionCard: {
    backgroundColor: 'rgba(10, 16, 22, 0.72)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.md,
    padding: 14,
    gap: 6,
  },
  sessionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modePill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(226, 38, 30, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(226, 38, 30, 0.35)',
  },
  modePillText: {
    color: THEME.colors.boneBright,
    fontSize: 11,
    fontWeight: '600',
  },
  sessionDuration: {
    color: THEME.colors.boneBright,
    fontSize: 15.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  deleteText: {
    color: THEME.colors.ember,
    fontSize: 12,
    fontWeight: '500',
  },
  chapterTag: {
    color: THEME.colors.gold,
    fontSize: 12,
  },
  sessionNotes: {
    color: '#b4bfb7',
    fontSize: 13,
    lineHeight: 19,
  },
  sessionTime: {
    color: THEME.colors.muted,
    fontSize: 11,
  },
  emptyBox: {
    padding: 24,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(10, 16, 22, 0.65)',
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: THEME.colors.boneBright,
    fontSize: 15.5,
    fontWeight: '500',
  },
  emptySub: {
    color: THEME.colors.muted,
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyBtn: {
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  emptyBtnText: {
    color: THEME.colors.boneBright,
    fontSize: 12.5,
    fontWeight: '600',
  },
  loadMoreBtn: {
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    backgroundColor: 'rgba(10, 16, 22, 0.72)',
    alignItems: 'center',
  },
  loadMoreText: {
    color: THEME.colors.bone,
    fontSize: 13,
    fontWeight: '500',
  },
  footerPad: {
    height: 12,
  },
});

export default React.memo(JournalScreen);
