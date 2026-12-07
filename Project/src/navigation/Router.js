import React, {Component} from 'react';
import {
  ActivityIndicator,
  BackHandler,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {Consumer} from '../flux/AppContext';
import {clearNotice, goBack} from '../flux/Actions';
import Notice from '../views/components/Notice';
import LoginScreen from '../views/login/LoginScreen';
import RegisterScreen from '../views/login/RegisterScreen';
import TripListScreen from '../views/trips/TripListScreen';
import TripFormScreen from '../views/trips/TripFormScreen';
import TripDetailScreen from '../views/trips/TripDetailScreen';
import PlaceFormScreen from '../views/places/PlaceFormScreen';
import PlaceDetailScreen from '../views/places/PlaceDetailScreen';
import Routes from './Routes';
import Strings from '../util/Strings';
import {Colors, FontSize, Spacing} from '../util/Theme';

function BootScreen() {
  return (
      <View style={styles.boot}>
        <Text style={styles.bootIcon}>🧭</Text>
        <Text style={styles.bootTitle}>{Strings.appName}</Text>
        <ActivityIndicator color={Colors.primary} style={styles.bootSpinner} />
      </View>
  );
}

class RouterContent extends Component {
  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        this.onBack,
    );
  }

  componentWillUnmount() {
    if (this.backHandler && this.backHandler.remove) {
      this.backHandler.remove();
    }
  }

  onBack = () => {
    const {state, dispatch} = this.props;
    const name = state.route.name;
    if (name === Routes.TRIP_LIST || name === Routes.LOGIN) {
      return false;
    }
    dispatch(goBack());
    return true;
  };

  renderScreen() {
    const {state, dispatch} = this.props;
    const route = state.route;

    switch (route.name) {
      case Routes.REGISTER:
        return <RegisterScreen state={state} dispatch={dispatch} />;
      case Routes.TRIP_LIST:
        return <TripListScreen state={state} dispatch={dispatch} />;
      case Routes.TRIP_FORM:
        return <TripFormScreen state={state} dispatch={dispatch} />;
      case Routes.TRIP_DETAIL:
        return <TripDetailScreen state={state} dispatch={dispatch} />;
      case Routes.PLACE_FORM:
        return <PlaceFormScreen state={state} dispatch={dispatch} />;
      case Routes.PLACE_DETAIL:
        return <PlaceDetailScreen state={state} dispatch={dispatch} />;
      case Routes.LOGIN:
      default:
        return <LoginScreen state={state} dispatch={dispatch} />;
    }
  }

  render() {
    const {state, dispatch} = this.props;
    if (state.booting) {
      return <BootScreen />;
    }
    return (
        <View style={styles.container}>
          {this.renderScreen()}
          <Notice
              notice={state.notice}
              onDismiss={() => dispatch(clearNotice())}
          />
        </View>
    );
  }
}

export default function Router() {
  return (
      <Consumer>
        {({state, dispatch}) => (
            <RouterContent state={state} dispatch={dispatch} />
        )}
      </Consumer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  bootIcon: {
    fontSize: 56,
  },
  bootTitle: {
    marginTop: Spacing.sm,
    fontSize: FontSize.heading,
    fontWeight: '700',
    color: Colors.primary,
  },
  bootSpinner: {
    marginTop: Spacing.lg,
  },
});

