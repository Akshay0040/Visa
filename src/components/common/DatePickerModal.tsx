import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import MonthYearPickerModal from '../homescreen/MonthYearPickerModal';

type DatePickerModalProps = {
  isVisible: boolean;
  onClose: () => void;
  onSelect: (date: string) => void;
  maxDate?: string; // ISO date string - no dates after this
  title?: string;
};

const DatePickerModal: React.FC<DatePickerModalProps> = ({
  isVisible,
  onClose,
  onSelect,
  maxDate,
  title = 'Select Date',
}) => {
  const today = new Date().toISOString().split('T')[0];
  const maxAllowedDate = maxDate || today; // Default to today (no future dates)
  
  const [tempSelectedDate, setTempSelectedDate] = useState('');
  const [currentMonth, setCurrentMonth] = useState(today);
  const [showMonthYearModal, setShowMonthYearModal] = useState(false);
  const [calendarKey, setCalendarKey] = useState(0);

  useEffect(() => {
    if (isVisible) {
      const defaultMonth = tempSelectedDate
        ? tempSelectedDate.slice(0, 7) + '-01'
        : today;
      setCurrentMonth(defaultMonth);
      setCalendarKey(prev => prev + 1);
    }
  }, [isVisible]);

  LocaleConfig.locales['custom'] = {
    monthNames: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    monthNamesShort: [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ],
    dayNames: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    dayNamesShort: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    today: 'Today'
  };

  LocaleConfig.defaultLocale = 'custom';

  const handleDayPress = (day: any) => {
    const selectedDateStr = day.dateString;
    const selectedDate = new Date(selectedDateStr);
    const maxDateObj = new Date(maxAllowedDate);
    
    // Check if selected date is in the future
    if (selectedDate > maxDateObj) {
      return; // Don't allow future dates
    }
    
    setTempSelectedDate(selectedDateStr);
    // Immediately select the date (no Continue button needed)
    onSelect(selectedDateStr);
    onClose();
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  return (
    <Modal visible={isVisible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <Text style={styles.headerTitle}>{title}</Text>
          
          <View style={styles.closeWrapper}>
            <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
              <Icon name="close" size={24} color="#000000" />
            </TouchableOpacity>
          </View>

          <View style={styles.calendarView}>
            <Calendar
              key={calendarKey}
              current={currentMonth}
              style={{ height: 6 * 70 }}
              maxDate={maxAllowedDate}
              onDayPress={handleDayPress}
              renderHeader={(date) => (
                <TouchableOpacity onPress={() => setShowMonthYearModal(true)}>
                  <Text style={styles.headerTitle1}>
                    {date.toString('MMMM  yyyy')}
                  </Text>
                </TouchableOpacity>
              )}
              hideExtraDays={false}
              showSixWeeks={true}
              renderArrow={(direction) => {
                return (
                  <Image
                    source={
                      direction === 'left'
                        ? require('../../assets/date_left_arrow.png')
                        : require('../../assets/date_right_arrow.png')
                    }
                    style={styles.arrowImage}
                  />
                );
              }}
              onPressArrowLeft={(subtractMonth) => {
                const newMonth = new Date(currentMonth);
                newMonth.setMonth(newMonth.getMonth() - 1);
                subtractMonth();
                setCurrentMonth(newMonth.toISOString().slice(0, 10));
              }}
              onPressArrowRight={(addMonth) => {
                const newMonth = new Date(currentMonth);
                newMonth.setMonth(newMonth.getMonth() + 1);
                const maxDateObj = new Date(maxAllowedDate);
                // Only allow going forward if resulting month is not in the future
                if (newMonth <= maxDateObj) {
                  addMonth();
                  setCurrentMonth(newMonth.toISOString().slice(0, 10));
                }
              }}
              theme={{
                textSectionTitleColor: '#424242',
                todayTextColor: '#007AFF',
                monthTextColor: '#003669',
                textDayFontFamily: Fonts.PoppinsRegular,
                textMonthFontFamily: Fonts.PoppinsMedium,
                textDayHeaderFontFamily: Fonts.PoppinsMedium,
                arrowColor: '#003669',
                'stylesheet.calendar.header': {
                  week: {
                    marginTop: 0,
                    flexDirection: 'row',
                    justifyContent: 'space-around',
                    backgroundColor: '#F5F7FA',
                    paddingVertical: 8,
                    borderRadius: 6,
                  },
                  dayHeader: {
                    flex: 1,
                    textAlign: 'center',
                    color: '#424242',
                    fontFamily: Fonts.PoppinsMedium,
                  },
                },
              }}
              dayComponent={({ date }) => {
                if (!date) return null;

                const isSelected = tempSelectedDate === date.dateString;
                const todayStr = new Date().toISOString().split('T')[0];
                const isToday = todayStr === date.dateString;

                const current = new Date(date.dateString);
                const maxDateObj = new Date(maxAllowedDate);
                const isFuture = current > maxDateObj;

                const isInCurrentMonth =
                  new Date(currentMonth).getMonth() === current.getMonth();

                let textColor = '#000';
                if (!isInCurrentMonth) textColor = '#d9d9d9';
                if (isToday) textColor = '#0087FA';
                if (isSelected) textColor = 'white';
                if (isFuture) textColor = '#d9d9d9';

                return (
                  <TouchableOpacity
                    disabled={isFuture}
                    onPress={() => handleDayPress(date)}
                    style={styles.dayContainer}
                  >
                    <View
                      style={[
                        styles.dayView,
                        isSelected && styles.daySelected,
                      ]}
                    >
                      <Text style={[styles.dayText, { color: textColor }]}>
                        {date.day}
                      </Text>
                    </View>

                    {isToday && !isSelected && (
                      <View style={styles.todayDot} />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </View>

      <MonthYearPickerModal
        isVisible={showMonthYearModal}
        initialMonth={new Date(currentMonth).getMonth()}
        initialYear={new Date(currentMonth).getFullYear()}
        onClose={() => setShowMonthYearModal(false)}
        onSelect={(month, year) => {
          const maxDateObj = new Date(maxAllowedDate);
          const maxYear = maxDateObj.getFullYear();
          const maxMonth = maxDateObj.getMonth();
          
          // Prevent selecting future years/months
          if (year > maxYear || (year === maxYear && month > maxMonth)) {
            return;
          }
          
          const newDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
          setCurrentMonth(newDate);
          setCalendarKey(prev => prev + 1);
        }}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    color: '#003669',
    fontFamily: Fonts.PoppinsSemiBold,
    marginBottom: 20,
  },
  headerTitle1: {
    fontSize: ScaleFont(14),
    color: '#494E50',
    fontFamily: Fonts.PoppinsMedium,
  },
  closeWrapper: {
    alignItems: 'center',
    position: 'absolute',
    top: -45,
    left: 0,
    right: 0,
  },
  closeCircle: {
    backgroundColor: '#fff',
    width: ScaleFont(33.67),
    height: ScaleFont(33.67),
    borderRadius: ScaleFont(21),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  calendarView: {
    marginBottom: ScaleFont(20),
  },
  arrowImage: {
    width: 30,
    height: 30,
    marginLeft: -15,
  },
  dayContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    margin: 2,
  },
  dayView: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
  },
  daySelected: {
    backgroundColor: '#007AFF',
  },
  dayText: {
    fontFamily: Fonts.PoppinsRegular,
  },
  todayDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#007AFF',
    marginTop: -5,
  },
});

export default DatePickerModal;

