import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    Image,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { IconButton } from '../components/IconButton';
import { useTranslation } from '../contexts/TranslationContext';
import { StorageService } from '../services/storage';
import { SyncService } from '../services/sync';
import { LocalCrate } from '../types';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';

interface HistoryScreenProps {
  navigation: any;
}

interface CrateItemProps {
  crate: LocalCrate;
  onPress: () => void;
  onRetry: () => void;
}

const CrateItem: React.FC<CrateItemProps> = ({ crate, onPress, onRetry }) => {
  const { t } = useTranslation();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getSyncStatusInfo = () => {
    switch (crate.sync_status) {
      case 'synced':
        return {
          icon: 'cloud-done-outline' as const,
          text: 'Synced',
          color: COLORS.success,
          backgroundColor: `${COLORS.success}20`,
        };
      case 'syncing':
        return {
          icon: 'cloud-upload-outline' as const,
          text: 'Syncing...',
          color: COLORS.warning,
          backgroundColor: `${COLORS.warning}20`,
        };
      case 'failed':
        return {
          icon: 'cloud-offline-outline' as const,
          text: 'Failed',
          color: COLORS.error,
          backgroundColor: `${COLORS.error}20`,
        };
      default:
        return {
          icon: 'time-outline' as const,
          text: 'Pending',
          color: COLORS.warning,
          backgroundColor: `${COLORS.warning}20`,
        };
    }
  };

  const statusInfo = getSyncStatusInfo();

  return (
    <TouchableOpacity style={styles.crateItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.crateHeader}>
        <Image 
          source={{ uri: crate.local_image_uri }} 
          style={styles.crateImage}
        />
        
        <View style={styles.crateInfo}>
          <Text style={styles.crateCropType}>{crate.crop_type}</Text>
          <Text style={styles.crateDescription} numberOfLines={2}>
            {crate.description}
          </Text>
          <Text style={styles.crateDetails}>
            {crate.weight} kg • {formatDate(crate.created_at)}
          </Text>
        </View>

        <View style={styles.crateActions}>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.backgroundColor }]}>
            <Ionicons 
              name={statusInfo.icon} 
              size={16} 
              color={statusInfo.color} 
            />
            <Text style={[styles.statusText, { color: statusInfo.color }]}>
              {statusInfo.text}
            </Text>
          </View>
          
          {crate.sync_status === 'failed' && (
            <TouchableOpacity
              style={styles.retryButton}
              onPress={onRetry}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const [crates, setCrates] = useState<LocalCrate[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load crates when screen focuses
  useFocusEffect(
    useCallback(() => {
      loadCrates();
    }, [])
  );

  const loadCrates = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      
      const localCrates = await StorageService.getLocalCrates();
      
      // Sort by created date (newest first)
      const sortedCrates = localCrates.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      
      setCrates(sortedCrates);
    } catch (error) {
      console.error('Error loading crates:', error);
      Alert.alert('Error', 'Failed to load crate history.');
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadCrates(true);
  };

  const handleCratePress = (crate: LocalCrate) => {
    navigation.navigate('CrateDetails', {
      crateId: crate.id,
      source: 'history',
    });
  };

  const handleRetrySync = async (crate: LocalCrate) => {
    try {
      const success = await SyncService.retrySync(crate.id);
      if (success) {
        // Reload the list to reflect the updated status
        loadCrates();
      }
    } catch (error) {
      console.error('Error retrying sync:', error);
    }
  };

  const handleSyncAll = async () => {
    try {
      const result = await SyncService.syncPendingData(true);
      if (result.success && result.syncedCount > 0) {
        loadCrates(); // Refresh the list
      }
    } catch (error) {
      console.error('Error syncing all:', error);
      Alert.alert('Error', 'Failed to sync crates. Please try again.');
    }
  };

  const getCrateStats = () => {
    const total = crates.length;
    const synced = crates.filter(c => c.sync_status === 'synced').length;
    const pending = crates.filter(c => c.sync_status === 'pending').length;
    const failed = crates.filter(c => c.sync_status === 'failed').length;
    
    return { total, synced, pending, failed };
  };

  const stats = getCrateStats();

  const renderCrateItem = ({ item }: { item: LocalCrate }) => (
    <CrateItem
      crate={item}
      onPress={() => handleCratePress(item)}
      onRetry={() => handleRetrySync(item)}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="cube-outline" size={64} color={COLORS.textLight} />
      <Text style={styles.emptyTitle}>No Crates Created Yet</Text>
      <Text style={styles.emptyText}>
        Start by creating your first crate record to build your digital inventory.
      </Text>
      <IconButton
        title="Create First Crate"
        iconName="add-circle-outline"
        onPress={() => navigation.navigate('CreateCrate')}
        style={styles.createFirstButton}
      />
    </View>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" backgroundColor={COLORS.background} />
        <View style={styles.centerContainer}>
          <Text>Loading history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor={COLORS.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{t.history}</Text>
          <Text style={styles.subtitle}>Your crate records</Text>
        </View>
        
        <IconButton
          title=""
          iconName="add-circle-outline"
          onPress={() => navigation.navigate('CreateCrate')}
          size="small"
          style={styles.addButton}
        />
      </View>

      {/* Stats */}
      {stats.total > 0 && (
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: COLORS.primary }]}>
                {stats.total}
              </Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: COLORS.success }]}>
                {stats.synced}
              </Text>
              <Text style={styles.statLabel}>Synced</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: COLORS.warning }]}>
                {stats.pending}
              </Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: COLORS.error }]}>
                {stats.failed}
              </Text>
              <Text style={styles.statLabel}>Failed</Text>
            </View>
          </View>
          
          {(stats.pending > 0 || stats.failed > 0) && (
            <IconButton
              title={`Sync ${stats.pending + stats.failed} Crates`}
              iconName="cloud-upload-outline"
              onPress={handleSyncAll}
              variant="secondary"
              size="small"
              style={styles.syncAllButton}
            />
          )}
        </View>
      )}

      {/* Crates List */}
      <FlatList
        data={crates}
        renderItem={renderCrateItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={renderEmptyState}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.xlarge,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
  },
  addButton: {
    minWidth: 'auto',
    paddingHorizontal: SPACING.md,
  },
  statsContainer: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.medium,
    padding: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: TYPOGRAPHY.sizes.large,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  statLabel: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
  },
  syncAllButton: {
    marginTop: SPACING.sm,
  },
  listContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  crateItem: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.medium,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  crateHeader: {
    flexDirection: 'row',
    padding: SPACING.md,
  },
  crateImage: {
    width: 60,
    height: 60,
    borderRadius: BORDER_RADIUS.small,
    marginRight: SPACING.md,
  },
  crateInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  crateCropType: {
    fontSize: TYPOGRAPHY.sizes.medium,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  crateDescription: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    marginBottom: SPACING.xs,
  },
  crateDetails: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
  },
  crateActions: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.small,
    marginBottom: SPACING.xs,
  },
  statusText: {
    fontSize: TYPOGRAPHY.sizes.small,
    fontWeight: TYPOGRAPHY.weights.medium,
    marginLeft: SPACING.xs,
  },
  retryButton: {
    padding: SPACING.xs,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.large,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  createFirstButton: {
    minWidth: 200,
  },
});