import { launchImageLibrary } from 'react-native-image-picker';
import { PickedImageFile } from '../services/uploadApi';

export async function pickImagesFromGallery(
  selectionLimit = 1,
): Promise<PickedImageFile[]> {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit,
    maxWidth: 1600,
    maxHeight: 1600,
    quality: 0.8,
  });

  if (result.didCancel || !result.assets?.length) {
    return [];
  }

  return result.assets
    .filter(asset => Boolean(asset.uri))
    .map((asset, index) => ({
      uri: asset.uri!,
      type: asset.type || 'image/jpeg',
      name: asset.fileName || `image-${Date.now()}-${index}.jpg`,
    }));
}
