import InvalidDataException from '../exceptions/InvalidDataException';

export default class Photo {
  constructor(placeId, mediaId, caption, takenAt) {
    this._id = null;
    this._placeId = null;
    this._mediaId = null;
    this._caption = '';
    this._takenAt = null;

    if (placeId !== undefined && placeId !== null) {
      this.placeId = placeId;
    }
    if (mediaId !== undefined && mediaId !== null) {
      this.mediaId = mediaId;
    }
    if (caption !== undefined && caption !== null) {
      this.caption = caption;
    }
    this._takenAt = takenAt || null;
  }

  static fromJson(json) {
    const photo = new Photo();
    if (!json) {
      return photo;
    }
    photo._id = json._id || json.id || null;
    photo._placeId =
      json.placeId === null || json.placeId === undefined
        ? null
        : String(json.placeId);
    photo._mediaId =
      json.mediaId === null || json.mediaId === undefined
        ? null
        : String(json.mediaId);
    photo._caption =
      json.caption === null || json.caption === undefined
        ? ''
        : String(json.caption);
    photo._takenAt =
      json.takenAt === null || json.takenAt === undefined
        ? null
        : String(json.takenAt);
    return photo;
  }

  get id() {
    return this._id;
  }

  set id(value) {
    this._id = value || null;
  }

  get placeId() {
    return this._placeId;
  }

  set placeId(value) {
    if (value === null || value === undefined || String(value).trim() === '') {
      throw new InvalidDataException('Photo: placeId = NULL');
    }
    this._placeId = String(value);
  }

  get mediaId() {
    return this._mediaId;
  }

  set mediaId(value) {
    if (value === null || value === undefined || String(value).trim() === '') {
      throw new InvalidDataException('Photo: mediaId = NULL');
    }
    this._mediaId = String(value);
  }

  get caption() {
    return this._caption;
  }

  set caption(value) {
    this._caption =
      value === null || value === undefined ? '' : String(value).trim();
  }

  get takenAt() {
    return this._takenAt;
  }

  set takenAt(value) {
    this._takenAt = value || null;
  }

  toJson() {
    const json = {
      placeId: this._placeId,
      mediaId: this._mediaId,
      caption: this._caption,
      takenAt: this._takenAt,
    };
    if (this._id) {
      json._id = this._id;
    }
    return json;
  }

  toString() {
    return 'Photo{' + this._mediaId + '}';
  }
}
