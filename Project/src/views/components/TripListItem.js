import React, {Component} from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Colors, FontSize, Radius, Spacing} from '../../util/Theme';
import DateUtils from '../../util/DateUtils';
import Strings from '../../util/Strings';

const TRIP_ICON = require('../../assets/icons/trip.png');

export default class TripListItem extends Component {
  render() {
    const {trip, onPress, onLongPress} = this.props;
    const days = trip.durationInDays;
    const duration =
      days + ' ' + (days === 1 ? Strings.tripsDurationSingular : Strings.tripsDurationPlural);

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={350}>
        <View style={styles.iconBox}>
          <Image source={TRIP_ICON} style={styles.icon} resizeMode="contain" />
        </View>
        <View style={styles.body}>
          <Text numberOfLines={2} style={styles.title}>
            {trip.title}
          </Text>
          <Text numberOfLines={1} style={styles.subtitle}>
            {DateUtils.formatRange(trip.startDate, trip.endDate)}
          </Text>
          {trip.description ? (
            <Text numberOfLines={2} style={styles.meta}>
              {trip.description}
            </Text>
          ) : null}
          <Text style={styles.duration}>{duration}</Text>
        </View>
      </TouchableOpacity>
    );
  }
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  icon: {
    width: 22,
    height: 22,
  },
  body: {
    flex: 1,
  },
  title: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSize.small,
    color: Colors.textLight,
    marginTop: 2,
  },
  meta: {
    fontSize: FontSize.caption,
    color: Colors.textLight,
    marginTop: 2,
  },
  duration: {
    fontSize: FontSize.caption,
    color: Colors.textLight,
    marginTop: 4,
  },
});
