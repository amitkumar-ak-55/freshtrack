import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../contexts/TranslationContext';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';

interface SyncStatusProps {
  pendingCount: number;
  onSyncPress?: () => void;
  isOnline: boolean;
  lastSyncTime?: number | null;
}

export const SyncStatus: React.FC<SyncStatusProps> = ({
  pendingCount,
  onSyncPress,
  isOnline,
  lastSyncTime,
}) => {
  const { t } = useTranslation();

  const getStatusInfo = () => {
    if (!isOnline) {
      return {
        icon: 'cloud-offline-outline' as const,
        text: 'Offline',
        color: COLORS.warning,
        backgroundColor: `${COLORS.warning}20`,
      };
    }

    if (pendingCount > 0) {
      return {
        icon: 'cloud-upload-outline' as const,
        text: `${pendingCount} ${t.pending}`,
        color: COLORS.warning,
        backgroundColor: `${COLORS.warning}20`,
      };
    }

    return {
      icon: 'cloud-done-outline' as const,
      text: 'Synced',
      color: COLORS.success,
      backgroundColor: `${COLORS.success}20`,
    };
  };

  const formatLastSync = () => {
    if (!lastSyncTime) return '';
    
    const now = Date.now();
    const diff = now - lastSyncTime;
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const statusInfo = getStatusInfo();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: statusInfo.backgroundColor }
      ]}
      onPress={onSyncPress}
      disabled={!onSyncPress || !isOnline}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <Ionicons
          name={statusInfo.icon}
          size={20}
          color={statusInfo.color}
          style={styles.icon}
        />
        <View style={styles.textContainer}>
          <Text style={[styles.statusText, { color: statusInfo.color }]}>
            {statusInfo.text}
          </Text>
          {lastSyncTime && (
            <Text style={styles.lastSyncText}>
              {formatLastSync()}
            </Text>
          )}
        </View>
        {pendingCount > 0 && isOnline && (
          <Ionicons
            name="refresh-outline"
            size={16}
            color={statusInfo.color}
            style={styles.refreshIcon}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.medium,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: SPACING.sm,
  },
  textContainer: {
    flex: 1,
  },
  statusText: {
    fontSize: TYPOGRAPHY.sizes.small,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  lastSyncText: {
    fontSize: TYPOGRAPHY.sizes.small - 2,
    color: COLORS.textLight,
    marginTop: 2,
  },
  refreshIcon: {
    marginLeft: SPACING.sm,
  },
});