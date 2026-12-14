export const BOOT_FINISHED = 'BOOT_FINISHED';

export const NAVIGATE = 'NAVIGATE';
export const GO_BACK = 'GO_BACK';

export const SET_LOADING = 'SET_LOADING';
export const SHOW_NOTICE = 'SHOW_NOTICE';
export const CLEAR_NOTICE = 'CLEAR_NOTICE';

export const LOGIN_SUCCESS = 'LOGIN_SUCCESS';
export const LOGOUT = 'LOGOUT';

export const TRIPS_LOADED = 'TRIPS_LOADED';
export const TRIP_LOADED = 'TRIP_LOADED';

export const CATEGORIES_LOADED = 'CATEGORIES_LOADED';
export const PLACES_LOADED = 'PLACES_LOADED';

export const bootFinished = (session) => ({
  type: BOOT_FINISHED,
  payload: {session},
});

export const navigate = (name, params = {}) => ({
  type: NAVIGATE,
  payload: {name, params},
});

export const goBack = () => ({
  type: GO_BACK,
});

export const setLoading = (key, value) => ({
  type: SET_LOADING,
  payload: {key, value},
});

export const showNotice = (message) => ({
  type: SHOW_NOTICE,
  payload: {message},
});

export const clearNotice = () => ({
  type: CLEAR_NOTICE,
});

export const loginSuccess = (user) => ({
  type: LOGIN_SUCCESS,
  payload: {user},
});

export const logout = () => ({
  type: LOGOUT,
});

export const tripsLoaded = trips => ({
  type: TRIPS_LOADED,
  payload: {trips},
});

export const tripLoaded = trip => ({
  type: TRIP_LOADED,
  payload: {trip},
});

export const categoriesLoaded = (categories) => ({
  type: CATEGORIES_LOADED,
  payload: {categories},
});

export const placesLoaded = (places) => ({
  type: PLACES_LOADED,
  payload: {places},
});

