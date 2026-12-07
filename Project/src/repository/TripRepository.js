import BaseRepository from './BaseRepository';
import RestDbApi from '../api/RestDbApi';
import Trip from '../model/Trip';

function inSequence(list, fn) {
  return (list || []).reduce(
    (previous, item) => previous.then(() => fn(item)),
    Promise.resolve(),
  );
}

export default class TripRepository extends BaseRepository {
  getTrips(ownerId, callback) {
    const promise = RestDbApi.getTrips(
      this.filter('ownerId', ownerId),
      this.orderBy('startDate', false),
    ).then(list => (list || []).map(Trip.fromJson));
    this.enqueue(promise, callback);
  }

  getTrip(tripId, callback) {
    const promise = RestDbApi.getTrip(tripId).then(Trip.fromJson);
    this.enqueue(promise, callback);
  }

  create(trip, callback) {
    const promise = RestDbApi.createTrip(trip).then(Trip.fromJson);
    this.enqueue(promise, callback);
  }

  update(trip, callback) {
    const promise = RestDbApi.updateTrip(trip.id, trip).then(Trip.fromJson);
    this.enqueue(promise, callback);
  }
  
  delete(tripId, callback) {
    const promise = RestDbApi.getPlaces(this.filter('tripId', tripId), null)
      .then(places =>
        inSequence(places, place =>
          RestDbApi.getPhotos(this.filter('placeId', place._id), null)
            .then(photos =>
              inSequence(photos, photo => RestDbApi.deletePhoto(photo._id)),
            )
            .then(() => RestDbApi.deletePlace(place._id)),
        ),
      )
      .then(() => RestDbApi.deleteTrip(tripId))
      .then(() => null);
    this.enqueue(promise, callback);
  }
}
