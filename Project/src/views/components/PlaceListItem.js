import React, {Component} from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Colors, FontSize, Radius, Spacing} from '../../util/Theme';
import Strings from '../../util/Strings';
import RatingStars from './RatingStars';
import {iconFor} from './CategoryIcon';

export default class PlaceListItem extends Component {
  render() {
    const {place, category, onPress, onLongPress} = this.props;
    const icon = iconFor(category ? category.icon : 'other');
    const address = place.address || Strings.placeNoAddress;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={350}>
        <View style={styles.iconBox}>
          <Image source={icon} style={styles.icon} resizeMode="contain" />
        </View>
        <View style={styles.body}>
          <Text numberOfLines={2} style={styles.title}>
            {place.name}
          </Text>
          <Text numberOfLines={2} style={styles.subtitle}>
            {address}
          </Text>
          <RatingStars value={place.rating} size={14} />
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
    backgroundColor: Colors.surface,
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
    marginBottom: 4,
  },
});
