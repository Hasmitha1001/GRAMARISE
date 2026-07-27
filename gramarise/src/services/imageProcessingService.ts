import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Alert } from 'react-native';

export const requestMediaPermissions = async (useCamera = false) => {
  if (useCamera) {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === 'granted';
  } else {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
  }
};

export const captureOrPickImage = async (useCamera = false): Promise<string | null> => {
  const hasPermission = await requestMediaPermissions(useCamera);
  if (!hasPermission) {
    Alert.alert('Permission Denied', 'Camera or gallery permission is required to scan crops.');
    return null;
  }

  let result = useCamera
    ? await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      })
    : await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

  if (result.canceled) return null;
  return result.assets[0].uri;
};

export const compressImageForAI = async (uri: string): Promise<string> => {
  // Compress to 224x224 (typical shape for MobileNet/PlantVillage models) and lower quality
  const manipResult = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 224, height: 224 } }],
    { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG }
  );
  return manipResult.uri;
};
