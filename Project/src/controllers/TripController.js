import TripRepository from '../repository/TripRepository';

export default class TripController {
  constructor() {
    this.trips = new TripRepository();
  }

  getTrips(ownerId, callback) {
    this.trips.getTrips(ownerId, callback);
  }

  getTrip(tripId, callback) {
    this.trips.getTrip(tripId, callback);
  }

  delete(tripId, callback) {
    this.trips.delete(tripId, callback);
  }

  save(trip, callback) {
    if (trip.hasId()) {
      this.trips.update(trip, callback);
    } else {
      this.trips.create(trip, callback);
    }
  }
}
