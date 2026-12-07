import InvalidDataException from '../exceptions/InvalidDataException';
import DateUtils from '../util/DateUtils';

export default class Trip {
  constructor(title, description, startDate, endDate, ownerId) {
    this._id = null;
    this._title = '';
    this._description = '';
    this._startDate = null;
    this._endDate = null;
    this._ownerId = null;

    if (title !== undefined && title !== null) {
      this.title = title;
    }
    if (description !== undefined && description !== null) {
      this.description = description;
    }
    if (startDate !== undefined && startDate !== null) {
      this.startDate = startDate;
    }
    if (endDate !== undefined && endDate !== null) {
      this.endDate = endDate;
    }
    if (ownerId !== undefined && ownerId !== null) {
      this.ownerId = ownerId;
    }
  }

  static fromJson(json) {
    const trip = new Trip();
    if (!json) {
      return trip;
    }
    trip._id = json._id || json.id || null;
    trip._title =
      json.title === null || json.title === undefined ? '' : String(json.title);
    trip._description =
      json.description === null || json.description === undefined
        ? ''
        : String(json.description);
    trip._startDate =
      json.startDate === null || json.startDate === undefined
        ? null
        : String(json.startDate);
    trip._endDate =
      json.endDate === null || json.endDate === undefined
        ? null
        : String(json.endDate);
    trip._ownerId =
      json.ownerId === null || json.ownerId === undefined
        ? null
        : String(json.ownerId);
    return trip;
  }

  get id() {
    return this._id;
  }

  set id(value) {
    this._id = value || null;
  }

  get title() {
    return this._title;
  }

  set title(value) {
    if (
      value === null ||
      value === undefined ||
      String(value).trim().length < 3
    ) {
      throw new InvalidDataException('Trip: título inválido "' + value + '"');
    }
    this._title = String(value).trim();
  }

  get description() {
    return this._description;
  }

  set description(value) {
    this._description =
      value === null || value === undefined ? '' : String(value).trim();
  }

  get startDate() {
    return this._startDate;
  }

  set startDate(value) {
    if (!DateUtils.isValidDate(value)) {
      throw new InvalidDataException(
        'Trip: data de início inválida "' + value + '"',
      );
    }
    const previous = this._startDate;
    this._startDate = value;
    try {
      if (this._endDate !== null) {
        this.checkRange();
      }
    } catch (error) {
      this._startDate = previous;
      throw error;
    }
  }

  get endDate() {
    return this._endDate;
  }

  set endDate(value) {
    if (!DateUtils.isValidDate(value)) {
      throw new InvalidDataException(
        'Trip: data de fim inválida "' + value + '"',
      );
    }
    const previous = this._endDate;
    this._endDate = value;
    try {
      this.checkRange();
    } catch (error) {
      this._endDate = previous;
      throw error;
    }
  }

  checkRange() {
    if (this._startDate === null || this._endDate === null) {
      return;
    }
    if (!DateUtils.isRangeValid(this._startDate, this._endDate)) {
      throw new InvalidDataException(
        'Trip: a data de fim (' +
          this._endDate +
          ') é anterior à data de início (' +
          this._startDate +
          ')',
      );
    }
  }

  get ownerId() {
    return this._ownerId;
  }

  set ownerId(value) {
    if (value === null || value === undefined || String(value).trim() === '') {
      throw new InvalidDataException('Trip: ownerId = NULL');
    }
    this._ownerId = String(value);
  }

  hasId() {
    return this._id !== null && String(this._id).trim() !== '';
  }

  get durationInDays() {
    const days = DateUtils.daysBetween(this._startDate, this._endDate);
    return Math.max(1, days + 1);
  }

  copy() {
    const trip = new Trip();
    trip._id = this._id;
    trip._title = this._title;
    trip._description = this._description;
    trip._startDate = this._startDate;
    trip._endDate = this._endDate;
    trip._ownerId = this._ownerId;
    return trip;
  }

  toJson() {
    const json = {
      title: this._title,
      description: this._description,
      startDate: this._startDate,
      endDate: this._endDate,
      ownerId: this._ownerId,
    };
    if (this._id) {
      json._id = this._id;
    }
    return json;
  }

  toString() {
    return this._title + ' (' + this._startDate + ' -> ' + this._endDate + ')';
  }
}
