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
      onSuccess: (categories) => {
        const list =
            categories && categories.length > 0
                ? categories
                : CategoryController.defaults();
        this.setState((previous) => ({
          categories: list,
          categoryId: this.resolveCategoryId(previous, list),
        }));
      },
      onError: () => {
        const list = CategoryController.defaults();
        this.setState((previous) => ({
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
      const local = (previous.categories || []).find((c) => c.id === current);
      const match = local ? list.find((c) => c.name === local.name) : null;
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
      onSuccess: (place) => {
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
      onError: (message) => {
        this.setState({loading: false});
        dispatch(showNotice(message));
        dispatch(goBack());
      },
    });
  };

  loadPhotos = () => {
    const {dispatch} = this.props;
    this.photoController.getPhotos(this.placeId, {
      onSuccess: (photos) => this.setState({existingPhotos: photos || []}),
      onError: (message) => dispatch(showNotice(message)),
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
        (position) => {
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
    const selected = categories.find((category) => category.id === categoryId);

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
        onSuccess: (place) =>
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

  addPendingPhotos = (photos) => {
    const {dispatch} = this.props;
    if (!photos || photos.length === 0) {
      return;
    }
    const total = this.state.existingPhotos.length + this.state.pendingPhotos.length;
    if (total + photos.length > MAX_PHOTOS) {
      dispatch(showNotice(Strings.placeFormPhotosLimit));
      return;
    }
    this.setState((previous) => ({
      pendingPhotos: previous.pendingPhotos.concat(photos),
    }));
  };

  requestCameraPermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }
    try {
      const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: Strings.cameraPermissionTitle,
            message: Strings.cameraPermissionMessage,
            buttonPositive: Strings.permissionAllow,
            buttonNegative: Strings.actionCancel,
          },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      return false;
    }
  };

  requestGalleryPermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }
    const permission =
        Platform.Version >= 33
            ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
            : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
    try {
      const granted = await PermissionsAndroid.request(permission, {
        title: Strings.galleryPermissionTitle,
        message: Strings.galleryPermissionMessage,
        buttonPositive: Strings.permissionAllow,
        buttonNegative: Strings.actionCancel,
      });
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      }
      if (
        Platform.Version >= 34 &&
        permission === PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
      ) {
        return PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VISUAL_USER_SELECTED,
        );
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  takePhoto = async () => {
    const {dispatch} = this.props;
    const granted = await this.requestCameraPermission();
    if (!granted) {
      dispatch(showNotice(Strings.cameraPermissionDenied));
      return;
    }
    launchCamera(ImageUtils.pickerOptions(), (response) => {
      if (response.didCancel) {
        return;
      }
      if (response.errorCode) {
        dispatch(
            showNotice(
                response.errorCode === 'camera_unavailable'
                    ? Strings.cameraUnavailable
                    : Strings.cameraPermissionDenied,
            ),
        );
        return;
      }
      this.addPendingPhotos(ImageUtils.fromPickerResponse(response));
    });
  };

  pickPhoto = async () => {
    const {dispatch} = this.props;
    const granted = await this.requestGalleryPermission();
    if (!granted) {
      dispatch(showNotice(Strings.galleryPermissionDenied));
      return;
    }
    launchImageLibrary(ImageUtils.pickerOptions(), (response) => {
      if (response.didCancel) {
        return;
      }
      if (response.errorCode) {
        dispatch(
            showNotice(
                response.errorCode === 'permission'
                    ? Strings.galleryPermissionDenied
                    : Strings.galleryUnavailable,
            ),
        );
        return;
      }
      this.addPendingPhotos(ImageUtils.fromPickerResponse(response));
    });
  };

  confirmDeletePhoto = (photo) => {
    const {dispatch} = this.props;
    Alert.alert(Strings.photoDeleteTitle, Strings.photoDeleteMessage, [
      {text: Strings.actionCancel, style: 'cancel'},
      {
        text: Strings.actionDelete,
        style: 'destructive',
        onPress: () =>
            this.photoController.delete(photo.id, {
              onSuccess: () => this.loadPhotos(),
              onError: (message) => dispatch(showNotice(message)),
            }),
      },
    ]);
  };

  removePendingPhoto = (index) => {
    this.setState((previous) => ({
      pendingPhotos: previous.pendingPhotos.filter((item, position) => position !== index),
    }));
  };

  parseCoordinate(value) {
    const text = String(value).trim();
    if (text === '') {
      return 0;
    }
    const number = Number(text.replace(',', '.'));
    if (Number.isNaN(number)) {
      throw new InvalidDataException('Coordenada inválida "' + value + '"');
    }
    return number;
  }

  save = () => {
    const {dispatch} = this.props;
    const {
      name,
      categoryId,
      rating,
      latitude,
      longitude,
      address,
      country,
      countryCode,
      editingPlace,
    } = this.state;

    if (!categoryId) {
      dispatch(showNotice(Strings.placeFormChooseCategory));
      return;
    }
    if (CategoryController.isLocalId(categoryId)) {
      dispatch(showNotice(Strings.placeFormCategoriesOffline));
      this.loadCategories();
      return;
    }

    try {
      const target = editingPlace || new Place();
      target.tripId = this.tripId;
      target.name = name;
      target.categoryId = categoryId;
      target.rating = Math.max(0.5, rating);
      target.latitude = this.parseCoordinate(latitude);
      target.longitude = this.parseCoordinate(longitude);
      if (!editingPlace || !target.visitedAt) {
        target.visitedAt = DateUtils.today();
      }
      target.address = address;
      target.country = country;
      target.countryCode = countryCode;

      this.setState({loading: true});
      const callback = {
        onSuccess: (place) => this.uploadPendingPhotos(place, 0),
        onError: (message) => {
          this.setState({loading: false});
          dispatch(showNotice(message));
        },
      };

      if (editingPlace) {
        this.placeController.update(target, callback);
      } else {
        this.placeController.createEnriched(target, callback);
      }
    } catch (error) {
      if (error instanceof InvalidDataException) {
        dispatch(showNotice(error.what()));
        return;
      }
      throw error;
    }
  };

  uploadPendingPhotos = (place, index) => {
    const {dispatch} = this.props;
    const pending = this.state.pendingPhotos;

    if (!place || !place.hasId() || index >= pending.length) {
      this.finishWithResult();
      return;
    }

    this.photoController.upload(pending[index], place.id, '', {
      onSuccess: () => this.uploadPendingPhotos(place, index + 1),
      onError: (message) => {
        dispatch(showNotice(message));
        this.uploadPendingPhotos(place, index + 1);
      },
    });
  };

  finishWithResult = () => {
    const {dispatch} = this.props;
    this.setState({loading: false});
    dispatch(showNotice(Strings.actionSaveSuccess));
    dispatch(goBack());
  };

  renderPhotos() {
    const {existingPhotos, pendingPhotos} = this.state;
    const total = existingPhotos.length + pendingPhotos.length;

    return (
        <View>
          <View style={styles.photoRow}>
            {existingPhotos.map((photo) => (
                <View key={photo.id} style={styles.thumbBox}>
                  <Image
                      source={PhotoController.imageSource(
                          PhotoController.mediaUrl(photo),
                      )}
                      style={styles.thumb}
                      resizeMode="cover"
                  />
                  <TouchableOpacity
                      style={styles.thumbDelete}
                      onPress={() => this.confirmDeletePhoto(photo)}
                      accessibilityRole="button"
                      accessibilityLabel={Strings.actionDelete}>
                    <Text style={styles.thumbDeleteText}>×</Text>
                  </TouchableOpacity>
                </View>
            ))}

            {pendingPhotos.map((photo, index) => (
                <View key={photo.uri} style={styles.thumbBox}>
                  <Image source={{uri: photo.uri}} style={styles.thumb} resizeMode="cover" />
                  <TouchableOpacity
                      style={styles.thumbDelete}
                      onPress={() => this.removePendingPhoto(index)}
                      accessibilityRole="button"
                      accessibilityLabel={Strings.actionDelete}>
                    <Text style={styles.thumbDeleteText}>×</Text>
                  </TouchableOpacity>
                </View>
            ))}
          </View>

          <Text style={styles.photoCount}>
            {total === 0 ? '' : total + ' de ' + MAX_PHOTOS + ' fotografias.'}
          </Text>

          <View style={styles.photoButtons}>
            <AppButton
                title={Strings.placeFormTakePhoto}
                variant="secondary"
                onPress={this.takePhoto}
                style={styles.photoButton}
            />
            <AppButton
                title={Strings.placeFormPickPhoto}
                variant="secondary"
                onPress={this.pickPhoto}
                style={styles.photoButton}
            />
          </View>
        </View>
    );
  }

  renderAddress() {
    const country = (this.state.country || '').trim();
    const address = (this.state.address || '').trim();
    if (address === '' && country === '') {
      return Strings.placeFormAddressEmpty;
    }
    if (address === '') {
      return country;
    }
    if (country === '' || address.toLowerCase().includes(country.toLowerCase())) {
      return address;
    }
    return address + ' · ' + country;
  }

  render() {
    const {dispatch} = this.props;
    const {name, categoryId, rating, categories, loading} = this.state;

    return (
        <SafeAreaView style={styles.safe} edges={['bottom']}>
          <AppHeader
              title={
                this.placeId ? Strings.placeFormTitleEdit : Strings.placeFormTitleNew
              }
              onBack={() => dispatch(goBack())}
          />
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <AppTextInput
                label={Strings.placeFormName}
                value={name}
                onChangeText={(value) => this.setState({name: value})}
                editable={!loading}
            />

            <Text style={styles.fieldLabel}>{Strings.placeFormCategory}</Text>
            <View style={styles.chips}>
              {categories.map((category) => (
                  <Chip
                      key={category.id}
                      label={category.name}
                      selected={categoryId === category.id}
                      onPress={() => this.setState({categoryId: category.id})}
                  />
              ))}
            </View>

            <Text style={styles.fieldLabel}>{Strings.placeFormRating}</Text>
            <View style={styles.ratingRow}>
              <RatingStars
                  value={rating}
                  onChange={(value) => this.setState({rating: value})}
                  size={28}
              />
            </View>

            <Text style={styles.section}>{Strings.placeFormSectionLocation}</Text>
            <AppButton
                title={Strings.placeFormGetLocation}
                variant="secondary"
                onPress={this.requestLocation}
                loading={loading}
            />

            <View style={styles.addressBox}>
              <Text style={styles.addressText}>{this.renderAddress()}</Text>
            </View>

            <Text style={styles.section}>{Strings.placeFormSectionPhotos}</Text>
            {this.renderPhotos()}

            <AppButton
                title={Strings.actionSave}
                onPress={this.save}
                loading={loading}
                style={styles.save}
            />
          </ScrollView>
        </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  section: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  fieldLabel: {
    fontSize: FontSize.small,
    color: Colors.textLight,
    marginBottom: Spacing.xs,
    fontWeight: '600',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  addressBox: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  addressText: {
    color: Colors.textLight,
    fontSize: FontSize.small,
  },
  photoRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  thumbBox: {
    width: 80,
    height: 80,
    marginRight: Spacing.sm,
  },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
  },
  thumbDelete: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbDeleteText: {
    color: Colors.white,
    fontSize: 16,
    lineHeight: 18,
  },
  photoCount: {
    color: Colors.textLight,
    fontSize: FontSize.caption,
    marginBottom: Spacing.sm,
  },
  photoButtons: {
    flexDirection: 'row',
  },
  photoButton: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  save: {
    marginTop: Spacing.lg,
  },
});

