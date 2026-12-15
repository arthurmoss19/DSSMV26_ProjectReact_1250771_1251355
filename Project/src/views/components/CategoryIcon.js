const ICONS = {
  restaurant: require('../../assets/icons/category_restaurant.png'),
  monument: require('../../assets/icons/category_monument.png'),
  nature: require('../../assets/icons/category_nature.png'),
  lodging: require('../../assets/icons/category_lodging.png'),
  beach: require('../../assets/icons/category_beach.png'),
  museum: require('../../assets/icons/category_museum.png'),
  other: require('../../assets/icons/category_other.png'),
};

export function iconFor(icon) {
  if (!icon) {
    return ICONS.other;
  }
  return ICONS[String(icon).toLowerCase()] || ICONS.other;
}

export default ICONS;
