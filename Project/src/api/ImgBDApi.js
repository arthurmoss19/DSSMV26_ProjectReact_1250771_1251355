import ApiClient from './ApiClient';

const BASE_URL = 'https://api.imgbb.com/1/upload';

const ImgBbApi = {
  upload(key, file) {
    const form = new FormData();
    form.append('image', {
      uri: file.uri,
      name: file.fileName || 'triptrail.jpg',
      type: file.type || 'image/jpeg',
    });
    const url = BASE_URL + '?key=' + encodeURIComponent(key);
    return ApiClient.postUrl(url, form, {auth: false});
  },
};

export default ImgBbApi;
