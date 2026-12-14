const ICONS = {
  restaurant: '🍽️',
  monument: '🏛️',
  nature: '🌿',
  lodging: '🛏️',
  beach: '🏖️',
  museum: '🖼️',
  other: '📍',
};

export function iconFor(icon) {
  if (!icon) {
    return ICONS.other;
  }
  return ICONS[String(icon).toLowerCase()] || ICONS.other;
}

export default ICONS;
