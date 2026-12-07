import React, {Component} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Colors, FontSize, Spacing} from '../../util/Theme';

export default class EmptyState extends Component {
  render() {
    const {icon = '🧭', message} = this.props;
    return (
      <View style={styles.container}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  icon: {
    fontSize: 48,
    marginBottom: Spacing.sm,
    opacity: 0.6,
  },
  message: {
    color: Colors.textLight,
    fontSize: FontSize.body,
    textAlign: 'center',
  },
});
