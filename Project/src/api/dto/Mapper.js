import Photo from '../../model/Photo';

const Mapper = {
  applyAddress(place, result) {
    if (!place || !result) {
      return place;
    }
    place.address = Mapper.address(result);
    place.country = result.country || '';
    place.countryCode = result.country_code || '';
    return place;
  },

  address(result) {
    if (!result) {
      return '';
    }
    if (result.label && String(result.label).length > 0) {
      return String(result.label);
    }
    const parts = [];
    if (result.street) {
      parts.push(String(result.street));
    }
    if (result.number) {
      parts.push(String(result.number));
    }
    if (result.locality) {
      parts.push(String(result.locality));
    }
    return parts.join(', ');
  },

  toPhoto(placeId, mediaId, caption, takenAt) {
    return new Photo(placeId, mediaId, caption, takenAt);
  },
};

export default Mapper;
