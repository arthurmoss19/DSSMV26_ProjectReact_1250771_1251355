import React, {Component} from 'react';
import {StyleSheet, Text, TouchableOpacity} from 'react-native';
import {Colors, FontSize, Radius, Spacing} from '../../util/Theme';

export default class Chip extends Component {
  render() {
    const {label, icon, selected, onPress} = this.props;
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityState={{selected: !!selected}}
        style={[styles.chip, selected ? styles.selected : null]}>
        {icon ? <Text style={styles.icon}>{icon}</Text> : null}
        <Text style={[styles.label, selected ? styles.selectedLabel : null]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.white,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  selected: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  icon: {
    marginRight: Spacing.xs,
    fontSize: FontSize.small,
  },
  label: {
    color: Colors.textLight,
    fontSize: FontSize.small,
    fontWeight: '600',
  },
  selectedLabel: {
    color: Colors.primary,
  },
});
