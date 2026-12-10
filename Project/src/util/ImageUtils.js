export const MAX_PHOTOS = 3;
export const MAX_DIMENSION = 1280;
export const JPEG_QUALITY = 80;

const ImageUtils = {
  pickerOptions() {
    return {
      mediaType: 'photo',
      maxWidth: MAX_DIMENSION,
      maxHeight: MAX_DIMENSION,
      quality: JPEG_QUALITY,
      includeBase64: false,
      saveToPhotos: false,
      selectionLimit: 1,
    };
  },

  fromPickerResponse(response) {
    if (!response || response.didCancel || response.errorCode) {
      return [];
    }
    const assets = response.assets || [];
    return assets
      .filter(asset => asset && asset.uri)
      .map((asset, index) => ({
        uri: asset.uri,
        fileName:
          asset.fileName || 'triptrail_' + Date.now() + '_' + index + '.jpg',
        type: asset.type || 'image/jpeg',
      }));
  },

  toUploadFile(photo) {
    return {
      uri: photo.uri,
      name: photo.fileName,
      type: photo.type,
    };
  },
};

export default ImageUtils;
