import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import React, { useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTranslation } from '../contexts/TranslationContext';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';
import { IconButton } from './IconButton';

interface CameraCaptureProps {
  onImageCaptured: (imageUri: string) => void;
  capturedImage?: string;
}

const { width, height } = Dimensions.get('window');

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onImageCaptured,
  capturedImage,
}) => {
  const { t } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();
  const [isVisible, setIsVisible] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const cameraRef = useRef<CameraView>(null);

  const handleOpenCamera = async () => {
    if (!permission) {
      // Camera permissions are still loading.
      return;
    }

    if (!permission.granted) {
      // Camera permissions are not granted yet.
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(
          'Camera Permission',
          'Camera permission is required to take photos of your crates.',
          [{ text: 'OK' }]
        );
        return;
      }
    }

    setIsVisible(true);
  };

  const handleCapture = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
      });

      if (photo?.uri) {
        onImageCaptured(photo.uri);
        setIsVisible(false);
      }
    } catch (error) {
      console.error('Error capturing image:', error);
      Alert.alert('Error', 'Failed to capture image. Please try again.');
    }
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  if (capturedImage) {
    return (
      <View style={styles.capturedContainer}>
        <Image source={{ uri: capturedImage }} style={styles.capturedImage} />
        <View style={styles.imageOverlay}>
          <IconButton
            title={t.retakePhoto}
            iconName="camera-outline"
            onPress={handleOpenCamera}
            variant="secondary"
            size="small"
          />
        </View>
      </View>
    );
  }

  return (
    <>
      <TouchableOpacity 
        style={styles.cameraPlaceholder}
        onPress={handleOpenCamera}
        activeOpacity={0.7}
      >
        <View style={styles.placeholderContent}>
          <Ionicons 
            name="camera-outline" 
            size={64} 
            color={COLORS.primary} 
          />
          <Text style={styles.placeholderText}>{t.takePhoto}</Text>
          <Text style={styles.instructionText}>
            {t.takePhotoInstruction}
          </Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
          >
            <View style={styles.cameraOverlay}>
              {/* Header */}
              <View style={styles.cameraHeader}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={handleClose}
                >
                  <Ionicons name="close" size={32} color={COLORS.textInverse} />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.flipButton}
                  onPress={toggleCameraFacing}
                >
                  <Ionicons 
                    name="camera-reverse-outline" 
                    size={32} 
                    color={COLORS.textInverse} 
                  />
                </TouchableOpacity>
              </View>

              {/* Capture area guide */}
              <View style={styles.captureGuide}>
                <View style={styles.guideFrame} />
                <Text style={styles.guideText}>
                  Position crate within the frame
                </Text>
              </View>

              {/* Footer with capture button */}
              <View style={styles.cameraFooter}>
                <TouchableOpacity
                  style={styles.captureButton}
                  onPress={handleCapture}
                  activeOpacity={0.7}
                >
                  <View style={styles.captureButtonInner} />
                </TouchableOpacity>
              </View>
            </View>
          </CameraView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  cameraPlaceholder: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.medium,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  placeholderContent: {
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: TYPOGRAPHY.sizes.large,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.primary,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  instructionText: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  capturedContainer: {
    position: 'relative',
    borderRadius: BORDER_RADIUS.medium,
    overflow: 'hidden',
  },
  capturedImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: SPACING.sm,
    right: SPACING.sm,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cameraHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
  },
  closeButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: BORDER_RADIUS.round,
    padding: SPACING.sm,
  },
  flipButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: BORDER_RADIUS.round,
    padding: SPACING.sm,
  },
  captureGuide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  guideFrame: {
    width: width * 0.8,
    height: width * 0.8,
    borderWidth: 2,
    borderColor: COLORS.textInverse,
    borderRadius: BORDER_RADIUS.medium,
    opacity: 0.7,
  },
  guideText: {
    color: COLORS.textInverse,
    fontSize: TYPOGRAPHY.sizes.medium,
    marginTop: SPACING.lg,
    textAlign: 'center',
  },
  cameraFooter: {
    alignItems: 'center',
    paddingBottom: 50,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.textInverse,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.textInverse,
  },
});