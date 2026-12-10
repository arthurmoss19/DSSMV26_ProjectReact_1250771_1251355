import PlaceRepository from '../repository/PlaceRepository';
import EnrichmentRepository from '../repository/EnrichmentRepository';

export default class PlaceController {
  constructor() {
    this.places = new PlaceRepository();
    this.enrichments = new EnrichmentRepository();
  }

  getPlaces(tripId, callback) {
    this.places.getPlaces(tripId, callback);
  }

  getPlace(placeId, callback) {
    this.places.getPlace(placeId, callback);
  }

  update(place, callback) {
    this.places.update(place, callback);
  }

  delete(placeId, callback) {
    this.places.delete(placeId, callback);
  }

  enrich(place, callback) {
    this.enrichments.enrich(place, callback);
  }

  createEnriched(place, callback) {
    if (place.isEnriched()) {
      this.places.create(place, callback);
      return;
    }
    this.enrich(place, {
      onSuccess: (data) => this.places.create(data, callback),
      onError: () => this.places.create(place, callback),
    });
  }
}
