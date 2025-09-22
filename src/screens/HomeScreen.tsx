import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { IconButton } from '../components/IconButton';
import { LanguageToggle } from '../components/LanguageToggle';
import { SyncStatus } from '../components/SyncStatus';
import { useTranslation } from '../contexts/TranslationContext';
import { StorageService } from '../services/storage';
import { SupabaseService } from '../services/supabase';
import { SyncService } from '../services/sync';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';
import { DebugUtils } from '../utils/debug';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const [syncStats, setSyncStats] = useState({
    total: 0,
    pending: 0,
    synced: 0,
    failed: 0,
    syncing: 0,
  });
  const [isOnline, setIsOnline] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load data when screen focuses
  useFocusEffect(
    useCallback(() => {
      loadSyncData();
      checkOnlineStatus();
    }, [])
  );

  const loadSyncData = async () => {
    try {
      const stats = await SyncService.getSyncStats();
      setSyncStats(stats);
      
      const lastSync = await StorageService.getLastSyncTime();
      setLastSyncTime(lastSync);
    } catch (error) {
      console.error('Error loading sync data:', error);
    }
  };

  const checkOnlineStatus = async () => {
    try {
      const online = await SupabaseService.checkConnection();
      setIsOnline(online);
    } catch (error) {
      console.error('Error checking online status:', error);
      setIsOnline(false);
    }
  };

  const handleManualSync = async () => {
    if (!isOnline) {
      Alert.alert('No Internet', 'Please check your internet connection and try again.');
      return;
    }

    console.log('🔄 Manual sync triggered - checking pending crates...');
    const allCrates = await StorageService.getLocalCrates();
    console.log(`📦 ALL CRATES IN STORAGE (${allCrates.length}):`, 
      allCrates.map(c => ({ id: c.id, status: c.sync_status, crop: c.crop_type, hasImage: !!c.local_image_uri }))
    );
    
    const pendingSyncCrates = allCrates.filter(
      crate => crate.sync_status === 'pending' || crate.sync_status === 'failed'
    );
    console.log(`📊 Found ${pendingSyncCrates.length} crates to sync:`, 
      pendingSyncCrates.map(c => ({ id: c.id, status: c.sync_status, hasImage: !!c.local_image_uri }))
    );

    setIsSyncing(true);
    try {
      const result = await SyncService.syncPendingData(true);
      console.log(`✅ Sync completed: ${result.syncedCount} crates synced, success: ${result.success}`);
      if (result.success) {
        await loadSyncData();
      }
    } catch (error) {
      console.error('❌ Error during manual sync:', error);
      Alert.alert('Sync Failed', 'An error occurred during sync. Please try again.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleFixCratesSyncStatus = async () => {
    console.log('🔧 Fixing existing crates sync status...');
    try {
      const allCrates = await StorageService.getLocalCrates();
      console.log('📦 Current crates:', allCrates.map(c => ({ id: c.id, status: c.sync_status })));
      
      let fixedCount = 0;
      for (const crate of allCrates) {
        // Fix crates that should be pending sync
        if (crate.sync_status === 'offline_only' || crate.sync_status === 'syncing') {
          await StorageService.updateCrateSyncStatus(crate.id, 'pending');
          fixedCount++;
          console.log(`✅ Fixed crate ${crate.id}: ${crate.sync_status} → pending`);
        }
      }
      
      console.log(`🔧 Fixed ${fixedCount} crates to pending status`);
      Alert.alert('Fixed!', `Updated ${fixedCount} crates to sync status. Try syncing now!`);
      
      // Reload data to show updated stats
      await loadSyncData();
    } catch (error) {
      console.error('❌ Error fixing crates sync status:', error);
      Alert.alert('Error', 'Failed to fix crates sync status');
    }
  };

  const handleCreateCrate = () => {
    navigation.navigate('CreateCrate');
  };

  const handleScanQR = () => {
    navigation.navigate('Scanner');
  };

  const handleViewHistory = () => {
    navigation.navigate('History');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor={COLORS.background} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>FreshTrack</Text>
              <Text style={styles.subtitle}>Farmer Dashboard</Text>
            </View>
            <LanguageToggle onLanguageChange={() => loadSyncData()} />
          </View>
        </View>

        {/* Sync Status */}
        <SyncStatus
          pendingCount={syncStats.pending + syncStats.failed}
          onSyncPress={syncStats.pending + syncStats.failed > 0 ? handleManualSync : undefined}
          isOnline={isOnline}
          lastSyncTime={lastSyncTime}
        />

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: `${COLORS.primary}20` }]}>
              <Ionicons name="cube-outline" size={32} color={COLORS.primary} />
              <Text style={[styles.statNumber, { color: COLORS.primary }]}>
                {syncStats.total}
              </Text>
              <Text style={styles.statLabel}>Total Crates</Text>
            </View>
            
            <View style={[styles.statCard, { backgroundColor: `${COLORS.success}20` }]}>
              <Ionicons name="cloud-done-outline" size={32} color={COLORS.success} />
              <Text style={[styles.statNumber, { color: COLORS.success }]}>
                {syncStats.synced}
              </Text>
              <Text style={styles.statLabel}>Synced</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: `${COLORS.warning}20` }]}>
              <Ionicons name="time-outline" size={32} color={COLORS.warning} />
              <Text style={[styles.statNumber, { color: COLORS.warning }]}>
                {syncStats.pending}
              </Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            
            <View style={[styles.statCard, { backgroundColor: `${COLORS.error}20` }]}>
              <Ionicons name="alert-circle-outline" size={32} color={COLORS.error} />
              <Text style={[styles.statNumber, { color: COLORS.error }]}>
                {syncStats.failed}
              </Text>
              <Text style={styles.statLabel}>Failed</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <IconButton
            title={t.createCrate}
            iconName="add-circle-outline"
            onPress={handleCreateCrate}
            size="large"
            style={styles.primaryButton}
          />

          <View style={styles.secondaryButtonsRow}>
            <IconButton
              title={t.history}
              iconName="list-outline"
              onPress={handleViewHistory}
              variant="secondary"
              style={styles.secondaryButton}
            />

            <IconButton
              title={t.scanQR}
              iconName="qr-code-outline"
              onPress={handleScanQR}
              variant="secondary"
              style={styles.secondaryButton}
            />

            <IconButton
              title="Sync All"
              iconName="cloud-upload-outline"
              onPress={handleManualSync}
              variant="secondary"
              loading={isSyncing}
              disabled={!isOnline}
              style={{
                ...styles.secondaryButton,
                ...(isSyncing ? { backgroundColor: COLORS.textLight } : {}),
              }}
            />
          </View>
        </View>

        {/* Quick Actions */}
        {(syncStats.pending > 0 || syncStats.failed > 0) && (
          <View style={styles.quickActionsContainer}>
            <Text style={styles.quickActionsTitle}>Quick Actions</Text>
            
            <IconButton
              title={`Sync ${syncStats.pending + syncStats.failed} Crate${syncStats.pending + syncStats.failed > 1 ? 's' : ''}`}
              iconName="cloud-upload-outline"
              onPress={handleManualSync}
              variant="primary"
              loading={isSyncing}
              disabled={!isOnline}
              style={styles.syncButton}
            />
          </View>
        )}

        {/* TEMPORARY: Fix Sync Status Button - Always Visible */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.quickActionsTitle}>Fix Crates</Text>
          
          <IconButton
            title="Fix Sync Status (Temp Fix)"
            iconName="construct-outline"
            onPress={handleFixCratesSyncStatus}
            variant="secondary"
            style={{ backgroundColor: '#ff6b6b' }}
          />
        </View>

        {/* Debug Menu (Development Only) */}
        {__DEV__ && (
          <View style={styles.quickActionsContainer}>
            <Text style={styles.quickActionsTitle}>Debug Tools</Text>
            
            <View style={styles.debugButtonsRow}>
              <IconButton
                title="Fix Sync Status"
                iconName="construct-outline"
                onPress={handleFixCratesSyncStatus}
                variant="secondary"
                style={{
                  ...styles.debugButton,
                  flex: 1,
                  marginRight: SPACING.xs,
                }}
              />
              
              <IconButton
                title="Debug Menu"
                iconName="bug-outline"
                onPress={DebugUtils.showDebugMenu}
                variant="secondary"
                style={{
                  ...styles.debugButton,
                  flex: 1,
                  marginLeft: SPACING.xs,
                }}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.xxlarge,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
  },
  statsContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.medium,
    padding: SPACING.lg,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  statNumber: {
    fontSize: TYPOGRAPHY.sizes.xlarge,
    fontWeight: TYPOGRAPHY.weights.bold,
    marginTop: SPACING.sm,
  },
  statLabel: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  actionContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  primaryButton: {
    marginBottom: SPACING.lg,
  },
  secondaryButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secondaryButton: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  quickActionsContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  quickActionsTitle: {
    fontSize: TYPOGRAPHY.sizes.large,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  syncButton: {
    backgroundColor: COLORS.warning,
  },
  debugButton: {
    backgroundColor: '#666',
    opacity: 0.8,
  },
  debugButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});