import GeoUtils from '../util/GeoUtils';

export default class TripStatistics {
  constructor(places, trip) {
    const list = places || [];
    this._placeCount = list.length;
    this._totalDistanceKm = GeoUtils.totalDistanceKm(list);
    this._dayCount = trip ? trip.durationInDays : 0;

    const countries = new Set();
    let ratingSum = 0;
    let ratingCount = 0;

    list.forEach(place => {
      const code = place.countryCode;
      if (code !== null && code !== undefined && String(code).trim() !== '') {
        countries.add(String(code).trim().toUpperCase());
      }
      if (place.rating > 0) {
        ratingSum += place.rating;
        ratingCount += 1;
      }
    });

    this._countryCount = countries.size;
    this._averageRating = ratingCount === 0 ? 0 : ratingSum / ratingCount;
  }

  get placeCount() {
    return this._placeCount;
  }

  get countryCount() {
    return this._countryCount;
  }

  get totalDistanceKm() {
    return this._totalDistanceKm;
  }

  get averageRating() {
    return this._averageRating;
  }

  get dayCount() {
    return this._dayCount;
  }

  isEmpty() {
    return this._placeCount === 0;
  }
}
