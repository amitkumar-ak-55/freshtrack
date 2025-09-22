import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { IconButton } from '../components/IconButton';
import { useTranslation } from '../contexts/TranslationContext';
import { StorageService } from '../services/storage';
import { SupabaseService } from '../services/supabase';
import { Crate, LocalCrate } from '../types';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';

interface CrateDetailsScreenProps {
  navigation: any;
  route: {
    params: {
      crateId: string;
      source?: 'scanner' | 'history';
    };
  };
}

export const CrateDetailsScreen: React.FC<CrateDetailsScreenProps> = ({
  navigation,
  route,
}) => {
  const { t } = useTranslation();
  const { crateId, source = 'scanner' } = route.params;
  
  const [crate, setCrate] = useState<Crate | LocalCrate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCrateDetails();
  }, [crateId]);

  const loadCrateDetails = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      setError(null);

      // First try to load from local storage (for farmer's own crates)
      if (source === 'history') {
        const localCrate = await StorageService.getLocalCrate(crateId);
        if (localCrate) {
          setCrate(localCrate);
          if (!isRefresh) setLoading(false);
          return;
        }
      }

      // Try to load from Supabase
      const result = await SupabaseService.getCrate(crateId);
      
      if (result.success && result.data) {
        setCrate(result.data);
      } else {
        setError(result.error || 'Crate not found');
      }
    } catch (error: any) {
      console.error('Error loading crate details:', error);
      setError('Failed to load crate details. Please check your internet connection.');
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadCrateDetails(true);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getImageUri = () => {
    if (!crate) return null;
    
    // For local crates, use local image URI
    if ('local_image_uri' in crate && crate.local_image_uri) {
      return crate.local_image_uri;
    }
    
    // For synced crates, use image URL from Supabase
    if ('image_url' in crate && crate.image_url) {
      return crate.image_url;
    }
    
    return null;
  };

  const isLocalCrate = (crate: Crate | LocalCrate): crate is LocalCrate => {
    return 'sync_status' in crate;
  };

  const getSyncStatusDisplay = () => {
    if (!crate || !isLocalCrate(crate)) return null;

    const syncStatus = crate.sync_status;
    switch (syncStatus) {
      case 'synced':
        return { icon: '✅', text: 'Synced to Cloud', color: COLORS.success };
      case 'syncing':
        return { icon: '⏳', text: 'Syncing...', color: COLORS.warning };
      case 'failed':
        return { icon: '❌', text: 'Sync Failed', color: COLORS.error };
      default:
        return { icon: '📱', text: 'Stored Locally', color: COLORS.primary };
    }
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" backgroundColor={COLORS.background} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading crate details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !crate) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" backgroundColor={COLORS.background} />
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={COLORS.error} />
          <Text style={styles.errorTitle}>Crate Not Found</Text>
          <Text style={styles.errorText}>
            {error || 'The requested crate could not be found.'}
          </Text>
          
          <View style={styles.errorActions}>
            <IconButton
              title="Try Again"
              iconName="refresh-outline"
              onPress={() => loadCrateDetails()}
              style={styles.retryButton}
            />
            
            <IconButton
              title="Go Back"
              iconName="arrow-back-outline"
              onPress={() => navigation.goBack()}
              variant="secondary"
              style={styles.backButton}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const imageUri = getImageUri();
  const syncStatusDisplay = getSyncStatusDisplay();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor={COLORS.background} />
      
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <IconButton
            title=""
            iconName="arrow-back-outline"
            onPress={() => navigation.goBack()}
            variant="secondary"
            size="small"
            style={styles.backButtonHeader}
          />
          
          <View style={styles.headerContent}>
            <Text style={styles.title}>{t.crateDetails}</Text>
            <Text style={styles.subtitle}>Crate ID: {crate.id}</Text>
          </View>
        </View>

        {/* Image */}
        {imageUri && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUri }} style={styles.crateImage} />
          </View>
        )}

        {/* Sync Status (for local crates) */}
        {syncStatusDisplay && (
          <View style={[styles.statusCard, { backgroundColor: `${syncStatusDisplay.color}20` }]}>
            <Text style={[styles.statusText, { color: syncStatusDisplay.color }]}>
              {syncStatusDisplay.icon} {syncStatusDisplay.text}
            </Text>
          </View>
        )}

        {/* Details Card */}
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailLabelContainer}>
              <Ionicons name="leaf-outline" size={24} color={COLORS.primary} />
              <Text style={styles.detailLabel}>Crop Type</Text>
            </View>
            <Text style={styles.detailValue}>{crate.crop_type}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLabelContainer}>
              <Ionicons name="document-text-outline" size={24} color={COLORS.primary} />
              <Text style={styles.detailLabel}>Description</Text>
            </View>
            <Text style={styles.detailValue}>{crate.description}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLabelContainer}>
              <Ionicons name="scale-outline" size={24} color={COLORS.primary} />
              <Text style={styles.detailLabel}>Weight</Text>
            </View>
            <Text style={styles.detailValue}>{crate.weight} kg</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLabelContainer}>
              <Ionicons name="person-outline" size={24} color={COLORS.primary} />
              <Text style={styles.detailLabel}>{t.farmer}</Text>
            </View>
            <Text style={styles.detailValue}>{crate.farmer_id}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLabelContainer}>
              <Ionicons name="calendar-outline" size={24} color={COLORS.primary} />
              <Text style={styles.detailLabel}>{t.createdOn}</Text>
            </View>
            <Text style={styles.detailValue}>{formatDate(crate.created_at)}</Text>
          </View>
        </View>

        {/* Metadata (if available) */}
        {crate.metadata && (
          <View style={styles.metadataCard}>
            <Text style={styles.sectionTitle}>Additional Information</Text>
            <View style={styles.metadataContent}>
              {Object.entries(crate.metadata).map(([key, value]) => (
                <View key={key} style={styles.metadataRow}>
                  <Text style={styles.metadataKey}>
                    {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:
                  </Text>
                  <Text style={styles.metadataValue}>{String(value)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <IconButton
          title="Done"
          iconName="checkmark-circle-outline"
          onPress={() => navigation.goBack()}
          size="large"
        />
      </View>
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
    paddingHorizontal: SPACING.xl,
  },
  loadingText: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textLight,
    marginTop: SPACING.md,
  },
  errorTitle: {
    fontSize: TYPOGRAPHY.sizes.xlarge,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.error,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  errorText: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  errorActions: {
    width: '100%',
  },
  retryButton: {
    marginBottom: SPACING.md,
  },
  backButton: {
    marginBottom: SPACING.md,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButtonHeader: {
    marginRight: SPACING.md,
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
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
    fontFamily: 'monospace',
  },
  imageContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  crateImage: {
    width: '100%',
    height: 200,
    borderRadius: BORDER_RADIUS.medium,
    resizeMode: 'cover',
  },
  statusCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    borderRadius: BORDER_RADIUS.medium,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statusText: {
    fontSize: TYPOGRAPHY.sizes.medium,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    borderRadius: BORDER_RADIUS.medium,
    padding: SPACING.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  detailLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.text,
    marginLeft: SPACING.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  detailValue: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.text,
    flex: 1.5,
    textAlign: 'right',
  },
  metadataCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    borderRadius: BORDER_RADIUS.medium,
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.large,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  metadataContent: {
    // Additional styling for metadata content
  },
  metadataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  metadataKey: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    flex: 1,
  },
  metadataValue: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
});