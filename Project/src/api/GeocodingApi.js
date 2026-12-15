import ApiClient from './ApiClient';

// Geocodificação inversa gratuita (OpenStreetMap Nominatim), sem chave.
const BASE_URL = 'https://nominatim.openstreetmap.org/reverse';

const GeocodingApi = {
  reverse(accessKey, coordinates, limit = 1) {
    const parts = String(coordinates || '').split(',');
    const lat = (parts[0] || '').trim();
    const lon = (parts[1] || '').trim();
    const url =
      BASE_URL +
      '?format=jsonv2&addressdetails=1&limit=' +
      encodeURIComponent(limit) +
      '&accept-language=pt&lat=' +
      encodeURIComponent(lat) +
      '&lon=' +
      encodeURIComponent(lon);
    return ApiClient.getUrl(url, {
      auth: false,
      headers: {'User-Agent': 'TripTrail/1.0'},
    });
  },
};

export default GeocodingApi;
