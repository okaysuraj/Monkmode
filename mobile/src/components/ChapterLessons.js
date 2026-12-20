import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { THEME } from '../theme';
import { ASSETS } from '../assets';
import { getChapterById } from '../api/client';
import StatusBanner from './StatusBanner';

function ChapterLessons({
  chapters,
  loading,
  error,
  onRetry,
  onStartChapterFocus,
}) {
  const [activeId, setActiveId] = useState(null);
  const [detailCache, setDetailCache] = useState({});
  const [detailLoadingId, setDetailLoadingId] = useState(null);
  const [detailError, setDetailError] = useState(null);

  const selectedId = activeId || chapters?.[0]?.id || null;

  const handleSelectChapter = useCallback(
    async (chapter) => {
      setActiveId(chapter.id);
      setDetailError(null);

      if (detailCache[chapter.id]) {
        return;
      }

      setDetailLoadingId(chapter.id);
      try {
        const fresh = await getChapterById(chapter.id);
        setDetailCache((prev) => ({ ...prev, [chapter.id]: fresh }));
      } catch (err) {
        setDetailError(err?.message || 'Could not load chapter details.');
      } finally {
        setDetailLoadingId(null);
      }
    },
    [detailCache],
  );

  return (
    <View style={styles.container}>
      <View style={styles.secHead}>
        <Text style={styles.secHeadTitle}>
          <Text style={styles.secNum}>03</Text> — Sacred Craft
        </Text>
        <View style={styles.secRule} />
        <Text style={styles.secJp}>手業</Text>
      </View>

      <View style={styles.curHead}>
        <Text style={styles.displayHeading}>
          {chapters.length > 0
            ? `${chapters.length} chapters. One quiet mind.`
            : 'Guided chapters from your sanctuary.'}
        </Text>
        <Text style={styles.bodyLg}>
          Loaded directly from the Monkmode API. Select a chapter to inspect details or launch a
          timed focus session linked to it.
        </Text>
      </View>

      <View style={styles.silhouetteBar}>
        <Image
          source={ASSETS.basaltStones}
          style={styles.stonesImg}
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

      {error ? (
        <View style={styles.bannerWrap}>
          <StatusBanner
            tone="error"
            message={error}
            actionLabel="Retry"
            onAction={onRetry}
          />
        </View>
      ) : null}

      {loading && chapters.length === 0 ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={THEME.colors.vermilion} size="small" />
          <Text style={styles.loadingText}>Loading chapters from backend…</Text>
        </View>
      ) : null}

      {!loading && !error && chapters.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No chapters seeded yet</Text>
          <Text style={styles.emptySub}>
            Run npm run db:seed inside backend/ against your Neon PostgreSQL database.
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.8}>
            <Text style={styles.retryBtnText}>Refresh chapters</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.lessonsList}>
        {chapters.map((chapter) => {
          const isActive = selectedId === chapter.id;
          const detail = detailCache[chapter.id] || chapter;
          const isLoadingDetail = detailLoadingId === chapter.id;

          return (
            <TouchableOpacity
              key={chapter.id}
              style={[styles.lessonCard, isActive && styles.lessonCardActive]}
              onPress={() => handleSelectChapter(chapter)}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityState={{ expanded: isActive }}
              accessibilityLabel={`Chapter ${chapter.order_index}: ${chapter.title}`}
            >
              <View style={styles.lessonTopRow}>
                <View style={styles.numBadge}>
                  <Text style={[styles.lessonNum, isActive && styles.lessonNumActive]}>
                    {String(chapter.order_index).padStart(2, '0')}
                  </Text>
                </View>
                <View style={styles.titleWrap}>
                  <View style={styles.titleLine}>
                    <Text style={styles.lessonTitle} numberOfLines={1}>
                      {chapter.title}
                    </Text>
                    <Text style={styles.lessonJp}>{chapter.japanese_title}</Text>
                  </View>
                </View>
                <View style={styles.timeBadge}>
                  <Text style={styles.timeText}>{chapter.duration_minutes} min</Text>
                </View>
              </View>

              {chapter.subtitle ? (
                <Text style={styles.lessonDesc}>{chapter.subtitle}</Text>
              ) : null}

              {isActive ? (
                <View style={styles.activeDetailWrap}>
                  {isLoadingDetail ? (
                    <View style={styles.detailLoadingRow}>
                      <ActivityIndicator size="small" color={THEME.colors.boneDim} />
                      <Text style={styles.activeDetailText}>Refreshing from server…</Text>
                    </View>
                  ) : (
                    <>
                      {detail.description ? (
                        <Text style={styles.activeDetailText}>{detail.description}</Text>
                      ) : null}
                      {detailError && activeId === chapter.id ? (
                        <Text style={styles.detailErrorText}>{detailError}</Text>
                      ) : null}
                      <TouchableOpacity
                        style={styles.focusBtn}
                        onPress={() => onStartChapterFocus?.(detail)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={`Start ${detail.duration_minutes} minute focus session for ${detail.title}`}
                      >
                        <Text style={styles.focusBtnText}>
                          Focus for {detail.duration_minutes} min
                        </Text>
                        <Text style={styles.focusBtnArrow}>↗</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              ) : null}

              <View style={styles.barTrack}>
                <View style={[styles.barFill, isActive && styles.barFillActive]} />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 30,
  },
  secHead: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 18,
    gap: 12,
  },
  secHeadTitle: {
    color: THEME.colors.bone,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  secNum: {
    color: THEME.colors.vermilion,
    fontWeight: '700',
  },
  secRule: {
    flex: 1,
    height: 1,
    backgroundColor: THEME.colors.lineSoft,
  },
  secJp: {
    color: THEME.colors.boneDim,
    fontSize: 14,
    opacity: 0.7,
  },
  curHead: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  displayHeading: {
    color: THEME.colors.boneBright,
    fontSize: 25,
    fontWeight: '400',
    lineHeight: 33,
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  bodyLg: {
    color: '#b4bfb7',
    fontSize: 13.5,
    lineHeight: 22,
    fontWeight: '300',
  },
  silhouetteBar: {
    height: 44,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 14,
  },
  stonesImg: {
    position: 'absolute',
    left: 20,
    bottom: -10,
    width: 130,
    height: 60,
    opacity: 0.35,
  },
  grassImg: {
    position: 'absolute',
    right: 0,
    bottom: -15,
    width: 140,
    height: 60,
    opacity: 0.35,
  },
  bannerWrap: {
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  loadingBox: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(10, 16, 22, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    color: THEME.colors.boneDim,
    fontSize: 13,
  },
  emptyBox: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.line,
    backgroundColor: 'rgba(10, 16, 22, 0.6)',
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: THEME.colors.boneBright,
    fontSize: 15,
    fontWeight: '500',
  },
  emptySub: {
    color: THEME.colors.muted,
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: THEME.radius.pill,
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  retryBtnText: {
    color: THEME.colors.boneBright,
    fontSize: 12.5,
    fontWeight: '600',
  },
  lessonsList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  lessonCard: {
    backgroundColor: 'rgba(8, 12, 16, 0.68)',
    borderWidth: 1,
    borderColor: THEME.colors.line,
    borderRadius: THEME.radius.md,
    padding: 16,
    overflow: 'hidden',
  },
  lessonCardActive: {
    borderColor: 'rgba(226, 38, 30, 0.45)',
    backgroundColor: 'rgba(14, 20, 26, 0.88)',
  },
  lessonTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  numBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: THEME.colors.lineSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lessonNum: {
    color: THEME.colors.boneDim,
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  lessonNumActive: {
    color: THEME.colors.vermilion,
  },
  titleWrap: {
    flex: 1,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  lessonTitle: {
    color: THEME.colors.boneBright,
    fontSize: 15.5,
    fontWeight: '500',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  lessonJp: {
    color: THEME.colors.boneDim,
    fontSize: 13,
    opacity: 0.65,
  },
  timeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  timeText: {
    color: THEME.colors.boneDim,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  lessonDesc: {
    color: '#8e9c93',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '300',
    paddingLeft: 40,
    marginBottom: 10,
  },
  activeDetailWrap: {
    marginLeft: 40,
    paddingTop: 10,
    paddingBottom: 4,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.lineSoft,
    marginBottom: 10,
    gap: 10,
  },
  detailLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeDetailText: {
    color: '#c2ccc5',
    fontSize: 12.5,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  detailErrorText: {
    color: THEME.colors.ember,
    fontSize: 11.5,
  },
  focusBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: THEME.radius.pill,
    backgroundColor: 'rgba(226, 38, 30, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(226, 38, 30, 0.45)',
  },
  focusBtnText: {
    color: THEME.colors.boneBright,
    fontSize: 12,
    fontWeight: '600',
  },
  focusBtnArrow: {
    color: THEME.colors.vermilion,
    fontSize: 12,
    fontWeight: '700',
  },
  barTrack: {
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    width: '12%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  barFillActive: {
    width: '100%',
    backgroundColor: THEME.colors.vermilion,
  },
});

export default React.memo(ChapterLessons);
