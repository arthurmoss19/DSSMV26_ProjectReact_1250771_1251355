import {
  BOOT_FINISHED,
  NAVIGATE,
  GO_BACK,
  SET_LOADING,
  SHOW_NOTICE,
  CLEAR_NOTICE,
  LOGIN_SUCCESS,
  LOGOUT,
  TRIPS_LOADED,
  TRIP_LOADED,
  CATEGORIES_LOADED,
  PLACES_LOADED,
} from './Actions';
import Routes from '../navigation/Routes';

export const initialState = {
  booting: true,
  session: {
    userId: null,
    userName: '',
    userEmail: '',
  },
  route: {
    name: Routes.LOGIN,
    params: {},
  },
  history: [],
  loading: {
    trips: false,
    trip: false,
    places: false,
    form: false,
  },
  notice: null,
  trips: [],
  trip: null,
  categories: [],
  places: [],
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_LOADING: {
      const {key, value} = action.payload;
      return {
        ...state,
        loading: {
          ...state.loading,
          [key]: value,
        },
      };
    }

    case SHOW_NOTICE:
      return {
        ...state,
        notice: {message: action.payload.message},
      };

    case CLEAR_NOTICE:
      return {
        ...state,
        notice: null,
      };

    case NAVIGATE: {
      const route = {
        name: action.payload.name,
        params: action.payload.params || {},
      };
      return {
        ...state,
        route,
        history: [...state.history, state.route],
      };
    }

    case GO_BACK: {
      if (state.history.length === 0) {
        return state;
      }
      const history = state.history.slice(0, state.history.length - 1);
      return {
        ...state,
        route: state.history[state.history.length - 1],
        history,
      };
    }

    case BOOT_FINISHED: {
      const session = action.payload.session || initialState.session;
      return {
        ...state,
        booting: false,
        session,
        route: {
          name: session.userId ? Routes.TRIP_LIST : Routes.LOGIN,
          params: {},
        },
        history: [],
      };
    }

    case LOGIN_SUCCESS: {
      const user = action.payload.user;
      return {
        ...state,
        session: {
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
        },
        route: {name: Routes.TRIP_LIST, params: {}},
        history: [],
        notice: null,
      };
    }

    case LOGOUT:
      return {
        ...initialState,
        booting: false,
        session: {...initialState.session},
        route: {name: Routes.LOGIN, params: {}},
      };

    case TRIPS_LOADED:
      return {
        ...state,
        trips: action.payload.trips || [],
      };

    case TRIP_LOADED:
      return {
        ...state,
        trip: action.payload.trip || null,
      };
      // @section: locais
    case CATEGORIES_LOADED:
      return {
        ...state,
        categories: action.payload.categories || [],
      };

    case PLACES_LOADED:
      return {
        ...state,
        places: action.payload.places || [],
      };
    default:
      return state;
  }
};
export default reducer;
