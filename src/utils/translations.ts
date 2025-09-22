import { Language, Translation } from '../types';

export const translations: Record<Language, Translation> = {
  en: {
    // Navigation
    home: 'Home',
    createCrate: 'Create New Crate',
    scanQR: 'Scan QR Code',
    history: 'View History',
    
    // Form fields
    cropType: 'Crop Type',
    description: 'Description',
    weight: 'Weight (kg)',
    takePhoto: 'Take Photo',
    save: 'Save & Generate QR',
    
    // Status messages
    saved: 'Crate saved successfully!',
    syncing: 'Syncing to cloud...',
    synced: 'Data uploaded successfully!',
    failed: 'Upload failed',
    pending: 'Waiting to sync',
    
    // Actions
    retry: 'Retry',
    done: 'Done',
    cancel: 'Cancel',
    
    // Placeholders
    enterCropType: 'Enter crop type (e.g., Rice, Wheat)',
    enterDescription: 'Enter description',
    enterWeight: 'Enter weight in kg',
    
    // Consumer view
    crateDetails: 'Crate Details',
    farmer: 'Farmer',
    createdOn: 'Created On',
    
    // Camera
    takePhotoInstruction: 'Position the crate in the frame and tap to capture',
    retakePhoto: 'Retake Photo',
  },
  
  od: {
    // Navigation
    home: 'ମୂଖ୍ୟ ପୃଷ୍ଠା',
    createCrate: 'ନୂତନ କ୍ରେଟ୍ ତିଆରି କରନ୍ତୁ',
    scanQR: 'QR କୋଡ୍ ସ୍କାନ୍ କରନ୍ତୁ',
    history: 'ଇତିହାସ ଦେଖନ୍ତୁ',
    
    // Form fields
    cropType: 'ଫସଲ ପ୍ରକାର',
    description: 'ବର୍ଣ୍ଣନା',
    weight: 'ଓଜନ (କିଲୋଗ୍ରାମ)',
    takePhoto: 'ଫଟୋ ନିଅନ୍ତୁ',
    save: 'ସେଭ୍ ଓ QR ତିଆରି କରନ୍ତୁ',
    
    // Status messages
    saved: 'କ୍ରେଟ୍ ସଫଳତାର ସହ ସେଭ୍ ହୋଇଛି!',
    syncing: 'କ୍ଲାଉଡ୍‌କୁ ସିଙ୍କ କରୁଛି...',
    synced: 'ତଥ୍ୟ ସଫଳତାର ସହ ଅପଲୋଡ୍ ହୋଇଛି!',
    failed: 'ଅପଲୋଡ୍ ବିଫଳ ହୋଇଛି',
    pending: 'ସିଙ୍କ ହେବାକୁ ଅପେକ୍ଷା କରୁଛି',
    
    // Actions
    retry: 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ',
    done: 'ସମାପ୍ତ',
    cancel: 'ବାତିଲ୍',
    
    // Placeholders
    enterCropType: 'ଫସଲ ପ୍ରକାର ଲେଖନ୍ତୁ (ଯେମିତି: ଧାନ, ଗହମ)',
    enterDescription: 'ବର୍ଣ୍ଣନା ଲେଖନ୍ତୁ',
    enterWeight: 'କିଲୋଗ୍ରାମରେ ଓଜନ ଲେଖନ୍ତୁ',
    
    // Consumer view
    crateDetails: 'କ୍ରେଟ୍ ବିବରଣୀ',
    farmer: 'କୃଷକ',
    createdOn: 'ତିଆରି ହୋଇଛି',
    
    // Camera
    takePhotoInstruction: 'କ୍ରେଟ୍‌କୁ ଫ୍ରେମ୍‌ରେ ରଖି ଫଟୋ ନେବାକୁ ଟ୍ୟାପ୍ କରନ୍ତୁ',
    retakePhoto: 'ପୁଣି ଫଟୋ ନିଅନ୍ତୁ',
  },
};

// Note: useTranslation hook is now provided by TranslationContext.tsx
// Import { useTranslation } from '../contexts/TranslationContext' instead