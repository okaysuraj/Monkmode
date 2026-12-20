import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';

import { THEME } from './src/theme';
import {
  checkHealth,
  getChapters,
  getRituals,
  getSessions,
  getSessionStats,
} from './src/api/client';
import Atmosphere from './src/components/Atmosphere';
import Preloader from './src/components/Preloader';
import Navbar from './src/components/Navbar';
import TabBar from './src/components/TabBar';
import Hero from './src/components/Hero';
import ChapterGate from './src/components/ChapterGate';
import ChapterPathways from './src/components/ChapterPathways';
import ChapterLessons from './src/components/ChapterLessons';
import ChapterEternity from './src/components/ChapterEternity';
import Footer from './src/components/Footer';
import CardModal from './src/components/CardModal';
import FocusScreen from './src/screens/FocusScreen';
import RitualsScreen from './src/screens/RitualsScreen';
import JournalScreen from './src/screens/JournalScreen';

SplashScreen.preventAutoHideAsync().catch(() => {});

const PAGE_SIZE = 20;

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeTab, setActiveTab] = useState('sanctuary');
  const [selectedCard, setSelectedCard] = useState(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sanctuaryRefreshing, setSanctuaryRefreshing] = useState(false);

  // Live backend state
  const [health, setHealth] = useState({ ok: false, checking: true, latencyMs: null, error: null });
  const [chaptersState, setChaptersState] = useState({ items: [], loading: true, error: null });
  const [ritualsState, setRitualsState] = useState({ items: [], loading: true, error: null });
  const [sessionsState, setSessionsState] = useState({
    items: [],
    loading: true,
    loadingMore: false,
    hasMore: false,
    error: null,
  });
  const [stats, setStats] = useState(null);

  const scrollViewRef = useRef(null);
  const focusRef = useRef(null);
  const sectionPositions = useRef({});

  const refreshHealth = useCallback(async () => {
    setHealth((prev) => ({ ...prev, checking: true }));
    const next = await checkHealth();
    setHealth({ ...next, checking: false });
  }, []);

  const refreshChapters = useCallback(async () => {
    setChaptersState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const items = await getChapters();
      setChaptersState({ items, loading: false, error: null });
    } catch (err) {
      setChaptersState((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || 'Unable to load chapters.',
      }));
    }
  }, []);

  const refreshRituals = useCallback(async () => {
    setRitualsState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const items = await getRituals();
      setRitualsState({ items, loading: false, error: null });
    } catch (err) {
      setRitualsState((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || 'Unable to load rituals.',
      }));
    }
  }, []);

  const refreshJournal = useCallback(async () => {
    setSessionsState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [sessions, nextStats] = await Promise.all([
        getSessions(PAGE_SIZE, 0),
        getSessionStats(),
      ]);
      setSessionsState({
        items: sessions,
        loading: false,
        loadingMore: false,
        hasMore: sessions.length === PAGE_SIZE,
        error: null,
      });
      setStats(nextStats);
    } catch (err) {
      setSessionsState((prev) => ({
        ...prev,
        loading: false,
        loadingMore: false,
        error: err?.message || 'Unable to load focus journal.',
      }));
    }
  }, []);

  const loadMoreSessions = useCallback(async () => {
    if (sessionsState.loadingMore || !sessionsState.hasMore) return;
    setSessionsState((prev) => ({ ...prev, loadingMore: true }));
    try {
      const more = await getSessions(PAGE_SIZE, sessionsState.items.length);
      setSessionsState((prev) => ({
        ...prev,
        items: [...prev.items, ...more],
        loadingMore: false,
        hasMore: more.length === PAGE_SIZE,
      }));
    } catch (err) {
      setSessionsState((prev) => ({
        ...prev,
        loadingMore: false,
        error: err?.message || 'Unable to load more sessions.',
      }));
    }
  }, [sessionsState.loadingMore, sessionsState.hasMore, sessionsState.items.length]);

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshHealth(), refreshChapters(), refreshRituals(), refreshJournal()]);
  }, [refreshHealth, refreshChapters, refreshRituals, refreshJournal]);

  useEffect(() => {
    let active = true;
    SplashScreen.hideAsync().catch(() => {});

    // Initial load resolves asynchronously so no synchronous setState runs in the effect body.
    checkHealth().then((next) => {
      if (active) setHealth({ ...next, checking: false });
    });

    getChapters()
      .then((items) => {
        if (active) setChaptersState({ items, loading: false, error: null });
      })
      .catch((err) => {
        if (active) {
          setChaptersState({
            items: [],
            loading: false,
            error: err?.message || 'Unable to load chapters.',
          });
        }
      });

    getRituals()
      .then((items) => {
        if (active) setRitualsState({ items, loading: false, error: null });
      })
      .catch((err) => {
        if (active) {
          setRitualsState({
            items: [],
            loading: false,
            error: err?.message || 'Unable to load rituals.',
          });
        }
      });

    Promise.all([getSessions(PAGE_SIZE, 0), getSessionStats()])
      .then(([sessions, nextStats]) => {
        if (!active) return;
        setSessionsState({
          items: sessions,
          loading: false,
          loadingMore: false,
          hasMore: sessions.length === PAGE_SIZE,
          error: null,
        });
        setStats(nextStats);
      })
      .catch((err) => {
        if (!active) return;
        setSessionsState({
          items: [],
          loading: false,
          loadingMore: false,
          hasMore: false,
          error: err?.message || 'Unable to load focus journal.',
        });
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSanctuaryRefresh = useCallback(async () => {
    setSanctuaryRefreshing(true);
    try {
      await refreshAll();
    } finally {
      setSanctuaryRefreshing(false);
    }
  }, [refreshAll]);

  const handleRegisterLayout = useCallback((sectionId, event) => {
    sectionPositions.current[sectionId] = event.nativeEvent.layout.y;
  }, []);

  const handleNavigateSection = useCallback((sectionId) => {
    setActiveTab('sanctuary');
    if (sectionId === 'hero' || sectionId === 'top') {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    const targetY = sectionPositions.current[sectionId];
    if (targetY !== undefined) {
      scrollViewRef.current?.scrollTo({ y: Math.max(0, targetY - 12), animated: true });
    }
  }, []);

  const handleStartChapterFocus = useCallback((chapter) => {
    focusRef.current?.selectChapter(chapter);
    setActiveTab('focus');
  }, []);

  const handleSessionSaved = useCallback(async () => {
    await Promise.all([refreshJournal(), refreshHealth()]);
  }, [refreshJournal, refreshHealth]);

  const handleCloseModal = useCallback(() => {
    setSelectedCard(null);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleJournalRefresh = useCallback(async () => {
    await Promise.all([refreshHealth(), refreshJournal()]);
  }, [refreshHealth, refreshJournal]);

  const completedRituals = ritualsState.items.filter((r) => r.completed_today).length;
  const totalRituals = ritualsState.items.length;
  const totalChapterMinutes = chaptersState.items.reduce(
    (sum, c) => sum + (Number(c.duration_minutes) || 0),
    0,
  );

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <StatusBar style="light" />
        <Atmosphere />

        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
          <Navbar
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onNavigateSection={handleNavigateSection}
            health={health}
          />

          <View style={styles.body}>
            {activeTab === 'sanctuary' ? (
              <ScrollView
                ref={scrollViewRef}
                style={styles.flex}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                overScrollMode="never"
                refreshControl={
                  <RefreshControl
                    refreshing={sanctuaryRefreshing}
                    onRefresh={handleSanctuaryRefresh}
                    tintColor={THEME.colors.vermilion}
                  />
                }
              >
                <View onLayout={(e) => handleRegisterLayout('hero', e)}>
                  <Hero
                    onSelectChapter={handleNavigateSection}
                    onChangeTab={setActiveTab}
                    onOpenPreview={setSelectedCard}
                    todayMinutes={stats?.today?.today_minutes || 0}
                    completedRituals={completedRituals}
                    totalRituals={totalRituals}
                  />
                </View>
                <View onLayout={(e) => handleRegisterLayout('gate', e)}>
                  <ChapterGate
                    onCrossThreshold={handleNavigateSection}
                    chapterCount={chaptersState.items.length}
                    totalMinutes={totalChapterMinutes}
                  />
                </View>
                <View onLayout={(e) => handleRegisterLayout('pathways', e)}>
                  <ChapterPathways onSelectCard={setSelectedCard} />
                </View>
                <View onLayout={(e) => handleRegisterLayout('lessons', e)}>
                  <ChapterLessons
                    chapters={chaptersState.items}
                    loading={chaptersState.loading}
                    error={chaptersState.error}
                    onRetry={refreshChapters}
                    onStartChapterFocus={handleStartChapterFocus}
                  />
                </View>
                <View onLayout={(e) => handleRegisterLayout('eternity', e)}>
                  <ChapterEternity onBeginFocus={() => setActiveTab('focus')} />
                </View>
                <Footer onNavigate={handleNavigateSection} onChangeTab={setActiveTab} />
              </ScrollView>
            ) : null}

            {/* Keep FocusScreen mounted while active so switching tabs never drops a live timer. */}
            <View style={[styles.flex, activeTab !== 'focus' && styles.hidden]}>
              <FocusScreen
                ref={focusRef}
                chapters={chaptersState.items}
                stats={stats}
                onSessionSaved={handleSessionSaved}
                onRunningChange={setTimerRunning}
              />
            </View>

            {activeTab === 'rituals' ? (
              <RitualsScreen
                rituals={ritualsState.items}
                loading={ritualsState.loading}
                error={ritualsState.error}
                onRefresh={refreshRituals}
              />
            ) : null}

            {activeTab === 'journal' ? (
              <JournalScreen
                health={health}
                stats={stats}
                sessions={sessionsState.items}
                loading={sessionsState.loading}
                error={sessionsState.error}
                hasMore={sessionsState.hasMore}
                loadingMore={sessionsState.loadingMore}
                onRefresh={handleJournalRefresh}
                onLoadMore={loadMoreSessions}
                onStartFocus={() => setActiveTab('focus')}
              />
            ) : null}
          </View>

          <TabBar
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            timerRunning={timerRunning}
            pendingRituals={Math.max(0, totalRituals - completedRituals)}
          />
        </SafeAreaView>

        <CardModal visible={Boolean(selectedCard)} item={selectedCard} onClose={handleCloseModal} />
        {!preloaderDone ? <Preloader onComplete={handlePreloaderComplete} /> : null}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: THEME.colors.ink,
  },
  safeArea: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
  scrollContent: {
    paddingBottom: 16,
  },
});
