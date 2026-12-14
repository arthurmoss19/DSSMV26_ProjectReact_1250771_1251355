import React, {Component} from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import AppHeader from '../components/AppHeader';
import AppTextInput from '../components/AppTextInput';
import Chip from '../components/Chip';
import EmptyState from '../components/EmptyState';
import MapPreview from '../components/MapPreview';
import PlaceListItem from '../components/PlaceListItem';
import TabBar from '../components/TabBar';
import PlaceController from '../../controllers/PlaceController';
import CategoryController from '../../controllers/CategoryController';
import TripController from '../../controllers/TripController';
import TripStatistics from '../../model/TripStatistics';
import GeoUtils from '../../util/GeoUtils';
import Strings from '../../util/Strings';
import {Colors, FontSize, Radius, Spacing} from '../../util/Theme';
import Routes from '../../navigation/Routes';
import {
  categoriesLoaded,
  goBack,
  navigate,
  placesLoaded,
  setLoading,
  showNotice,
  tripLoaded,
} from '../../flux/Actions';

export default class TripDetailScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 0,
      search: '',
      categoryId: null,
    };
    this.tripController = new TripController();
    this.placeController = new PlaceController();
    this.categoryController = new CategoryController();
  }

  get tripId() {
    const {route} = this.props.state;
    return route.params ? route.params.tripId : null;
  }

  componentDidMount() {
    this.loadTrip();
    this.loadCategories();
    this.loadPlaces();
  }

  loadTrip = () => {
    const {dispatch} = this.props;
    dispatch(setLoading('trip', true));
    this.tripController.getTrip(this.tripId, {
      onSuccess: (trip) => {
        dispatch(setLoading('trip', false));
        if (!trip) {
          dispatch(goBack());
          return;
        }
        dispatch(tripLoaded(trip));
      },
      onError: (message) => {
        dispatch(setLoading('trip', false));
        dispatch(showNotice(message));
        dispatch(goBack());
      },
    });
  };

  loadCategories = () => {
    const {dispatch} = this.props;
    this.categoryController.getAll({
      onSuccess: (categories) => {
        const list =
          categories && categories.length > 0
            ? categories
            : CategoryController.defaults();
        dispatch(categoriesLoaded(list));
      },
      onError: () => dispatch(categoriesLoaded(CategoryController.defaults())),
    });
  };

  loadPlaces = () => {
    const {dispatch} = this.props;
    dispatch(setLoading('places', true));
    this.placeController.getPlaces(this.tripId, {
      onSuccess: (places) => {
        dispatch(placesLoaded(places || []));
        dispatch(setLoading('places', false));
      },
      onError: (message) => {
        dispatch(setLoading('places', false));
        dispatch(showNotice(message));
      },
    });
  };

  isOwner = () => {
    const {state} = this.props;
    const trip = state.trip;
    return !!trip && trip.ownerId === state.session.userId;
  };

  onMenu = () => {
    const {state, dispatch} = this.props;
    if (!this.isOwner()) {
      dispatch(showNotice(Strings.tripsOwnerOnly));
      return;
    }
    Alert.alert(state.trip ? state.trip.title : Strings.tripDetailDefaultTitle, undefined, [
      {
        text: Strings.actionEdit,
        onPress: () => dispatch(navigate(Routes.TRIP_FORM, {tripId: this.tripId})),
      },
      {text: Strings.actionDelete, style: 'destructive', onPress: this.confirmDelete},
      {text: Strings.actionCancel, style: 'cancel'},
    ]);
  };

  confirmDelete = () => {
    const {state, dispatch} = this.props;
    Alert.alert(
      Strings.tripsDeleteTitle,
      Strings.tripsDeleteMessage.replace(
        '%s',
        state.trip ? state.trip.title : '',
      ),
      [
        {text: Strings.actionCancel, style: 'cancel'},
        {
          text: Strings.actionDelete,
          style: 'destructive',
          onPress: () =>
            this.tripController.delete(this.tripId, {
              onSuccess: () => {
                dispatch(showNotice(Strings.tripsDeleted));
                dispatch(goBack());
              },
              onError: (message) => dispatch(showNotice(message)),
            }),
        },
      ],
    );
  };

  confirmDeletePlace = (place) => {
    const {dispatch} = this.props;
    Alert.alert(Strings.actionDelete, Strings.placeDeleteMessage, [
      {text: Strings.actionCancel, style: 'cancel'},
      {
        text: Strings.actionDelete,
        style: 'destructive',
        onPress: () =>
          this.placeController.delete(place.id, {
            onSuccess: () => {
              dispatch(showNotice(Strings.placesDeleted));
              this.loadPlaces();
            },
            onError: (message) => dispatch(showNotice(message)),
          }),
      },
    ]);
  };

  onPlaceLongPress = (place) => {
    const {dispatch} = this.props;
    Alert.alert(place.name, undefined, [
      {
        text: Strings.actionEdit,
        onPress: () =>
          dispatch(
            navigate(Routes.PLACE_FORM, {tripId: this.tripId, placeId: place.id}),
          ),
      },
      {
        text: Strings.actionDelete,
        style: 'destructive',
        onPress: () => this.confirmDeletePlace(place),
      },
      {text: Strings.actionCancel, style: 'cancel'},
    ]);
  };

  filteredPlaces() {
    const {state} = this.props;
    const query = this.state.search.trim().toLowerCase();
    return (state.places || []).filter((place) => {
      const matchesName = query === '' || place.name.toLowerCase().includes(query);
      const matchesCategory =
        !this.state.categoryId || place.categoryId === this.state.categoryId;
      return matchesName && matchesCategory;
    });
  }

  categoryOf(place) {
    const {state} = this.props;
    return (state.categories || []).find(
      (category) => category.id === place.categoryId,
    );
  }

  renderPlaces() {
    const {state, dispatch} = this.props;
    const places = this.filteredPlaces();
    const categories = state.categories || [];

    return (
      <View style={styles.flex}>
        <View style={styles.filters}>
          <AppTextInput
            value={this.state.search}
            onChangeText={(value) => this.setState({search: value})}
            placeholder={Strings.placesSearchHint}
            style={styles.search}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Chip
              label={Strings.placesFilterAll}
              selected={this.state.categoryId === null}
              onPress={() => this.setState({categoryId: null})}
            />
            {categories.map((category) => (
              <Chip
                key={category.id}
                label={category.name}
                selected={this.state.categoryId === category.id}
                onPress={() =>
                  this.setState({
                    categoryId:
                      this.state.categoryId === category.id ? null : category.id,
                  })
                }
              />
            ))}
          </ScrollView>
        </View>

        <FlatList
          data={places}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={
            places.length === 0 ? styles.listEmpty : styles.list
          }
          ListEmptyComponent={
            state.loading.places ? null : (
              <EmptyState icon="📍" message={Strings.placesEmpty} />
            )
          }
          renderItem={({item}) => (
            <PlaceListItem
              place={item}
              category={this.categoryOf(item)}
              onPress={() =>
                dispatch(navigate(Routes.PLACE_DETAIL, {placeId: item.id}))
              }
              onLongPress={() => this.onPlaceLongPress(item)}
            />
          )}
        />

        <View style={styles.footer}>
          <AppButton
            title={Strings.placesAdd}
            icon="＋"
            onPress={() =>
              dispatch(navigate(Routes.PLACE_FORM, {tripId: this.tripId}))
            }
          />
        </View>
      </View>
    );
  }

  renderMap() {
    const {state, dispatch} = this.props;
    const places = state.places || [];
    return (
      <View style={styles.mapWrapper}>
        {places.length === 0 ? (
          <EmptyState icon="🗺️" message={Strings.mapEmptyMessage} />
        ) : (
          <MapPreview
            places={places}
            onPressPlace={(place) =>
              dispatch(navigate(Routes.PLACE_DETAIL, {placeId: place.id}))
            }
          />
        )}
      </View>
    );
  }

  renderStats() {
    const {state} = this.props;
    const statistics = new TripStatistics(state.places || [], state.trip);
    const cards = [
      {label: Strings.statsPlaces, value: String(statistics.placeCount)},
      {label: Strings.statsCountries, value: String(statistics.countryCount)},
      {
        label: Strings.statsDistance,
        value: GeoUtils.formatDistance(statistics.totalDistanceKm),
      },
      {
        label: Strings.statsRating,
        value: statistics.averageRating.toFixed(1).replace('.', ','),
      },
      {label: Strings.statsDays, value: String(statistics.dayCount)},
    ];

    return (
      <ScrollView contentContainerStyle={styles.scroll}>
        {statistics.isEmpty() ? (
          <EmptyState icon="📊" message={Strings.mapEmptyMessage} />
        ) : null}
        <View style={styles.statsGrid}>
          {cards.map((card) => (
            <View key={card.label} style={styles.statCard}>
              <Text style={styles.statValue}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  }

  render() {
    const {state, dispatch} = this.props;
    const trip = state.trip;
    const tabs = [Strings.tabPlaces, Strings.tabMap, Strings.tabStats];

    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <AppHeader
          title={trip ? trip.title : Strings.tripDetailDefaultTitle}
          subtitle={trip ? Strings.appName : undefined}
          onBack={() => dispatch(goBack())}
          right={
            this.isOwner() ? (
              <TouchableOpacity
                onPress={this.onMenu}
                style={styles.menuButton}
                accessibilityRole="button"
                accessibilityLabel="Opções">
                <Text style={styles.menuIcon}>⋮</Text>
              </TouchableOpacity>
            ) : null
          }
        />

        <TabBar
          tabs={tabs}
          activeIndex={this.state.tab}
          onChange={(tab) => this.setState({tab})}
        />

        <View style={styles.flex}>
          {this.state.tab === 0 ? this.renderPlaces() : null}
          {this.state.tab === 1 ? this.renderMap() : null}
          {this.state.tab === 2 ? this.renderStats() : null}
        </View>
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
  filters: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  search: {
    marginBottom: Spacing.sm,
  },
  list: {
    padding: Spacing.md,
  },
  listEmpty: {
    flexGrow: 1,
  },
  footer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
    backgroundColor: Colors.white,
  },
  mapWrapper: {
    flex: 1,
    padding: Spacing.md,
  },
  scroll: {
    padding: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: FontSize.heading,
    fontWeight: '700',
    color: Colors.primary,
  },
  statLabel: {
    marginTop: Spacing.xs,
    fontSize: FontSize.caption,
    color: Colors.textLight,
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
