import InvalidDataException from '../exceptions/InvalidDataException';

export default class Place {
  constructor(tripId, name, latitude, longitude) {
    this._id = null;
    this._tripId = null;
    this._categoryId = null;
    this._name = '';
    this._rating = 0;
    this._latitude = 0;
    this._longitude = 0;
    this._address = '';
    this._country = '';
    this._countryCode = '';
    this._visitedAt = null;

    if (tripId !== undefined && tripId !== null) {
      this.tripId = tripId;
    }
    if (name !== undefined && name !== null) {
      this.name = name;
    }
    if (latitude !== undefined && latitude !== null) {
      this.latitude = latitude;
    }
    if (longitude !== undefined && longitude !== null) {
      this.longitude = longitude;
    }
  }

  static fromJson(json) {
    const place = new Place();
    if (!json) {
      return place;
    }
    place._id = json._id || json.id || null;
    place._tripId =
      json.tripId === null || json.tripId === undefined
        ? null
        : String(json.tripId);
    place._categoryId =
      json.categoryId === null || json.categoryId === undefined
        ? null
        : String(json.categoryId);
    place._name =
      json.name === null || json.name === undefined ? '' : String(json.name);
    place._rating = Number(json.rating) || 0;
    place._latitude = Number(json.latitude) || 0;
    place._longitude = Number(json.longitude) || 0;
    place._address =
      json.address === null || json.address === undefined
        ? ''
        : String(json.address);
    place._country =
      json.country === null || json.country === undefined
        ? ''
        : String(json.country);
    place._countryCode =
      json.countryCode === null || json.countryCode === undefined
        ? ''
        : String(json.countryCode);
    place._visitedAt =
      json.visitedAt === null || json.visitedAt === undefined
        ? null
        : String(json.visitedAt);
    return place;
  }

  get id() {
    return this._id;
  }

  set id(value) {
    this._id = value || null;
  }

  get tripId() {
    return this._tripId;
  }

  set tripId(value) {
    if (value === null || value === undefined || String(value).trim() === '') {
      throw new InvalidDataException('Place: tripId = NULL');
    }
    this._tripId = String(value);
  }

  get categoryId() {
    return this._categoryId;
  }

  set categoryId(value) {
    if (value === null || value === undefined || String(value).trim() === '') {
      throw new InvalidDataException('Place: categoryId = NULL');
    }
    this._categoryId = String(value);
  }

  get name() {
    return this._name;
  }

  set name(value) {
    if (value === null || value === undefined || String(value).trim() === '') {
      throw new InvalidDataException('Place: nome vazio');
    }
    this._name = String(value).trim();
  }

  get rating() {
    return this._rating;
  }

  set rating(value) {
    const rating = Number(value);
    if (Number.isNaN(rating) || rating < 0.5 || rating > 5) {
      throw new InvalidDataException(
        'Place: rating = ' + value + ' (tem de estar entre 0,5 e 5)',
      );
    }
    this._rating = rating;
  }

  get latitude() {
    return this._latitude;
  }

  set latitude(value) {
    const latitude = Number(value);
    if (Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
      throw new InvalidDataException('Place: latitude = ' + value);
    }
    this._latitude = latitude;
  }

  get longitude() {
    return this._longitude;
  }

  set longitude(value) {
    const longitude = Number(value);
    if (Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
      throw new InvalidDataException('Place: longitude = ' + value);
    }
    this._longitude = longitude;
  }

  get address() {
    return this._address || '';
  }

  set address(value) {
    this._address =
      value === null || value === undefined ? '' : String(value).trim();
  }

  get country() {
    return this._country || '';
  }

  set country(value) {
    this._country =
      value === null || value === undefined ? '' : String(value).trim();
  }

  get countryCode() {
    return this._countryCode || '';
  }

  set countryCode(value) {
    this._countryCode =
      value === null || value === undefined ? '' : String(value).trim();
  }

  get visitedAt() {
    return this._visitedAt;
  }

  set visitedAt(value) {
    this._visitedAt = value || null;
  }

  hasId() {
    return this._id !== null && String(this._id).trim() !== '';
  }

  isEnriched() {
    return (
      this.address !== '' || this.countryCode !== '' || this.country !== ''
    );
  }

  toJson() {
    const json = {
      tripId: this._tripId,
      categoryId: this._categoryId,
      name: this._name,
      rating: this._rating,
      latitude: this._latitude,
      longitude: this._longitude,
      address: this._address,
      country: this._country,
      countryCode: this._countryCode,
      visitedAt: this._visitedAt,
    };
    if (this._id) {
      json._id = this._id;
    }
    return json;
  }

  toString() {
    return (
      this._name +
      ' (' +
      Number(this._latitude).toFixed(4) +
      ', ' +
      Number(this._longitude).toFixed(4) +
      ')'
    );
  }
}
