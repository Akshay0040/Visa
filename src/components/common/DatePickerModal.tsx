import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Image,
  I18nManager,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import MonthYearPickerModal from '../homescreen/MonthYearPickerModal';
import { useTranslation } from 'react-i18next';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

type DatePickerModalProps = {
  isVisible: boolean;
  onClose: () => void;
  onSelect: (date: string) => void;
  maxDate?: string; // ISO date string - no dates after this
  minDate?: string; // ISO date string - no dates before this
  title?: string;
};

const DatePickerModal: React.FC<DatePickerModalProps> = ({
  isVisible,
  onClose,
  onSelect,
  maxDate,
  minDate,
  title,
}) => {
  const { t } = useTranslation();
  const defaultTitle = title || t('select_date');
  const today = new Date().toISOString().split('T')[0];
  const maxAllowedDate = maxDate || today; // Default to today (no future dates)
  const minAllowedDate = minDate; // Optional minimum date
  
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

  useEffect(() => {
    LocaleConfig.locales['custom'] = {
      monthNames: [
        t('month_january'), t('month_february'), t('month_march'), t('month_april'), t('month_may'), t('month_june'),
        t('month_july'), t('month_august'), t('month_september'), t('month_october'), t('month_november'), t('month_december')
      ],
      monthNamesShort: [
        t('month_jan'), t('month_feb'), t('month_mar'), t('month_apr'), t('month_may'), t('month_jun'),
        t('month_jul'), t('month_aug'), t('month_sep'), t('month_oct'), t('month_nov'), t('month_dec')
      ],
      dayNames: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      dayNamesShort: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      today: t('today')
    };

    LocaleConfig.defaultLocale = 'custom';
  }, [t]);

  const handleDayPress = (day: any) => {
    const selectedDateStr = day.dateString;
    const selectedDate = new Date(selectedDateStr);
    const maxDateObj = new Date(maxAllowedDate);
    
    // Check if selected date is after maxDate
    if (selectedDate > maxDateObj) {
      return; // Don't allow dates after maxDate
    }
    
    // Check if selected date is before minDate (if specified)
    if (minAllowedDate) {
      const minDateObj = new Date(minAllowedDate);
      if (selectedDate < minDateObj) {
        return; // Don't allow dates before minDate
      }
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
          <Text style={styles.headerTitle}>{defaultTitle}</Text>
          
          <View style={styles.closeWrapper}>
            <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
              <Icon name="close" size={24} color={AppColors.black} />
            </TouchableOpacity>
          </View>

          <View style={styles.calendarView}>
            <Calendar
              key={calendarKey}
              current={currentMonth}
              style={{ height: 6 * 70 }}
              maxDate={maxAllowedDate}
              minDate={minAllowedDate}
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
                // ✅ Check if arrow should be disabled
                const isRightArrow = direction === 'right';
                const isLeftArrow = direction === 'left';
                
                // Check if right arrow should be disabled (when current month >= maxDate month)
                let isRightDisabled = false;
                if (isRightArrow) {
                  const currentMonthDate = new Date(currentMonth);
                  const maxDateObj = new Date(maxAllowedDate);
                  // Get the first day of next month
                  const nextMonth = new Date(currentMonthDate);
                  nextMonth.setMonth(nextMonth.getMonth() + 1);
                  // Disable if next month would be after maxDate
                  if (nextMonth > maxDateObj) {
                    isRightDisabled = true;
                  }
                }
                
                // Check if left arrow should be disabled (when current month <= minDate month)
                let isLeftDisabled = false;
                if (isLeftArrow && minAllowedDate) {
                  const currentMonthDate = new Date(currentMonth);
                  const minDateObj = new Date(minAllowedDate);
                  // Get the first day of previous month
                  const prevMonth = new Date(currentMonthDate);
                  prevMonth.setMonth(prevMonth.getMonth() - 1);
                  // Disable if previous month would be before minDate
                  if (prevMonth < minDateObj) {
                    isLeftDisabled = true;
                  }
                }
                
                const isDisabled = isRightArrow ? isRightDisabled : isLeftDisabled;
                
                return (
                  <Image
                    source={
                      direction === 'left'
                        ? Images.dateLeftArrowIcon
                        : Images.dateRightArrowIcon
                    }
                    style={[
                      styles.arrowImage,
                      isDisabled && styles.arrowImageDisabled, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                    ]}
                  />
                );
              }}
              onPressArrowLeft={(subtractMonth) => {
                const newMonth = new Date(currentMonth);
                newMonth.setMonth(newMonth.getMonth() - 1);
                // Check if new month is before minDate
                if (minAllowedDate) {
                  const minDateObj = new Date(minAllowedDate);
                  if (newMonth < minDateObj) {
                    return; // Don't allow going before minDate
                  }
                }
                subtractMonth();
                setCurrentMonth(newMonth.toISOString().slice(0, 10));
              }}
              onPressArrowRight={(addMonth) => {
                const newMonth = new Date(currentMonth);
                newMonth.setMonth(newMonth.getMonth() + 1);
                const maxDateObj = new Date(maxAllowedDate);
                // ✅ Only allow going forward if resulting month is not after maxDate
                // This prevents navigation to future months when maxDate is today (Date of Birth)
                if (newMonth <= maxDateObj) {
                  addMonth();
                  setCurrentMonth(newMonth.toISOString().slice(0, 10));
                } else {
                  // ✅ Don't allow navigation if we're already at or past maxDate
                  return;
                }
              }}
              theme={{
                textSectionTitleColor: AppColors.black_020,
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
                    backgroundColor: AppColors.white_015,
                    paddingVertical: 8,
                    borderRadius: 6,
                  },
                  dayHeader: {
                    flex: 1,
                    textAlign: 'center',
                    color: AppColors.black_020,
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
                const isAfterMax = current > maxDateObj;
                const isBeforeMin = minAllowedDate ? current < new Date(minAllowedDate) : false;
                const isDisabled = isAfterMax || isBeforeMin;

                const isInCurrentMonth =
                  new Date(currentMonth).getMonth() === current.getMonth();

                let textColor = AppColors.black;
                if (!isInCurrentMonth) textColor = AppColors.black_010;
                if (isToday) textColor = AppColors.blue_001;
                if (isSelected) textColor = 'white';
                if (isDisabled) textColor = AppColors.black_010;

                return (
                  <TouchableOpacity
                    disabled={isDisabled}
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
          
          // Prevent selecting dates beyond maxDate
          if (year > maxYear || (year === maxYear && month > maxMonth)) {
            return;
          }
          
          // Prevent selecting dates before minDate if specified
          if (minAllowedDate) {
            const minDateObj = new Date(minAllowedDate);
            const minYear = minDateObj.getFullYear();
            const minMonth = minDateObj.getMonth();
            if (year < minYear || (year === minYear && month < minMonth)) {
              return;
            }
          }
          
          const newDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
          setCurrentMonth(newDate);
          setCalendarKey(prev => prev + 1);
        }}
        minYear={minAllowedDate ? new Date(minAllowedDate).getFullYear() : undefined}
        maxYear={new Date(maxAllowedDate).getFullYear()}
        allowPastYears={minAllowedDate ? new Date(minAllowedDate) < new Date(today) : false}
        allowFutureYears={new Date(maxAllowedDate) > new Date(today)}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: AppColors.black_064,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    color: AppColors.blue_004,
    fontFamily: Fonts.PoppinsSemiBold,
    marginBottom: 20,
  },
  headerTitle1: {
    fontSize: ScaleFont(14),
    color: AppColors.black_021,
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
    backgroundColor: AppColors.white,
    width: ScaleFont(33.67),
    height: ScaleFont(33.67),
    borderRadius: ScaleFont(21),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: AppColors.black,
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
  arrowImageDisabled: {
    opacity: 0.3,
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
    backgroundColor: AppColors.blue_031,
  },
  dayText: {
    fontFamily: Fonts.PoppinsRegular,
  },
  todayDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: AppColors.blue_031,
    marginTop: -5,
  },
});

export default DatePickerModal;

