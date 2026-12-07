import React, {Component} from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Colors, FontSize, Radius, Spacing} from '../../util/Theme';
import DateUtils from '../../util/DateUtils';
import Strings from '../../util/Strings';

const WEEK_DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function pad(value) {
  return String(value).padStart(2, '0');
}

export default class DatePickerModal extends Component {
  constructor(props) {
    super(props);
    const base = DateUtils.parseDate(props.value) || new Date();
    this.state = {
      year: base.getFullYear(),
      month: base.getMonth(),
    };
  }

  componentDidUpdate(previous) {
    if (this.props.visible && !previous.visible) {
      const base = DateUtils.parseDate(this.props.value) || new Date();
      this.setState({year: base.getFullYear(), month: base.getMonth()});
    }
  }

  changeMonth = (delta) => {
    let {year, month} = this.state;
    month += delta;
    if (month < 0) {
      month = 11;
      year -= 1;
    } else if (month > 11) {
      month = 0;
      year += 1;
    }
    this.setState({year, month});
  };

  selectDay = (day) => {
    const iso = this.state.year + '-' + pad(this.state.month + 1) + '-' + pad(day);
    this.props.onSelect(iso);
  };

  selectToday = () => {
    this.props.onSelect(DateUtils.today());
  };

  renderDays() {
    const {year, month} = this.state;
    const offset = new Date(year, month, 1).getDay();
    const total = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < offset; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= total; day += 1) {
      cells.push(day);
    }

    return cells.map((day, index) => {
      if (day === null) {
        return <View key={'empty-' + index} style={styles.cell} />;
      }
      const iso = year + '-' + pad(month + 1) + '-' + pad(day);
      const selected = iso === this.props.value;
      return (
        <TouchableOpacity
          key={iso}
          style={styles.cell}
          onPress={() => this.selectDay(day)}
          accessibilityRole="button">
          <View style={[styles.day, selected ? styles.daySelected : null]}>
            <Text style={[styles.dayText, selected ? styles.dayTextSelected : null]}>
              {day}
            </Text>
          </View>
        </TouchableOpacity>
      );
    });
  }

  render() {
    const {visible, onClose} = this.props;
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onClose}>
        <View style={styles.backdrop}>
          <View style={styles.card}>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => this.changeMonth(-1)} style={styles.nav}>
                <Text style={styles.navText}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.month}>
                {DateUtils.monthLabel(this.state.year, this.state.month)}
              </Text>
              <TouchableOpacity onPress={() => this.changeMonth(1)} style={styles.nav}>
                <Text style={styles.navText}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.weekRow}>
              {WEEK_DAYS.map((label, index) => (
                <Text key={label + index} style={styles.weekDay}>
                  {label}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>{this.renderDays()}</View>

            <View style={styles.footer}>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.footerAction}>{Strings.actionCancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={this.selectToday}>
                <Text style={styles.footerAction}>Hoje</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  nav: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 28,
    color: Colors.primary,
    lineHeight: 30,
  },
  month: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.text,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: Spacing.xs,
  },
  weekDay: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    color: Colors.textLight,
    fontSize: FontSize.caption,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: {
    backgroundColor: Colors.primary,
  },
  dayText: {
    color: Colors.text,
    fontSize: FontSize.small,
  },
  dayTextSelected: {
    color: Colors.white,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.sm,
  },
  footerAction: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: FontSize.small,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
});
