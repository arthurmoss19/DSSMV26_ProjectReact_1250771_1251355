import React, {Component} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Colors, FontSize, Spacing} from '../../util/Theme';

export default class TabBar extends Component {
  render() {
    const {tabs, activeIndex, onChange} = this.props;
    return (
      <View style={styles.bar}>
        {tabs.map((tab, index) => {
          const active = index === activeIndex;
          return (
            <TouchableOpacity
              key={tab}
              style={styles.tab}
              onPress={() => onChange(index)}
              accessibilityRole="tab"
              accessibilityState={{selected: active}}>
              <Text style={[styles.label, active ? styles.labelActive : null]}>
                {tab}
              </Text>
              <View style={[styles.indicator, active ? styles.indicatorActive : null]} />
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingHorizontal: 2,
  },
  label: {
    fontSize: FontSize.caption,
    color: Colors.textLight,
    fontWeight: '600',
  },
  labelActive: {
    color: Colors.primary,
  },
  indicator: {
    height: 3,
    width: '70%',
    marginTop: Spacing.sm,
    backgroundColor: 'transparent',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  indicatorActive: {
    backgroundColor: Colors.primary,
  },
});
