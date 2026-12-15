import Photo from '../../model/Photo';

const Mapper = {
  applyAddress(place, result) {
    if (!place || !result) {
      return place;
    }
    if (result.address && typeof result.address === 'object') {
      const parts = result.address;
      place.address = result.display_name || Mapper.addressFromParts(parts);
      place.country = parts.country || '';
      place.countryCode = parts.country_code
        ? String(parts.country_code).toUpperCase()
        : '';
      return place;
    }
    place.address = Mapper.address(result);
    place.country = result.country || '';
    place.countryCode = result.country_code || '';
    return place;
  },

  addressFromParts(parts) {
    const values = [
      [parts.road, parts.house_number],
      parts.postcode,
      parts.city || parts.town || parts.village || parts.municipality,
      parts.country,
    ];
    return values
      .map((value) =>
        Array.isArray(value) ? value.filter(Boolean).join(' ') : value,
      )
      .filter(Boolean)
      .join(', ');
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
