import React, {Component} from 'react';
import {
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
import DatePickerModal from '../components/DatePickerModal';
import TripController from '../../controllers/TripController';
import Trip from '../../model/Trip';
import InvalidDataException from '../../exceptions/InvalidDataException';
import DateUtils from '../../util/DateUtils';
import Strings from '../../util/Strings';
import {Colors, FontSize, Radius, Spacing} from '../../util/Theme';
import {goBack, setLoading, showNotice} from '../../flux/Actions';

export default class TripFormScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      title: '',
      description: '',
      startDate: DateUtils.today(),
      endDate: DateUtils.today(),
      editingTrip: null,
      picker: null,
      loading: false,
    };
    this.tripController = new TripController();
  }

  componentDidMount() {
    const {route} = this.props.state;
    const tripId = route.params ? route.params.tripId : null;
    if (tripId) {
      this.loadTrip(tripId);
    }
  }

  loadTrip = (tripId) => {
    const {dispatch} = this.props;
    this.setState({loading: true});
    this.tripController.getTrip(tripId, {
      onSuccess: (trip) => {
        if (!trip) {
          dispatch(goBack());
          return;
        }
        this.setState({
          loading: false,
          editingTrip: trip,
          title: trip.title,
          description: trip.description,
          startDate: trip.startDate,
          endDate: trip.endDate,
        });
      },
      onError: (message) => {
        this.setState({loading: false});
        dispatch(showNotice(message));
        dispatch(goBack());
      },
    });
  };

  save = () => {
    const {state, dispatch} = this.props;
    const {title, description, startDate, endDate, editingTrip} = this.state;

    try {
      const target = editingTrip ? editingTrip.copy() : new Trip();
      target.title = title;
      target.description = description;
      target.startDate = startDate;
      target.endDate = endDate;
      if (!target.ownerId) {
        target.ownerId = state.session.userId;
      }

      this.setState({loading: true});
      this.tripController.save(target, {
        onSuccess: () => {
          dispatch(showNotice(Strings.actionSaveSuccess));
          dispatch(goBack());
        },
        onError: (message) => {
          this.setState({loading: false});
          dispatch(showNotice(message));
        },
      });
    } catch (error) {
      if (error instanceof InvalidDataException) {
        dispatch(showNotice(error.what()));
        return;
      }
      throw error;
    }
  };

  renderDateField(label, value, field) {
    return (
      <View style={styles.dateField}>
        <Text style={styles.dateLabel}>{label}</Text>
        <TouchableOpacity
          style={styles.dateValue}
          onPress={() => this.setState({picker: field})}
          accessibilityRole="button">
          <Text style={styles.dateText}>{DateUtils.formatDisplayDate(value)}</Text>
          <Text style={styles.calendarIcon}>📅</Text>
        </TouchableOpacity>
      </View>
    );
  }

  render() {
    const {dispatch} = this.props;
    const {title, description, startDate, endDate, picker, loading, editingTrip} =
      this.state;

    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <AppHeader
          title={editingTrip ? Strings.actionEdit : Strings.tripsNewTitle}
          onBack={() => dispatch(goBack())}
        />
        <ScrollView contentContainerStyle={styles.scroll}>
          <AppTextInput
            label={Strings.tripsLabelTitle}
            value={title}
            onChangeText={(value) => this.setState({title: value})}
            placeholder="Interrail 2026"
            editable={!loading}
          />
          <AppTextInput
            label={Strings.tripsLabelDescription}
            value={description}
            onChangeText={(value) => this.setState({description: value})}
            placeholder="Roteiro, companhia, notas..."
            multiline
            inputStyle={styles.textArea}
            editable={!loading}
          />

          <View style={styles.dateRow}>
            {this.renderDateField(Strings.tripsLabelStartDate, startDate, 'start')}
            {this.renderDateField(Strings.tripsLabelEndDate, endDate, 'end')}
          </View>

          <AppButton
            title={Strings.actionSave}
            onPress={this.save}
            loading={loading}
            style={styles.save}
          />
        </ScrollView>

        <DatePickerModal
          visible={picker !== null}
          value={picker === 'start' ? startDate : endDate}
          onClose={() => this.setState({picker: null})}
          onSelect={(iso) =>
            this.setState(
              picker === 'start' ? {startDate: iso, picker: null} : {endDate: iso, picker: null},
            )
          }
        />
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.md,
  },
  textArea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  dateRow: {
    flexDirection: 'row',
  },
  dateField: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  dateLabel: {
    fontSize: FontSize.small,
    color: Colors.textLight,
    marginBottom: Spacing.xs,
    fontWeight: '600',
  },
  dateValue: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    minHeight: 46,
  },
  dateText: {
    color: Colors.text,
    fontSize: FontSize.body,
  },
  calendarIcon: {
    fontSize: 16,
  },
  save: {
    marginTop: Spacing.lg,
  },
});
