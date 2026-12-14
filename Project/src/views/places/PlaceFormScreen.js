import React, {Component} from 'react';
import {
  Alert,
  Image,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import AppButton from '../components/AppButton';
import AppHeader from '../components/AppHeader';
import AppTextInput from '../components/AppTextInput';
import Chip from '../components/Chip';
import RatingStars from '../components/RatingStars';
import CategoryController from '../../controllers/CategoryController';
import PhotoController from '../../controllers/PhotoController';
import PlaceController from '../../controllers/PlaceController';
import InvalidDataException from '../../exceptions/InvalidDataException';
import Place from '../../model/Place';
import DateUtils from '../../util/DateUtils';
import ImageUtils, {MAX_PHOTOS} from '../../util/ImageUtils';
import Strings from '../../util/Strings';
import {Colors, FontSize, Radius, Spacing} from '../../util/Theme';
import {goBack, showNotice} from '../../flux/Actions';

export default class PlaceFormScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      name: '',
      categoryId: null,
      rating: 3,
      latitude: '',
      longitude: '',
      address: '',
      country: '',
      countryCode: '',
      categories: [],
      existingPhotos: [],
      pendingPhotos: [],
      editingPlace: null,
      loading: false,
    };
    this.placeController = new PlaceController();
    this.photoController = new PhotoController();
    this.categoryController = new CategoryController();
  }

  get tripId() {
    const {route} = this.props.state;
    return route.params ? route.params.tripId : null;
  }

  get placeId() {
    const {route} = this.props.state;
    return route.params ? route.params.placeId : null;
  }

  componentDidMount() {
    this.loadCategories();
    if (this.placeId) {
      this.loadPlace();
    }
  }

  loadCategories = () => {
    this.categoryController.getAll({
      onSuccess: categories => {
        const list =
          categories && categories.length > 0
            ? categories
            : CategoryController.defaults();
        this.setState(previous => ({
          categories: list,
          categoryId: this.resolveCategoryId(previous, list),
        }));
      },
      onError: () => {
        const list = CategoryController.defaults();
        this.setState(previous => ({
          categories: list,
          categoryId: previous.categoryId || (list[0] ? list[0].id : null),
        }));
      },
    });
  };

  resolveCategoryId = (previous, list) => {
    const current = previous.categoryId;
    if (current && !CategoryController.isLocalId(current)) {
      return current;
    }
    if (current) {
      const local = (previous.categories || []).find(c => c.id === current);
      const match = local ? list.find(c => c.name === local.name) : null;
      if (match) {
        return match.id;
      }
    }
    return list[0] ? list[0].id : null;
  };

  loadPlace = () => {
    const {dispatch} = this.props;
    this.setState({loading: true});
    this.placeController.getPlace(this.placeId, {
      onSuccess: place => {
        if (!place) {
          dispatch(goBack());
          return;
        }
        this.setState({
          loading: false,
          editingPlace: place,
          name: place.name,
          categoryId: place.categoryId,
          rating: place.rating,
          latitude: String(place.latitude),
          longitude: String(place.longitude),
          address: place.address,
          country: place.country,
          countryCode: place.countryCode,
        });
        this.loadPhotos();
      },
      onError: message => {
        this.setState({loading: false});
        dispatch(showNotice(message));
        dispatch(goBack());
      },
    });
  };

  loadPhotos = () => {
    const {dispatch} = this.props;
    this.photoController.getPhotos(this.placeId, {
      onSuccess: photos => this.setState({existingPhotos: photos || []}),
      onError: message => dispatch(showNotice(message)),
    });
  };

  requestLocation = async () => {
    const {dispatch} = this.props;
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          dispatch(showNotice(Strings.locationPermissionDenied));
          return;
        }
      } catch (error) {
        dispatch(showNotice(Strings.locationPermissionDenied));
        return;
      }
    }

    this.setState({loading: true});
    Geolocation.getCurrentPosition(
      position => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        this.setState({
          loading: false,
          latitude: String(latitude),
          longitude: String(longitude),
        });
        this.enrich(latitude, longitude);
      },
      () => {
        this.setState({loading: false});
        dispatch(showNotice(Strings.locationUnavailable));
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  };

  enrich = (latitude, longitude) => {
    const {dispatch} = this.props;
    const {categoryId, categories, name, rating} = this.state;
    const selected = categories.find(category => category.id === categoryId);

    try {
      const transient = new Place(
        this.tripId,
        name.trim() === '' ? 'Local' : name,
        latitude,
        longitude,
      );
      transient.categoryId = selected
        ? selected.id
        : CategoryController.defaults()[0].id;
      transient.rating = Math.max(0.5, rating);

      this.placeController.enrich(transient, {
        onSuccess: place =>
          this.setState({
            address: place.address,
            country: place.country,
            countryCode: place.countryCode,
          }),
        onError: () => null,
      });
    } catch (error) {
      if (error instanceof InvalidDataException) {
        dispatch(showNotice(error.what()));
      }
    }
  };
}
