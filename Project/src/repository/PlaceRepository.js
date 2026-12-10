import BaseRepository from './BaseRepository';
import RestDbApi from '../api/RestDbApi';
import PhotoRepository from './PhotoRepository';
import Place from '../model/Place';

export default class PlaceRepository extends BaseRepository {
  constructor() {
    super();
    this.photos = new PhotoRepository();
  }

  getPlaces(tripId, callback) {
    const promise = RestDbApi.getPlaces(
      this.filter('tripId', tripId),
      this.orderBy('visitedAt', true),
    ).then((list) => (list || []).map(Place.fromJson));
    this.enqueue(promise, callback);
  }

  getPlace(placeId, callback) {
    const promise = RestDbApi.getPlace(placeId).then(Place.fromJson);
    this.enqueue(promise, callback);
  }

  create(place, callback) {
    const promise = RestDbApi.createPlace(place).then(Place.fromJson);
    this.enqueue(promise, callback);
  }

  update(place, callback) {
    const fields = {
      name: place.name,
      categoryId: place.categoryId,
      rating: place.rating,
      visitedAt: place.visitedAt,
      latitude: place.latitude,
      longitude: place.longitude,
      address: place.address,
      country: place.country,
      countryCode: place.countryCode,
    };
    const promise = RestDbApi.updatePlace(place.id, fields).then(Place.fromJson);
    this.enqueue(promise, callback);
  }

  delete(placeId, callback) {
    this.photos.deleteByPlace(placeId, {
      onSuccess: () => this.deletePlaceOnly(placeId, callback),
      onError: () => this.deletePlaceOnly(placeId, callback),
    });
  }

  deletePlaceOnly(placeId, callback) {
    const promise = RestDbApi.deletePlace(placeId).then(() => null);
    this.enqueue(promise, callback);
  }
}
