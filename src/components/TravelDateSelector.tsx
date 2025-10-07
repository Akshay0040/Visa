// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   Modal,
//   StyleSheet,
//   Dimensions,
//   Image,
// } from 'react-native';
// import { Fonts } from '../common/Fonts';
// import { ScaleFont } from '../common/ScaleFonts';
// import Icon from "react-native-vector-icons/MaterialIcons";

// const TravelDateSelector = ({ isVisible, onClose, onConfirm }) => {
//   const [selectedDate, setSelectedDate] = useState(null);
//   const [currentMonth, setCurrentMonth] = useState(new Date());

//   // Navigate months
//   const goToPreviousMonth = () => {
//     const newDate = new Date(currentMonth);
//     newDate.setMonth(newDate.getMonth() - 1);
//     setCurrentMonth(newDate);
//   };

//   const goToNextMonth = () => {
//     const newDate = new Date(currentMonth);
//     newDate.setMonth(newDate.getMonth() + 1);
//     setCurrentMonth(newDate);
//   };

//   // Select a date
//   const handleDateSelect = (date) => {
//     setSelectedDate(date);
//   };

//   // Quick selection logic
//   const handleQuickSelect = (option) => {
//     const today = new Date();
//     let date;
//     switch (option) {
//       case 'rightAway':
//         date = today;
//         break;
//       case 'nextWeek':
//         date = new Date();
//         date.setDate(today.getDate() + 7);
//         break;
//       case 'withinMonth':
//         date = new Date();
//         date.setMonth(today.getMonth() + 1);
//         break;
//       default:
//         date = today;
//     }
//     setSelectedDate(date);
//   };

//   // Format month-year
//   const formattedMonthYear = currentMonth.toLocaleString('default', {
//     month: 'long',
//     year: 'numeric',
//   });

//   // Generate dates for current month
//   const getDatesForMonth = (month) => {
//     const year = month.getFullYear();
//     const monthIndex = month.getMonth();

//     const firstDay = new Date(year, monthIndex, 1).getDay();
//     const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

//     const dates = [];

//     // Empty slots for alignment
//     for (let i = 0; i < firstDay; i++) {
//       dates.push(null);
//     }

//     for (let i = 1; i <= daysInMonth; i++) {
//       dates.push(i);
//     }

//     return dates;
//   };

//   const dates = getDatesForMonth(currentMonth);

//   return (
//     <Modal visible={isVisible} transparent={true} animationType="slide">
//       <View style={styles.overlay}>
//         <View style={styles.modalContent}>
//           <View style={styles.closeWrapper}>
//             <TouchableOpacity style={styles.closeCircle}>
//               <Icon name="close" size={24} color="#000000" />
//             </TouchableOpacity>
//           </View>
//           {/* Header */}
//           <View style={styles.header}>
//             <Text style={styles.headerTitle}>Select travel date or range</Text>
//             {/* <TouchableOpacity onPress={onClose}>
//               <Text style={styles.closeButton}>×</Text>
//             </TouchableOpacity> */}
//           </View>

//           {/* Calendar Navigation */}
//           <View style={styles.calendarNav}>
//             <TouchableOpacity onPress={goToPreviousMonth}>
//               <Image
//                 source={require('../assets/date_left_arrow.png')}  // adjust path if needed
//                 style={styles.navArrowImage}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>

//             <Text style={styles.monthYear}>{formattedMonthYear}</Text>

//             <TouchableOpacity onPress={goToNextMonth}>
//               <Image
//                 source={require('../assets/date_right_arrow.png')} // adjust path if needed
//                 style={styles.navArrowImage}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//           </View>


//           {/* Calendar Grid */}
//           <View style={styles.calendarGrid}>
//             <View style={styles.daysOfWeek}>
//               {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day) => (
//                 <Text key={day} style={styles.dayLabel}>
//                   {day}
//                 </Text>
//               ))}
//             </View>

//             <View style={styles.datesGrid}>
//               {dates.map((dateNum, index) => {
//                 if (!dateNum) {
//                   return <View key={index} style={styles.dateCell} />; // Empty cell
//                 }

//                 const isSelected =
//                   selectedDate &&
//                   selectedDate.getDate() === dateNum &&
//                   selectedDate.getMonth() === currentMonth.getMonth() &&
//                   selectedDate.getFullYear() === currentMonth.getFullYear();

//                 return (
//                   <TouchableOpacity
//                     key={index}
//                     style={[styles.dateCell, isSelected && styles.selectedDate]}
//                     onPress={() =>
//                       handleDateSelect(
//                         new Date(
//                           currentMonth.getFullYear(),
//                           currentMonth.getMonth(),
//                           dateNum
//                         )
//                       )
//                     }
//                   >
//                     <Text
//                       style={[styles.dateText, isSelected && styles.selectedDateText]}
//                     >
//                       {dateNum}
//                     </Text>
//                   </TouchableOpacity>
//                 );
//               })}
//             </View>
//           </View>

//           {/* Quick Selection Buttons */}
//           <View style={styles.quickSelectButtons}>
//             <TouchableOpacity
//               style={styles.quickSelectButton}
//               onPress={() => handleQuickSelect('rightAway')}
//             >
//               <Text style={styles.quickSelectButtonText}>Right away</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={styles.quickSelectButton}
//               onPress={() => handleQuickSelect('nextWeek')}
//             >
//               <Text style={styles.quickSelectButtonText}>By next week</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={styles.quickSelectButton}
//               onPress={() => handleQuickSelect('withinMonth')}
//             >
//               <Text style={styles.quickSelectButtonText}>Within a month</Text>
//             </TouchableOpacity>
//           </View>

//           {/* Confirm Button */}
//           <TouchableOpacity
//             style={styles.confirmButton}
//             onPress={() => onConfirm(selectedDate)}
//           >
//             <Text style={styles.confirmButtonText}>Confirm travel date</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// const styles = StyleSheet.create({
//   overlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',
//   },
//   closeCircle: {
//         backgroundColor: "#fff",
//         width: 33.67,
//         height: 33.67,
//         borderRadius: 21,
//         alignItems: "center",
//         justifyContent: "center",
//         shadowColor: "#000",
//         shadowOffset: { width: 0, height: 3 },
//         shadowOpacity: 0.3,
//         shadowRadius: 3,
//         elevation: 5,
//     },
//   closeWrapper: {
//     alignItems: "center",
//     position: "absolute",
//     top: -45,
//     left: 0,
//     right: 0,
//   },
//   navArrowImage: {
//     width: 24,   // adjust size as needed
//     height: 24,
//   },
//   modalContent: {
//     backgroundColor: 'white',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     padding: 20,
//     maxHeight: Dimensions.get('window').height * 0.8,
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   headerTitle: {
//     fontSize: ScaleFont(16),
//     color: "#003669",
//     fontFamily: Fonts.PoppinsSemiBold,

//   },
//   closeButton: {
//     fontSize: 24,
//     fontWeight: 'bold',
//   },
//   calendarNav: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   navArrow: {
//     fontSize: 20,
//     fontWeight: 'bold',
//   },
//   monthYear: {
//     fontSize: ScaleFont(14),
//     fontFamily: Fonts.PoppinsMedium,
//     color: "#494E50",
//   },
//   calendarGrid: {

//   },
//   daysOfWeek: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     marginBottom: 10,
//     backgroundColor:'#F5F7FA',
//     padding:10,
//   },
//   dayLabel: {
//     fontSize: ScaleFont(14),

//   },
//   datesGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-around',
//   },
//   dateCell: {
//     width: '14%',
//     aspectRatio: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderRadius: 5,
//     marginVertical: 2,
//   },
//   selectedDate: {
//     backgroundColor: '#007AFF',
//   },
//   dateText: {
//     fontSize: 16,
//   },
//   selectedDateText: {
//     color: 'white',
//   },
//   quickSelectButtons: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 20,
//   },
//   quickSelectButton: {
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 5,
//   },
//   quickSelectButtonText: {
//     fontSize: 14,
//   },
//   confirmButton: {
//     backgroundColor: '#007AFF',
//     paddingVertical: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//   },
//   confirmButtonText: {
//     color: 'white',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
// });

// export default TravelDateSelector;


import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import { Calendar } from 'react-native-calendars';
import Icon from "react-native-vector-icons/MaterialIcons";


const TravelDateSelector = ({ isVisible, onClose, onConfirm }) => {
  const [selectedDate, setSelectedDate] = useState('');

  // Quick selection logic
  const handleQuickSelect = (option) => {
    const today = new Date();
    let date;
    switch (option) {
      case 'rightAway':
        date = today;
        break;
      case 'nextWeek':
        date = new Date();
        date.setDate(today.getDate() + 7);
        break;
      case 'withinMonth':
        date = new Date();
        date.setMonth(today.getMonth() + 1);
        break;
      default:
        date = today;
    }
    const dateString = date.toISOString().split('T')[0]; // yyyy-mm-dd
    setSelectedDate(dateString);
  };

  return (
    <Modal visible={isVisible} transparent={true} animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
           <Text style={styles.headerTitle}>Select travel date or range</Text>
          {/* Header */}

          <View style={styles.closeWrapper}>
            {/* <Text style={styles.headerTitle}>Select travel date or range</Text> */}
            <TouchableOpacity style={styles.closeCircle}>
              <Icon name="close" size={24} color="#000000" />
            </TouchableOpacity>
          </View>

          {/* Calendar */}
          <Calendar
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={{
              [selectedDate]: { selected: true, selectedColor: '#007AFF' },
            }}
             monthFormat=""
            theme={{
              todayTextColor: '#007AFF',
              arrowColor: '#007AFF',
              textDayFontFamily: Fonts.PoppinsRegular,
              textMonthFontFamily: Fonts.PoppinsMedium,
              textDayHeaderFontFamily: Fonts.PoppinsMedium,
            }}
          />
          {/* Confirm Button */}
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => onConfirm(selectedDate)}
          >
            <Text style={styles.confirmButtonText}>Confirm travel date</Text>
          </TouchableOpacity>
        </View>
      </View>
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
