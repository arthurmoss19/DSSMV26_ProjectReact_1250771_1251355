import React, {Component} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Colors} from '../../util/Theme';

export default class RatingStars extends Component {
  renderStar(index, size) {
    const value = Number(this.props.value) || 0;
    const fill = Math.max(0, Math.min(1, value - index));
    const editable = typeof this.props.onChange === 'function';

    const star = (
      <View style={{width: size, height: size}}>
        <Text style={[styles.empty, {fontSize: size, lineHeight: size + 2}]}>★</Text>
        {fill > 0 ? (
          <View
            style={{
              position: 'absolute',
              width: size * fill,
              height: size,
              overflow: 'hidden',
            }}>
            <Text style={[styles.full, {fontSize: size, lineHeight: size + 2}]}>
              ★
            </Text>
          </View>
        ) : null}
      </View>
    );

    if (!editable) {
      return (
        <View key={index} style={{width: size, height: size}}>
          {star}
        </View>
      );
    }

    return (
      <View key={index} style={{width: size, height: size}}>
        {star}
        <View style={styles.hitAreas}>
          <Pressable
            style={{width: size / 2, height: size}}
            onPress={() => this.props.onChange(index + 0.5)}
            accessibilityRole="button"
            accessibilityLabel={'Avaliação ' + (index + 0.5)}
          />
          <Pressable
            style={{width: size / 2, height: size}}
            onPress={() => this.props.onChange(index + 1)}
            accessibilityRole="button"
            accessibilityLabel={'Avaliação ' + (index + 1)}
          />
        </View>
      </View>
    );
  }

  render() {
    const size = this.props.size || 24;
    const stars = [0, 1, 2, 3, 4].map((index) => this.renderStar(index, size));
    return <View style={styles.row}>{stars}</View>;
  }
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  empty: {
    color: Colors.outline,
  },
  full: {
    color: Colors.accent,
  },
  hitAreas: {
    position: 'absolute',
    flexDirection: 'row',
    width: '100%',
    height: '100%',
  },
});
