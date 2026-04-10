

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
  Image,
  I18nManager,
  TouchableWithoutFeedback,
} from 'react-native';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Icon from "react-native-vector-icons/MaterialIcons";
import MonthYearPickerModal from './MonthYearPickerModal';
import { useTranslation } from 'react-i18next';
import i18n from '../../assets/i18n/i18n';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';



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
  const [showMonthYearModal, setShowMonthYearModal] = useState(false);
  const [calendarKey, setCalendarKey] = useState(0);
  const { t } = useTranslation();
  const isRTL = I18nManager.isRTL;
  const currentLanguage = i18n.language || 'en';


  // useEffect(() => {
  //   if (isVisible) {
  //     const today = new Date().toISOString().split('T')[0];
  //     setCurrentMonth(today);
  //     setTempSelectedDate(selectedDate);
  //   }
  // }, [isVisible]);
  useEffect(() => {
    if (isVisible) {
      const defaultMonth = selectedDate
        ? selectedDate.slice(0, 7) + '-01' // YYYY-MM-01
        : new Date().toISOString().split('T')[0]; // today

      setCurrentMonth(defaultMonth);
      setTempSelectedDate(selectedDate);
      setCalendarKey((prev) => prev + 1); // force calendar re-render
    }
  }, [isVisible]);

  // Configure locale based on current language
  useEffect(() => {
    // Configure Arabic locale
    LocaleConfig.locales['ar'] = {
      monthNames: [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
      ],
      monthNamesShort: [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
      ],
      dayNames: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      dayNamesShort: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
      today: 'اليوم'
    };

    // Configure English locale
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

    // Set locale based on current language
    LocaleConfig.defaultLocale = currentLanguage === 'ar' ? 'ar' : 'custom';
  }, [currentLanguage]);


  return (
    <Modal visible={isVisible} transparent={true} animationType="none" >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <View style={styles.modalContent}>
            <Text style={styles.headerTitle}>{t('select_travel_date')}</Text>
            {/* Header */}
            <View style={styles.closeWrapper}>
              <TouchableOpacity
                style={styles.closeCircle}
                onPress={onClose} // ✅ Add this
              >
                <Icon name="close" size={24} color={AppColors.black} />
              </TouchableOpacity>
            </View>
            <View style={styles.calendarView}>
              <Calendar
                key={calendarKey}
                current={currentMonth}
                style={{ height: 6 * 70 }}
                minDate={new Date().toISOString().split('T')[0]}
                onDayPress={(day) => setTempSelectedDate(day.dateString)}
                renderHeader={(date) => {
                  const month = new Date(date.toString());
                  const monthIndex = month.getMonth();
                  const year = month.getFullYear();
                  
                  let monthDisplay = '';
                  if (currentLanguage === 'ar') {
                    const arabicMonths = [
                      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
                    ];
                    monthDisplay = `${arabicMonths[monthIndex]} ${year}`;
                  } else {
                    monthDisplay = date.toString('MMMM  yyyy');
                  }

                  return (
                    <TouchableOpacity onPress={() => setShowMonthYearModal(true)}>
                      <Text style={styles.headerTitle1}>
                        {monthDisplay}
                      </Text>
                    </TouchableOpacity>
                  );
                }}

                hideExtraDays={false}
                showSixWeeks={true}
                renderArrow={(direction) => {
                  const today = new Date();
                  const isCurrentMonth =
                    today.getFullYear() === new Date(currentMonth).getFullYear() &&
                    today.getMonth() === new Date(currentMonth).getMonth();

                  // In RTL: left arrow goes forward (next month), right arrow goes back (prev month)
                  // In LTR: left arrow goes back (prev month), right arrow goes forward (next month)
                  const effectiveDirection = isRTL 
                    ? (direction === 'left' ? 'right' : 'left')
                    : direction;

                  const arrowColor =
                    effectiveDirection === 'left'
                      ? isCurrentMonth
                        ? 'gray' // 👈 gray if current month
                        : 'black' // 👈 black if not current month
                      : 'black';

                  return (
                    <Image
                      source={
                        direction === 'left'
                          ? Images.dateLeftArrowIcon
                          : Images.dateRightArrowIcon
                      }
                      style={{
                        width: 30,
                        height: 30,
                        tintColor: arrowColor,
                        transform: isRTL ? [{ scaleX: -1 }] : [], // Flip arrow horizontally in RTL
                        marginLeft: direction === 'left' ? -15 : 0,
                        marginRight: direction === 'right' ? -15 : 0,
                      }}
                    />
                  );
                }}

                // onPressArrowLeft={(subtractMonth) => {
                //   const newMonth = new Date(currentMonth);
                //   newMonth.setMonth(newMonth.getMonth() - 1);

                //   const today = new Date();
                //   today.setDate(1); // first day of this month

                //   // Prevent going to past months
                //   if (newMonth >= today) {
                //     subtractMonth();
                //     setCurrentMonth(newMonth.toISOString().slice(0, 10));
                //   }
                // }}
                onPressArrowLeft={isRTL ? (subtractMonth) => {
                  // RTL: left arrow = next month (forward)
                  const newMonth = new Date(currentMonth);
                  newMonth.setMonth(newMonth.getMonth() + 1);
                  setCurrentMonth(newMonth.toISOString().slice(0, 10));
                  // Manually trigger calendar update by incrementing key
                  setCalendarKey((prev) => prev + 1);
                } : (subtractMonth) => {
                  // LTR: left arrow = previous month (backward)
                  const newMonth = new Date(currentMonth);
                  newMonth.setMonth(newMonth.getMonth() - 1);

                  const minDate = new Date(); // today
                  minDate.setDate(1); // only compare months, not days

                  // Allow going back until current month (but not before)
                  if (
                    newMonth.getFullYear() > minDate.getFullYear() ||
                    (newMonth.getFullYear() === minDate.getFullYear() &&
                      newMonth.getMonth() >= minDate.getMonth())
                  ) {
                    subtractMonth();
                    setCurrentMonth(newMonth.toISOString().slice(0, 10));
                  }
                }}


                onPressArrowRight={isRTL ? (addMonth) => {
                  // RTL: right arrow = previous month (backward)
                  const newMonth = new Date(currentMonth);
                  newMonth.setMonth(newMonth.getMonth() - 1);

                  const minDate = new Date(); // today
                  minDate.setDate(1); // only compare months, not days

                  // Allow going back until current month (but not before)
                  if (
                    newMonth.getFullYear() > minDate.getFullYear() ||
                    (newMonth.getFullYear() === minDate.getFullYear() &&
                      newMonth.getMonth() >= minDate.getMonth())
                  ) {
                    // Manually update state since we can't call subtractMonth here
                    setCurrentMonth(newMonth.toISOString().slice(0, 10));
                    setCalendarKey((prev) => prev + 1);
                  }
                } : (addMonth) => {
                  // LTR: right arrow = next month (forward)
                  const newMonth = new Date(currentMonth);
                  newMonth.setMonth(newMonth.getMonth() + 1);
                  addMonth();
                  setCurrentMonth(newMonth.toISOString().slice(0, 10));
                }}

                // theme={{
                //   textSectionTitleColor: '#424242',
                //   todayTextColor: '#007AFF',
                //   textDayFontFamily: Fonts.PoppinsRegular,
                //   textMonthFontFamily: Fonts.PoppinsMedium,
                //   textDayHeaderFontFamily: Fonts.PoppinsMedium,
                //   monthTextColor: '#003669',
                // }}

                theme={{
                  textSectionTitleColor: AppColors.black_020, // weekday letters color
                  textSectionTitleDisabledColor: AppColors.black_022,
                  todayTextColor: AppColors.blue_031,
                  monthTextColor: AppColors.blue_004,
                  textDayFontFamily: Fonts.PoppinsRegular,
                  textMonthFontFamily: Fonts.PoppinsMedium,
                  textDayHeaderFontFamily: Fonts.PoppinsMedium,
                  arrowColor: AppColors.blue_004,
                  'stylesheet.calendar.header': {
                    week: {
                      marginTop: 0,
                      flexDirection: 'row',
                      justifyContent: 'space-around',
                      backgroundColor: AppColors.white_015, // background color for header row
                      paddingVertical: 8,
                      borderRadius: 6,
                    },
                    dayHeader: {
                      flex: 1,                // make each weekday take equal space
                      textAlign: 'center',    // center the text horizontally
                      color: AppColors.black_020,          // text color
                      fontFamily: Fonts.PoppinsMedium,
                    },
                  },
                } as any}
                // dayComponent={({ date, state }) => {
                //   if (!date) return null;
                //   const isSelected = tempSelectedDate === date.dateString;
                //   const isToday =
                //     new Date().toISOString().split('T')[0] === date.dateString;
                //   let textColor = '#000'; // default color
                //   if (isToday) {
                //     textColor = '#0087FA'; // ✅ White text
                //   }
                //   if (isSelected) {
                //     textColor = 'white';
                //   } else if (state === 'disabled') {
                //     textColor = AppColors.black_010;
                //   }
                //   return (
                //     <TouchableOpacity
                //       disabled={state === 'disabled'}
                //       style={{
                //         alignItems: 'center',
                //         justifyContent: 'center',
                //         margin: 2,
                //       }}
                //       onPress={() => setTempSelectedDate(date.dateString)}
                //     >
                //       <View
                //         style={{
                //           width: 36,
                //           height: 36,
                //           backgroundColor: isSelected ? '#007AFF' : 'transparent',
                //           justifyContent: 'center',
                //           alignItems: 'center',
                //           borderRadius: 4, // square highlight
                //         }}
                //       >


                //         <Text
                //           style={{
                //             color: textColor,
                //             fontFamily: Fonts.PoppinsRegular,
                //           }}
                //         >
                //           {date.day}
                //         </Text>

                //       </View>

                //       {/* small dot for today */}
                //       {isToday && !isSelected && (
                //         <View
                //           style={{
                //             width: 5,
                //             height: 5,
                //             borderRadius: 2.5,
                //             backgroundColor: '#007AFF',
                //             marginTop: -5,
                //           }}
                //         />
                //       )}
                //     </TouchableOpacity>
                //   );
                // }}
                dayComponent={({ date }) => {
                  if (!date) return null;

                  const isSelected = tempSelectedDate === date.dateString;
                  const todayStr = new Date().toISOString().split("T")[0];
                  const isToday = todayStr === date.dateString;

                  const today = new Date(todayStr);
                  const current = new Date(date.dateString);

                  const isPast = current < today;

                  // ✅ Check if this day belongs to a different month
                  const isInCurrentMonth =
                    new Date(currentMonth).getMonth() === current.getMonth();

                  // ✅ default color logic
                  let textColor = AppColors.black;
                  if (!isInCurrentMonth) textColor = AppColors.black_010; // next or prev month dates gray
                  if (isToday) textColor = AppColors.blue_001;
                  if (isSelected) textColor = "white";
                  if (isPast) textColor = AppColors.black_010;

                  return (
                    <TouchableOpacity
                      disabled={isPast}
                      onPress={() => {
                        setTempSelectedDate(date.dateString);

                        // ✅ if selected date belongs to next month, jump to next month
                        if (!isInCurrentMonth && current > today) {
                          const jumpMonth = `${current.getFullYear()}-${String(
                            current.getMonth() + 1
                          ).padStart(2, "0")}-01`;

                          setCurrentMonth(jumpMonth);
                          setCalendarKey((prev) => prev + 1);
                        }
                      }}
                      style={{ alignItems: "center", justifyContent: "center", margin: 2 }}
                    >
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          backgroundColor: isSelected ? AppColors.blue_031 : "transparent",
                          justifyContent: "center",
                          alignItems: "center",
                          borderRadius: 4,
                        }}
                      >
                        <Text style={{ color: textColor, fontFamily: Fonts.PoppinsRegular }}>
                          {date.day}
                        </Text>
                      </View>

                      {isToday && !isSelected && (
                        <View
                          style={{
                            width: 5,
                            height: 5,
                            borderRadius: 2.5,
                            backgroundColor: AppColors.blue_031,
                            marginTop: -5,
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
                {
                  backgroundColor: tempSelectedDate ? AppColors.blue_015 : AppColors.blue_012,
                  borderColor: tempSelectedDate ? AppColors.blue_023 : AppColors.black_016,
                },
              ]}
              onPress={() => {
                if (tempSelectedDate) {
                  setSelectedDate(tempSelectedDate); // ✅ update actual selected date
                  onConfirm(tempSelectedDate); // ✅ send to parent
                }
              }}
              disabled={!tempSelectedDate}

            >
              <Text style={styles.confirmButtonText}>{t('continue')}</Text>
            </TouchableOpacity>

          </View>
        </View>
      </TouchableWithoutFeedback>
      <MonthYearPickerModal
        isVisible={showMonthYearModal}
        initialMonth={new Date(currentMonth).getMonth()}
        initialYear={new Date(currentMonth).getFullYear()}
        onClose={() => setShowMonthYearModal(false)}
        onSelect={(month, year) => {
          const newDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
          setCurrentMonth(newDate);
          setCalendarKey((prev) => prev + 1);
          // setTempSelectedDate('');
        }}
      />

    </Modal >
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: AppColors.black_064,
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
    backgroundColor: AppColors.white,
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
    color: AppColors.blue_004,
    fontFamily: Fonts.PoppinsSemiBold,
    textAlign:'left'
  },
  headerTitle1: {
    fontSize: ScaleFont(14),
    color: AppColors.black_021,
    fontFamily: Fonts.PoppinsMedium,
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
    borderColor: AppColors.black_036,
    borderRadius: 5,
  },
  closeCircle: {
    backgroundColor: AppColors.white,
    width: 33.67,
    height: 33.67,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: AppColors.black,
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
    width: "100%",
    paddingVertical: ScaleFont(16),
    borderRadius: ScaleFont(10),
    marginTop: ScaleFont(25),
    borderBottomWidth: ScaleFont(6),
    elevation: ScaleFont(3),
  },
  confirmButtonText: {
    color: AppColors.white,
    textAlign: "center",
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
  },
});

export default TravelDateSelector;
