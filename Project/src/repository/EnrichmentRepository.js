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


