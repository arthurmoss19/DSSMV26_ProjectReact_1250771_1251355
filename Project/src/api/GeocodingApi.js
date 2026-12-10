import ApiClient from './ApiClient';

const BASE_URL = 'https://api.positionstack.com/v1/';

const GeocodingApi = {
  reverse(accessKey, coordinates, limit = 1) {
    const url =
      BASE_URL +
      'reverse?access_key=' +
      encodeURIComponent(accessKey) +
      '&query=' +
      encodeURIComponent(coordinates) +
      '&limit=' +
      encodeURIComponent(limit);
    return ApiClient.getUrl(url, {auth: false});
  },
};

export default GeocodingApi;
