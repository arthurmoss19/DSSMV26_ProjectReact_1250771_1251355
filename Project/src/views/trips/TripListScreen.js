import React, {Component} from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import TripListItem from '../components/TripListItem';
import TripController from '../../controllers/TripController';
import SessionManager from '../../util/SessionManager';
import Strings from '../../util/Strings';
import {Colors, FontSize, Spacing} from '../../util/Theme';
import Routes from '../../navigation/Routes';
import {
  logout,
  navigate,
  setLoading,
  showNotice,
  tripsLoaded,
} from '../../flux/Actions';

export default class TripListScreen extends Component {
  constructor(props) {
    super(props);
    this.tripController = new TripController();
  }

  componentDidMount() {
    const {state, dispatch} = this.props;
    if (!state.session.userId) {
      dispatch(navigate(Routes.LOGIN));
      return;
    }
    this.loadTrips();
  }

  loadTrips = () => {
    const {state, dispatch} = this.props;
    dispatch(setLoading('trips', true));
    this.tripController.getTrips(state.session.userId, {
      onSuccess: (trips) => {
        dispatch(tripsLoaded(trips || []));
        dispatch(setLoading('trips', false));
      },
      onError: (message) => {
        dispatch(setLoading('trips', false));
        dispatch(showNotice(message));
      },
    });
  };

  isOwner = (trip) => {
    const {state} = this.props;
    return trip && trip.ownerId === state.session.userId;
  };

  onTripLongPress = (trip) => {
    const {dispatch} = this.props;
    if (!this.isOwner(trip)) {
      dispatch(showNotice(Strings.tripsOwnerOnly));
      return;
    }
    Alert.alert(trip.title, undefined, [
      {
        text: Strings.actionEdit,
        onPress: () => dispatch(navigate(Routes.TRIP_FORM, {tripId: trip.id})),
      },
      {
        text: Strings.actionDelete,
        style: 'destructive',
        onPress: () => this.confirmDelete(trip),
      },
      {text: Strings.actionCancel, style: 'cancel'},
    ]);
  };

  confirmDelete = (trip) => {
    const {dispatch} = this.props;
    Alert.alert(
      Strings.tripsDeleteTitle,
      Strings.tripsDeleteMessage.replace('%s', trip.title),
      [
        {text: Strings.actionCancel, style: 'cancel'},
        {
          text: Strings.actionDelete,
          style: 'destructive',
          onPress: () => {
            dispatch(setLoading('trips', true));
            this.tripController.delete(trip.id, {
              onSuccess: () => {
                dispatch(showNotice(Strings.tripsDeleted));
                this.loadTrips();
              },
              onError: (message) => {
                dispatch(setLoading('trips', false));
                dispatch(showNotice(message));
              },
            });
          },
        },
      ],
    );
  };

  doLogout = async () => {
    const {dispatch} = this.props;
    await SessionManager.clear();
    dispatch(logout());
  };

  render() {
    const {state, dispatch} = this.props;
    const trips = state.trips || [];

    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <AppHeader
          title={Strings.appName}
          subtitle={state.session.userName}
          right={
            <TouchableOpacity onPress={this.doLogout} style={styles.logout}>
              <Text style={styles.logoutText}>{Strings.tripsMenuLogout}</Text>
            </TouchableOpacity>
          }
        />

        <View style={styles.body}>
          <FlatList
            data={trips}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={
              trips.length === 0 ? styles.listEmpty : styles.list
            }
            refreshing={state.loading.trips}
            onRefresh={this.loadTrips}
            ListEmptyComponent={
              state.loading.trips ? null : (
                <EmptyState icon="🧳" message={Strings.tripsEmpty} />
              )
            }
            renderItem={({item}) => (
              <TripListItem
                trip={item}
                onPress={() =>
                  dispatch(navigate(Routes.TRIP_DETAIL, {tripId: item.id}))
                }
                onLongPress={() => this.onTripLongPress(item)}
              />
            )}
          />
        </View>

        <View style={styles.footer}>
          <AppButton
            title={Strings.tripsNew}
            icon="＋"
            onPress={() => dispatch(navigate(Routes.TRIP_FORM, {}))}
          />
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
  body: {
    flex: 1,
  },
  list: {
    padding: Spacing.md,
  },
  listEmpty: {
    flexGrow: 1,
    padding: Spacing.md,
  },
  footer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
    backgroundColor: Colors.white,
  },
  logout: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  logoutText: {
    color: Colors.white,
    fontSize: FontSize.small,
    fontWeight: '600',
  },
});
