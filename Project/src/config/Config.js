const Config = {
  RESTDB_URL: 'https://triptrail-156e.restdb.io/',
  RESTDB_KEY: 'ae1877334e88aac379363f51f3e22e5872e75',
  IMGBB_KEY: 'X',
  POSITIONSTACK_KEY: 'X',
};

export function isKeyMissing(key) {
  if (key === null || key === undefined) {
    return true;
  }
  const value = String(key).trim();
  return value === '' || value.toUpperCase() === 'X';
}

export default Config;
