import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { CameraCapture } from '../components/CameraCapture';
import { IconButton } from '../components/IconButton';
import { useTranslation } from '../contexts/TranslationContext';
import { StorageService } from '../services/storage';
import { SyncService } from '../services/sync';
import { LocalCrate } from '../types';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';

interface CreateCrateScreenProps {
  navigation: any;
}

interface FormData {
  cropType: string;
  weight: string;
  imageUri: string;
}

export const CreateCrateScreen: React.FC<CreateCrateScreenProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<FormData>({
    cropType: '',
    weight: '',
    imageUri: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.cropType.trim()) {
      newErrors.cropType = 'Crop type is required';
    }

    if (!formData.weight.trim()) {
      newErrors.weight = 'Weight is required';
    } else if (isNaN(parseFloat(formData.weight)) || parseFloat(formData.weight) <= 0) {
      newErrors.weight = 'Please enter a valid weight';
    }

    if (!formData.imageUri) {
      newErrors.imageUri = 'Photo is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateCrateId = (): string => {
    const now = new Date();
    const timestamp = now.toISOString()
      .slice(0, 16)
      .replace(/[-:T]/g, '');
    return `crate_${timestamp}`;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fill in all required fields correctly.');
      return;
    }

    setIsSaving(true);
    try {
      console.log('💾 Starting crate save for sync...');

      // Get farmer ID
      const farmerId = await StorageService.getFarmerId();

      // Create crate object - set to sync
      const crateId = generateCrateId();
      const crate: LocalCrate = {
        id: crateId,
        farmer_id: farmerId,
        crop_type: formData.cropType.trim(),
        description: `Fresh ${formData.cropType.trim()}`, // Auto-generate description from crop type
        weight: parseFloat(formData.weight),
        image_path: null,
        local_image_uri: formData.imageUri,
        metadata: {
          created_by: 'farmer_app',
          version: '1.0',
          app_version: '1.0.0',
          mode: 'pending_sync', // Mark as pending sync
        },
        status: 'Created',
        created_at: new Date().toISOString(),
        sync_status: 'pending', // FIXED: Changed from 'offline_only' to 'pending' so sync can find it!
        retry_count: 0,
      };

      console.log('📦 Crate ready for sync:', crate);

      // Save locally for sync queue
      const saveSuccess = await StorageService.saveLocalCrate(crate);
      if (!saveSuccess) {
        throw new Error('Failed to save crate locally');
      }

      console.log('✅ Crate saved successfully and queued for sync!');

      Alert.alert(
        '📱 Crate Created Successfully!',
        'Your crate has been saved and queued for sync. QR code is ready!',
        [
          {
            text: 'View QR Code',
            onPress: () => {
              console.log('🔄 Navigating to QRDisplay with:', { crateId, crateData: crate });
              navigation.navigate('QRDisplay', { crateId, crateData: crate });
            },
          },
          {
            text: 'Create Another',
            onPress: () => {
              // Reset form
              setFormData({
                cropType: '',
                weight: '',
                imageUri: '',
              });
              setErrors({});
            },
          },
          {
            text: 'Go Home',
            onPress: () => navigation.navigate('Home'),
            style: 'cancel',
          },
        ]
      );

      // Start auto sync in background
      setTimeout(() => {
        SyncService.startAutoSync();
      }, 1000);

    } catch (error: any) {
      console.error('Error creating crate:', error);
      Alert.alert(
        'Error',
        'Failed to create crate. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageCaptured = (imageUri: string) => {
    setFormData(prev => ({ ...prev, imageUri }));
    if (errors.imageUri) {
      setErrors(prev => ({ ...prev, imageUri: undefined }));
    }
  };

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor={COLORS.background} />
      
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{t.createCrate}</Text>
            <Text style={styles.subtitle}>Fill in the details to create a new crate record</Text>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            {/* Crop Type */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t.cropType}</Text>
              <TextInput
                style={[
                  styles.textInput,
                  errors.cropType && styles.inputError
                ]}
                value={formData.cropType}
                onChangeText={(text) => updateField('cropType', text)}
                placeholder={t.enterCropType}
                placeholderTextColor={COLORS.textLight}
                autoCapitalize="words"
              />
              {errors.cropType && (
                <Text style={styles.errorText}>{errors.cropType}</Text>
              )}
            </View>

            {/* Weight */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t.weight}</Text>
              <TextInput
                style={[
                  styles.textInput,
                  errors.weight && styles.inputError
                ]}
                value={formData.weight}
                onChangeText={(text) => updateField('weight', text)}
                placeholder={t.enterWeight}
                placeholderTextColor={COLORS.textLight}
                keyboardType="numeric"
              />
              {errors.weight && (
                <Text style={styles.errorText}>{errors.weight}</Text>
              )}
            </View>

            {/* Camera */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Photo</Text>
              <CameraCapture
                onImageCaptured={handleImageCaptured}
                capturedImage={formData.imageUri}
              />
              {errors.imageUri && (
                <Text style={styles.errorText}>{errors.imageUri}</Text>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.buttonRow}>
            <IconButton
              title={t.cancel}
              iconName="close-outline"
              onPress={() => navigation.goBack()}
              variant="secondary"
              style={styles.cancelButton}
            />
            
            <IconButton
              title={t.save}
              iconName="checkmark-circle-outline"
              onPress={handleSave}
              loading={isSaving}
              disabled={isSaving}
              style={styles.saveButton}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.xlarge,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.textLight,
  },
  formContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  inputContainer: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: TYPOGRAPHY.sizes.medium,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.medium,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: TYPOGRAPHY.sizes.medium,
    color: COLORS.text,
  },
  textArea: {
    minHeight: 80,
  },
  inputError: {
    borderColor: COLORS.error,
    borderWidth: 2,
  },
  errorText: {
    fontSize: TYPOGRAPHY.sizes.small,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  saveButton: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
});