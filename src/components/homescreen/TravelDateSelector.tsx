

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Icon from "react-native-vector-icons/MaterialIcons";



type TravelDateSelectorProps = {
  isVisible: boolean;
  onClose: () => void;
  onConfirm: (date: string) => void;
};

const TravelDateSelector: React.FC<TravelDateSelectorProps> = ({
  isVisible,
  onClose,
  onConfirm,
}) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [currentMonth, setCurrentMonth] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [tempSelectedDate, setTempSelectedDate] = useState('');

  useEffect(() => {
    if (isVisible) {
      setTempSelectedDate(selectedDate); // 👈 Restore old confirmed date when reopened
    }
  }, [isVisible, selectedDate]);
  LocaleConfig.locales['custom'] = {
    monthNames: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    monthNamesShort: [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ],
    dayNames: ['S', 'M', 'T', 'W', 'T', 'F', 'S',],
    dayNamesShort: ['S', 'M', 'T', 'W', 'T', 'F', 'S',],
    today: 'Today'
  };

  LocaleConfig.defaultLocale = 'custom';


  return (
    <Modal visible={isVisible} transparent={true} animationType="slide" >
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <Text style={styles.headerTitle}>Select travel date</Text>
          {/* Header */}
          <View style={styles.closeWrapper}>
            <TouchableOpacity
              style={styles.closeCircle}
              onPress={onClose} // ✅ Add this
            >
              <Icon name="close" size={24} color="#000000" />
            </TouchableOpacity>
          </View>
          <View style={styles.calendarView}>
            <Calendar
              minDate={new Date().toISOString().split('T')[0]}
              onDayPress={(day) => setTempSelectedDate(day.dateString)}
              current={currentMonth}
              monthFormat={'MMMM yyyy'}
              hideExtraDays={false}
              // firstDay={1}
              // renderArrow={(direction) => (

              //   <Image
              //     source={
              //       direction === 'left'
              //         ? require('../../assets/date_left_arrow.png')
              //         : require('../../assets/date_right_arrow.png')
              //     }
              //     style={{
              //       width: 30,
              //       height: 30,
              //       tintColor: direction === 'left' ? 'gray' : '#003669',
              //       marginLeft: direction === 'left' ? -15 : 0,
              //       marginRight: direction === 'right' ? -15 : 0,
              //     }}
              //   />
              // )}

              // onPressArrowLeft={(subtractMonth) => {
              //   const newMonth = new Date(currentMonth);
              //   newMonth.setMonth(newMonth.getMonth() - 1);
              //   const today = new Date();
              //   today.setDate(1);

              //   if (newMonth >= today) {
              //     subtractMonth();
              //     setCurrentMonth(newMonth.toISOString().slice(0, 10));
              //   }
              // }}
              renderArrow={(direction) => {
                const today = new Date();
                const isCurrentMonth =
                  today.getFullYear() === new Date(currentMonth).getFullYear() &&
                  today.getMonth() === new Date(currentMonth).getMonth();

                const arrowColor =
                  direction === 'left'
                    ? isCurrentMonth
                      ? 'gray' // 👈 gray if current month
                      : 'black' // 👈 black if not current month
                    : 'black';

                return (
                  <Image
                    source={
                      direction === 'left'
                        ? require('../../assets/date_left_arrow.png')
                        : require('../../assets/date_right_arrow.png')
                    }
                    style={{
                      width: 30,
                      height: 30,
                      tintColor: arrowColor, // 👈 apply tint color
                      marginLeft: direction === 'left' ? -15 : 0,
                      marginRight: direction === 'right' ? -15 : 0,
                    }}
                  />
                );
              }}

              onPressArrowLeft={(subtractMonth) => {
                const newMonth = new Date(currentMonth);
                newMonth.setMonth(newMonth.getMonth() - 1);

                const today = new Date();
                today.setDate(1); // first day of this month

                // Prevent going to past months
                if (newMonth >= today) {
                  subtractMonth();
                  setCurrentMonth(newMonth.toISOString().slice(0, 10));
                }
              }}

              onPressArrowRight={(addMonth) => {
                const newMonth = new Date(currentMonth);
                newMonth.setMonth(newMonth.getMonth() + 1);
                addMonth();
                setCurrentMonth(newMonth.toISOString().slice(0, 10));
              }}

              theme={{
                textSectionTitleColor: '#424242',
                todayTextColor: '#007AFF',
                textDayFontFamily: Fonts.PoppinsRegular,
                textMonthFontFamily: Fonts.PoppinsMedium,
                textDayHeaderFontFamily: Fonts.PoppinsMedium,
                monthTextColor: '#003669',
              }}
              // theme={{
              //   textSectionTitleColor: 'white', // text color of S M T W ...
              //   textSectionTitleDisabledColor: 'grey',
              //   todayTextColor: '#007AFF',
              //   textDayFontFamily: Fonts.PoppinsRegular,
              //   textMonthFontFamily: Fonts.PoppinsMedium,
              //   textDayHeaderFontFamily: Fonts.PoppinsMedium,
              //   monthTextColor: '#003669',
              //   'stylesheet.calendar.header': {
              //     header: {
              //       flexDirection: 'row',
              //       justifyContent: 'space-around',
              //       // your background for weekday header
              //       borderRadius: 8,
              //       paddingVertical: 5,
              //     },
              //     dayHeader: {
              //       color: '#424242', // text color of S M T ...
              //       fontFamily: Fonts.PoppinsMedium,
              //       backgroundColor: '#f0f0f0',

              //     },
              //   },
              // }}
              dayComponent={({ date, state }) => {
                if (!date) return null;
                const isSelected = tempSelectedDate === date.dateString;
                const isToday =
                  new Date().toISOString().split('T')[0] === date.dateString;
                let textColor = '#000'; // default color
                if (isSelected) {
                  textColor = 'white';
                } else if (state === 'disabled') {
                  textColor = '#d9d9d9';
                }
                return (
                  <TouchableOpacity
                    disabled={state === 'disabled'}
                    style={{
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: 2,
                    }}
                    onPress={() => setTempSelectedDate(date.dateString)}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        backgroundColor: isSelected ? '#007AFF' : 'transparent',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 4, // square highlight
                      }}
                    >


                      <Text
                        style={{
                          color: textColor,
                          fontFamily: Fonts.PoppinsRegular,
                        }}
                      >
                        {date.day}
                      </Text>

                    </View>

                    {/* small dot for today */}
                    {isToday && !isSelected && (
                      <View
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: 2.5,
                          backgroundColor: '#007AFF',
                          marginTop: 2,
                        }}
                      />
                    )}
                  </TouchableOpacity>
                );
              }}


            />

          </View>



          {/* Confirm Button */}
          <TouchableOpacity
            style={[
              styles.confirmButton,
              { backgroundColor: tempSelectedDate ? '#007AFF' : '#d3d3d3' }, // blue if selected, grey if not
            ]}
            onPress={() => {
              if (tempSelectedDate) {
                setSelectedDate(tempSelectedDate); // ✅ update actual selected date
                onConfirm(tempSelectedDate); // ✅ send to parent
              }
            }}
            disabled={!tempSelectedDate}

          >
            <Text style={styles.confirmButtonText}>Continue</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal >
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  arrowButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarView: {
    marginBottom: ScaleFont(20),
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: Dimensions.get('window').height * 0.8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    color: '#003669',
    fontFamily: Fonts.PoppinsSemiBold,
  },
  closeButton: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  quickSelectButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 15,
  },
  quickSelectButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
  },
  closeCircle: {
    backgroundColor: "#fff",
    width: 33.67,
    height: 33.67,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  closeWrapper: {
    alignItems: "center",
    position: "absolute",
    top: -45,
    left: 0,
    right: 0,
  },
  quickSelectButtonText: {
    fontSize: 14,
    fontFamily: Fonts.PoppinsMedium,
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: Fonts.PoppinsSemiBold,
  },
});

export default TravelDateSelector;
