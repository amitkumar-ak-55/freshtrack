import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { IconButton } from '../components/IconButton';
import { useTranslation } from '../contexts/TranslationContext';
import { LocalCrate, QRData } from '../types';
import { BORDER_RADIUS, COLORS, QR_CONFIG, SPACING, TYPOGRAPHY } from '../utils/constants';

interface QRDisplayScreenProps {
  navigation: any;
  route: {
    params: {
      crateId: string;
      crateData: LocalCrate;
    };
  };
}

export const QRDisplayScreen: React.FC<QRDisplayScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { t } = useTranslation();
  
  // Add safeguard for missing parameters
  const { crateId, crateData } = route.params || {};
  
  const [isSharing, setIsSharing] = useState(false);

  // Check if required data is available
  if (!crateId || !crateData) {
    console.error('❌ QRDisplayScreen: Missing crateId or crateData');
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" backgroundColor={COLORS.background} />
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: SPACING.lg }]}>
          <Text style={styles.title}>⚠️ Error</Text>
          <Text style={[styles.subtitle, { textAlign: 'center', marginTop: SPACING.md }]}>
            Crate data not found. Please go back and try again.
          </Text>
          <IconButton
            title="Go Back"
            iconName="arrow-back-outline"
            onPress={() => navigation.goBack()}
            style={{ marginTop: SPACING.lg }}
          />
        </View>
      </SafeAreaView>
    );
  }

  console.log('✅ QRDisplayScreen: Received data', { crateId, crateType: crateData.crop_type });

  // Generate QR code data
  const qrData: QRData = {
    type: 'freshtrack_crate',
    crate_id: crateId,
    version: '1.0',
  };

  const qrDataString = JSON.stringify(qrData);
  
  console.log('📱 QR Data generated:', qrData);
  console.log('📱 QR Data string length:', qrDataString.length);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleShare = async () => {
    try {
      setIsSharing(true);
      
      const shareMessage = `
FreshTrack Crate Details:
🌾 Crop: ${crateData.crop_type}
📝 Description: ${crateData.description}
⚖️ Weight: ${crateData.weight} kg
📅 Created: ${formatDate(crateData.created_at)}
🆔 Crate ID: ${crateId}

Scan the QR code to view full details.
      `.trim();

      const result = await Share.share({
        message: shareMessage,
        title: 'FreshTrack Crate',
      });

    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Error', 'Failed to share crate details.');
    } finally {
      setIsSharing(false);
    }
  };

  const handleDone = () => {
    // Navigate back to home and refresh
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  const handleCreateAnother = () => {
    navigation.navigate('CreateCrate');
  };

  const getSyncStatusInfo = () => {
    switch (crateData.sync_status) {
      case 'synced':
        return {
          icon: '✅',
          text: 'Synced to Cloud',
          color: COLORS.success,
        };
      case 'syncing':
        return {
          icon: '⏳',
          text: 'Syncing...',
          color: COLORS.warning,
        };
      case 'failed':
        return {
          icon: '❌',
          text: 'Sync Failed',
          color: COLORS.error,
        };
      case 'offline_only':
        return {
          icon: '📱',
          text: 'Offline Mode',
          color: COLORS.primary,
        };
      default:
        return {
          icon: '📱',
          text: 'Saved Locally',
          color: COLORS.primary,
        };
    }
  };

  const syncStatus = getSyncStatusInfo();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor={COLORS.background} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Crate QR Code</Text>
          <Text style={styles.subtitle}>
            Share this QR code with consumers to show crate details
          </Text>
        </View>

        {/* QR Code Section */}
        <View style={styles.qrContainer}>
          <View style={styles.qrCodeWrapper}>
            <QRCode
              value={qrDataString}
              size={QR_CONFIG.SIZE}
              backgroundColor={QR_CONFIG.BACKGROUND_COLOR}
              color={QR_CONFIG.COLOR}
            />
          </View>
          
          <View style={styles.qrInfo}>
            <Text style={styles.qrLabel}>Crate ID</Text>
            <Text style={styles.qrValue}>{crateId}</Text>
            <Text style={styles.qrDebugText}>QR Size: {qrDataString.length} chars</Text>
          </View>
        </View>

        {/* Crate Details */}
        <View style={styles.detailsContainer}>
          <Text style={styles.sectionTitle}>Crate Details</Text>
          
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>🌾 Crop Type:</Text>
              <Text style={styles.detailValue}>{crateData.crop_type}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>📝 Description:</Text>
              <Text style={styles.detailValue}>{crateData.description}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>⚖️ Weight:</Text>
              <Text style={styles.detailValue}>{crateData.weight} kg</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>👨‍🌾 Farmer:</Text>
              <Text style={styles.detailValue}>{crateData.farmer_id}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>📅 Created:</Text>
              <Text style={styles.detailValue}>{formatDate(crateData.created_at)}</Text>
            </View>
          </View>

          {/* Sync Status */}
          <View style={[styles.statusCard, { backgroundColor: `${syncStatus.color}20` }]}>
            <Text style={[styles.statusText, { color: syncStatus.color }]}>
              {syncStatus.icon} {syncStatus.text}
            </Text>
            {crateData.sync_status === 'pending' && (
              <Text style={styles.statusSubtext}>
                Will sync automatically when internet is available
              </Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <View style={styles.actionRow}>
          <IconButton
            title="Share"
            iconName="share-outline"
            onPress={handleShare}
            variant="secondary"
            loading={isSharing}
            style={styles.shareButton}
          />
          
          <IconButton
            title="Create Another"
            iconName="add-circle-outline"
            onPress={handleCreateAnother}
            variant="secondary"
            style={styles.createButton}
          />
        </View>
        
        <IconButton
          title={t.done}
          iconName="checkmark-circle-outline"
          onPress={handleDone}
          size="large"
          style={styles.doneButton}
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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    alignItems: 'center',
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.xlarge,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  qrCodeWrapper: {
    backgroundColor: COLORS.textInverse,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.large,
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: SPACING.lg,
  },
  qrInfo: {
    alignItems: 'center',
  },
  qrLabel: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    marginBottom: SPACING.xs,
  },
  qrValue: {
    fontSize: TYPOGRAPHY.sizes.medium,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.text,
    fontFamily: 'monospace',
  },
  detailsContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.large,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.medium,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  detailLabel: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textLight,
    flex: 1,
  },
  detailValue: {
    fontSize: TYPOGRAPHY.sizes.medium,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.text,
    flex: 2,
    textAlign: 'right',
  },
  statusCard: {
    borderRadius: BORDER_RADIUS.medium,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statusText: {
    fontSize: TYPOGRAPHY.sizes.medium,
    fontWeight: TYPOGRAPHY.weights.medium,
    marginBottom: SPACING.xs,
  },
  statusSubtext: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  shareButton: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  createButton: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  doneButton: {
    width: '100%',
  },
  qrDebugText: {
    fontSize: 10,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 4,
  },
});