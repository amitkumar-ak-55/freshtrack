import { Ionicons } from '@expo/vector-icons';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { IconButton } from '../components/IconButton';
import { useTranslation } from '../contexts/TranslationContext';
import { QRData } from '../types';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';

interface ScannerScreenProps {
  navigation: any;
}

const { width, height } = Dimensions.get('window');

export const ScannerScreen: React.FC<ScannerScreenProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const getBarCodeScannerPermissions = async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    };

    getBarCodeScannerPermissions();
  }, []);

  const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
    if (scanned || isProcessing) return;

    setScanned(true);
    setIsProcessing(true);

    try {
      // Parse QR data
      const qrData: QRData = JSON.parse(data);

      // Validate QR code format
      if (qrData.type !== 'freshtrack_crate' || !qrData.crate_id) {
        throw new Error('Invalid QR code format');
      }

      console.log('Scanned crate ID:', qrData.crate_id);

      // Navigate to crate details screen
      navigation.navigate('CrateDetails', {
        crateId: qrData.crate_id,
        source: 'scanner',
      });

    } catch (error) {
      console.error('Error processing QR code:', error);
      
      Alert.alert(
        'Invalid QR Code',
        'This QR code is not a valid FreshTrack crate code. Please try scanning a different code.',
        [
          {
            text: 'Try Again',
            onPress: () => {
              setScanned(false);
              setIsProcessing(false);
            },
          },
          {
            text: 'Go Back',
            onPress: () => navigation.goBack(),
            style: 'cancel',
          },
        ]
      );
    }
  };

  const handleManualReset = () => {
    setScanned(false);
    setIsProcessing(false);
  };

  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" backgroundColor="black" />
        <View style={styles.centerContainer}>
          <Text style={styles.permissionText}>Requesting camera permission...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" backgroundColor="black" />
        <View style={styles.centerContainer}>
          <Ionicons name="camera-outline" size={64} color={COLORS.textLight} />
          <Text style={styles.permissionText}>
            Camera permission is required to scan QR codes
          </Text>
          <IconButton
            title="Request Permission"
            iconName="camera-outline"
            onPress={async () => {
              const { status } = await BarCodeScanner.requestPermissionsAsync();
              setHasPermission(status === 'granted');
            }}
            style={styles.permissionButton}
          />
          <IconButton
            title="Go Back"
            iconName="arrow-back-outline"
            onPress={() => navigation.goBack()}
            variant="secondary"
            style={styles.backButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="black" />
      
      <View style={styles.scannerContainer}>
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={styles.scanner}
        />

        {/* Overlay */}
        <View style={styles.overlay}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="close" size={32} color={COLORS.textInverse} />
            </TouchableOpacity>
            
            <Text style={styles.title}>Scan QR Code</Text>
            
            <View style={styles.placeholder} />
          </View>

          {/* Scanning area */}
          <View style={styles.scanningArea}>
            <View style={styles.scanFrame}>
              {/* Corner indicators */}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            
            <Text style={styles.instructionText}>
              Position the QR code within the frame
            </Text>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            {scanned && (
              <View style={styles.scannedContainer}>
                {isProcessing ? (
                  <Text style={styles.processingText}>Processing QR code...</Text>
                ) : (
                  <IconButton
                    title="Scan Again"
                    iconName="refresh-outline"
                    onPress={handleManualReset}
                    variant="secondary"
                    style={styles.scanAgainButton}
                  />
                )}
              </View>
            )}
            
            <Text style={styles.hintText}>
              Make sure the QR code is well lit and clearly visible
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  permissionText: {
    fontSize: TYPOGRAPHY.sizes.large,
    color: COLORS.textInverse,
    textAlign: 'center',
    marginVertical: SPACING.lg,
  },
  permissionButton: {
    marginTop: SPACING.lg,
    minWidth: 200,
  },
  backButton: {
    marginTop: SPACING.md,
    minWidth: 200,
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  scanner: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: 50,
    paddingBottom: SPACING.lg,
  },
  closeButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: BORDER_RADIUS.round,
    padding: SPACING.sm,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.large,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textInverse,
  },
  placeholder: {
    width: 48, // Same as close button
  },
  scanningArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  scanFrame: {
    width: width * 0.7,
    height: width * 0.7,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: COLORS.primary,
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderTopWidth: 0,
    borderRightWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  instructionText: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textInverse,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 50,
  },
  scannedContainer: {
    marginBottom: SPACING.lg,
  },
  processingText: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.primary,
    textAlign: 'center',
  },
  scanAgainButton: {
    minWidth: 150,
  },
  hintText: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    textAlign: 'center',
    opacity: 0.8,
  },
});