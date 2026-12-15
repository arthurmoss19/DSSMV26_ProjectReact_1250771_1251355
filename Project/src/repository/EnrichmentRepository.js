import BaseRepository from './BaseRepository';
import GeocodingApi from '../api/GeocodingApi';
import Mapper from '../api/dto/Mapper';
import GeoUtils from '../util/GeoUtils';

export default class EnrichmentRepository extends BaseRepository {
  enrich(place, callback) {
    this.loadAddress(place, callback);
  }

  loadAddress(place, callback) {
    const coordinates = GeoUtils.toApiQuery(place.latitude, place.longitude);
    const promise = GeocodingApi.reverse(null, coordinates, 1);

    this.enqueue(promise, {
      onSuccess: (response) => {
        if (response && !response.error) {
          const result = Array.isArray(response.data)
            ? response.data[0]
            : response;
          if (result) {
            Mapper.applyAddress(place, result);
          }
        }
        callback.onSuccess(place);
      },
      onError: () => callback.onSuccess(place),
    });
  }
}
