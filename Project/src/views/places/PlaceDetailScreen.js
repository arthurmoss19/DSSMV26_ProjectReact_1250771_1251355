import React, {Component} from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import AppHeader from '../components/AppHeader';
import RatingStars from '../components/RatingStars';
import CategoryController from '../../controllers/CategoryController';
import PhotoController from '../../controllers/PhotoController';
import PlaceController from '../../controllers/PlaceController';
import Strings from '../../util/Strings';
import {Colors, FontSize, Radius, Spacing} from '../../util/Theme';
import Routes from '../../navigation/Routes';
import {goBack, navigate, showNotice} from '../../flux/Actions';

export default class PlaceDetailScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      place: null,
      categories: [],
      photos: [],
      loading: true,
    };
    this.placeController = new PlaceController();
    this.photoController = new PhotoController();
    this.categoryController = new CategoryController();
  }

  get placeId() {
    const {route} = this.props.state;
    return route.params ? route.params.placeId : null;
  }

  componentDidMount() {
    this.loadCategories();
    this.loadPlace();
  }

  loadCategories = () => {
    this.categoryController.getAll({
      onSuccess: categories => {
        this.setState({
          categories:
            categories && categories.length > 0
              ? categories
              : CategoryController.defaults(),
        });
      },
      onError: () => this.setState({categories: CategoryController.defaults()}),
    });
  };

  loadPlace = () => {
    const {dispatch} = this.props;
    this.placeController.getPlace(this.placeId, {
      onSuccess: place => {
        if (!place) {
          dispatch(goBack());
          return;
        }
        this.setState({place, loading: false});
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
      onSuccess: photos => this.setState({photos: photos || []}),
      onError: message => dispatch(showNotice(message)),
    });
  };

  categoryName() {
    const {place, categories} = this.state;
    if (!place) {
      return '';
    }
    const category = categories.find(item => item.id === place.categoryId);
    return category ? category.name : place.categoryId;
  }

  onMenu = () => {
    const {dispatch} = this.props;
    const {place} = this.state;
    if (!place) {
      return;
    }
    Alert.alert(place.name, undefined, [
      {
        text: Strings.actionEdit,
        onPress: () =>
          dispatch(
            navigate(Routes.PLACE_FORM, {
              tripId: place.tripId,
              placeId: place.id,
            }),
          ),
      },
      {
        text: Strings.actionDelete,
        style: 'destructive',
        onPress: this.confirmDelete,
      },
      {text: Strings.actionCancel, style: 'cancel'},
    ]);
  };

  confirmDelete = () => {
    const {dispatch} = this.props;
    Alert.alert(Strings.actionDelete, Strings.placeDeleteMessage, [
      {text: Strings.actionCancel, style: 'cancel'},
      {
        text: Strings.actionDelete,
        style: 'destructive',
        onPress: () =>
          this.placeController.delete(this.placeId, {
            onSuccess: () => {
              dispatch(showNotice(Strings.placesDeleted));
              dispatch(goBack());
            },
            onError: message => dispatch(showNotice(message)),
          }),
      },
    ]);
  };

  renderGallery() {
    const {photos} = this.state;
    if (photos.length === 0) {
      return (
        <Text style={styles.photosEmpty}>{Strings.placeDetailPhotosEmpty}</Text>
      );
    }
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {photos.map(photo => (
          <Image
            key={photo.id}
            source={{uri: PhotoController.mediaUrl(photo)}}
            style={styles.galleryImage}
            resizeMode="cover"
          />
        ))}
      </ScrollView>
    );
  }

  render() {
    const {dispatch} = this.props;
    const {place, photos, loading} = this.state;
    const firstPhoto =
      photos.length > 0 ? PhotoController.mediaUrl(photos[0]) : null;

    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <AppHeader
          title={place ? place.name : Strings.placeDetailTitle}
          onBack={() => dispatch(goBack())}
          right={
            <TouchableOpacity
              onPress={this.onMenu}
              style={styles.menuButton}
              accessibilityRole="button"
              accessibilityLabel="Opções">
              <Text style={styles.menuIcon}>⋮</Text>
            </TouchableOpacity>
          }
        />

        {loading || !place ? (
          <View style={styles.flex} />
        ) : (
          <ScrollView contentContainerStyle={styles.scroll}>
            <View style={styles.hero}>
              {firstPhoto ? (
                <Image source={{uri: firstPhoto}} style={styles.heroImage} />
              ) : (
                <View style={styles.heroPlaceholder}>
                  <Text style={styles.heroIcon}>🖼️</Text>
                  <Text style={styles.heroText}>
                    {Strings.placeDetailPhotoPlaceholder}
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.name}>{place.name}</Text>
            <Text style={styles.category}>{this.categoryName()}</Text>
            <View style={styles.rating}>
              <RatingStars value={place.rating} size={22} />
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>📍</Text>
              <Text style={styles.infoText}>
                {place.address ? place.address : Strings.placeNoAddress}
              </Text>
            </View>
            {place.country ? (
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>🌍</Text>
                <Text style={styles.infoText}>{place.country}</Text>
              </View>
            ) : null}

            <Text style={styles.section}>{Strings.placeDetailPhotosTitle}</Text>
            {this.renderGallery()}
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    padding: Spacing.md,
  },
  hero: {
    width: '100%',
    height: 220,
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  heroIcon: {
    fontSize: 42,
    opacity: 0.5,
    marginBottom: Spacing.sm,
  },
  heroText: {
    color: Colors.textLight,
    fontSize: FontSize.small,
    textAlign: 'center',
  },
  name: {
    fontSize: FontSize.heading,
    fontWeight: '700',
    color: Colors.text,
  },
  category: {
    fontSize: FontSize.small,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  rating: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  infoIcon: {
    fontSize: FontSize.body,
    marginRight: Spacing.sm,
  },
  infoText: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.body,
  },
  section: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.text,
  },
  photosEmpty: {
    color: Colors.textLight,
    fontSize: FontSize.small,
  },
  galleryImage: {
    width: 160,
    height: 120,
    borderRadius: Radius.sm,
    marginRight: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  menuButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: {
    color: Colors.white,
    fontSize: 24,
    lineHeight: 26,
  },
});
