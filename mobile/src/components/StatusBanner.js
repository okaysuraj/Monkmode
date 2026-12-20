import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { THEME } from '../theme';

/**
 * Reusable inline feedback banner for error, warning, or success messages.
 * @param {{ tone?: 'error' | 'warning' | 'success', message?: string | null, actionLabel?: string, onAction?: () => void }} props
 */
function StatusBanner({ tone = 'error', message, actionLabel, onAction }) {
  if (!message) return null;

  const isSuccess = tone === 'success';
  const isWarning = tone === 'warning';

  const containerStyle = isSuccess
    ? styles.containerSuccess
    : isWarning
      ? styles.containerWarning
      : styles.containerError;

  const dotStyle = isSuccess
    ? styles.dotSuccess
    : isWarning
      ? styles.dotWarning
      : styles.dotError;

  return (
    <View style={[styles.container, containerStyle]} accessibilityRole="alert">
      <View style={styles.left}>
        <View style={[styles.dot, dotStyle]} />
        <Text style={styles.message}>{message}</Text>
      </View>
      {actionLabel && onAction ? (
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={onAction}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  containerError: {
    backgroundColor: 'rgba(226, 38, 30, 0.12)',
    borderColor: 'rgba(226, 38, 30, 0.38)',
  },
  containerWarning: {
    backgroundColor: 'rgba(245, 158, 11, 0.11)',
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  containerSuccess: {
    backgroundColor: 'rgba(34, 197, 94, 0.11)',
    borderColor: 'rgba(34, 197, 94, 0.35)',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    flexShrink: 0,
  },
  dotError: {
    backgroundColor: THEME.colors.vermilion,
  },
  dotWarning: {
    backgroundColor: THEME.colors.amber,
  },
  dotSuccess: {
    backgroundColor: '#22c55e',
  },
  message: {
    color: THEME.colors.bone,
    fontSize: 12.5,
    lineHeight: 17,
    flex: 1,
  },
  actionBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: THEME.radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: THEME.colors.lineBright,
  },
  actionText: {
    color: THEME.colors.boneBright,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
});

export default React.memo(StatusBanner);
