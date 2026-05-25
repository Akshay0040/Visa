import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';
import ChatbotLauncher from '../homescreen/ChatbotLauncher';

type Props = {
  hideChatbotLauncher?: boolean;
  onChooseCity: () => void;
  onMeasureHeight?: (height: number) => void;
  disabled?: boolean;
};

// Appointment-mode sticky footer. Mirrors StickyApplyNowBar's chrome (absolute
// bottom bar + floated chatbot launcher) but with a single "Choose appointment
// city" CTA that opens the city sheet for the active slot (Figma direction).
const AppointmentStickyBar: React.FC<Props> = ({
  hideChatbotLauncher,
  onChooseCity,
  onMeasureHeight,
  disabled,
}) => {
  const safeAreaInsets = useSafeAreaInsets();
  const [barHeight, setBarHeight] = useState(0);

  return (
    <View
      style={styles.container}
      onLayout={event => onMeasureHeight?.(event.nativeEvent.layout.height)}
    >
      {hideChatbotLauncher === false && (
        <View
          style={[
            styles.chatbotWrapper,
            { bottom: barHeight + ScaleFont(20) + safeAreaInsets.bottom },
          ]}
        >
          <ChatbotLauncher fromLauncher={true} />
        </View>
      )}
      <View
        onLayout={event => setBarHeight(event.nativeEvent.layout.height)}
      >
        <TouchableOpacity
          style={[styles.button, disabled && styles.buttonDisabled]}
          activeOpacity={0.85}
          disabled={disabled}
          onPress={onChooseCity}
        >
          <Text style={styles.buttonText}>Choose appointment city</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default AppointmentStickyBar;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: AppColors.white,
    borderTopWidth: ScaleFont(1),
    borderTopColor: AppColors.blue_002,
    paddingHorizontal: ScaleFont(28),
    paddingTop: ScaleFont(16),
    paddingBottom: ScaleFont(20),
  },
  chatbotWrapper: {
    position: 'absolute',
    right: ScaleFont(10),
    zIndex: 1000,
  },
  button: {
    width: '100%',
    backgroundColor: AppColors.blue_015,
    paddingVertical: ScaleFont(14),
    borderRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: AppColors.blue_012,
    borderBottomColor: AppColors.blue_012,
  },
  buttonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
    textAlign: 'center',
  },
});
