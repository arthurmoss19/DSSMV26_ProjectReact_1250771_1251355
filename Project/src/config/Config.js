const Config = {
  RESTDB_URL: 'https://triptrail-156e.restdb.io/',
  RESTDB_KEY: 'ae1877334e88aac379363f51f3e22e5872e75',
  IMGBB_KEY: 'f286a4fb222989ebdde52d6cc70d993e',
  POSITIONSTACK_KEY: '8fe4312226263d6e169f209c77e37809',
};

export function isKeyMissing(key) {
  if (key === null || key === undefined) {
    return true;
  }
  const value = String(key).trim();
  return value === '' || value.toUpperCase() === 'X';
}

export default Config;
