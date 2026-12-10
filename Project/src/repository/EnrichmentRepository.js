import BaseRepository from './BaseRepository';
import GeocodingApi from '../api/GeocodingApi';
import Mapper from '../api/dto/Mapper';
import Config, {isKeyMissing} from '../config/Config';
import GeoUtils from '../util/GeoUtils';

export default class EnrichmentRepository extends BaseRepository {
  enrich(place, callback) {
    if (isKeyMissing(Config.POSITIONSTACK_KEY)) {
      callback.onSuccess(place);
      return;
    }
    this.loadAddress(place, callback);
  }

  loadAddress(place, callback) {
    const coordinates = GeoUtils.toApiQuery(place.latitude, place.longitude);
    const promise = GeocodingApi.reverse(
      Config.POSITIONSTACK_KEY,
      coordinates,
      1,
    );

    this.enqueue(promise, {
      onSuccess: (response) => {
        if (response && !response.error) {
          const result = Array.isArray(response.data) ? response.data[0] : null;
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
