import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';

interface ApplicationFooterProps {
  onNextPress: () => void;
  isNextEnabled: boolean;
  nextButtonText?: string;
}

const ApplicationFooter: React.FC<ApplicationFooterProps> = ({
  onNextPress,
  isNextEnabled,
  nextButtonText = 'Next',
}) => {

  return (
    <View style={styles.container}>
      {/* Next Button */}
      <TouchableOpacity
        style={[
          styles.nextButton,
          isNextEnabled ? styles.nextButtonEnabled : styles.nextButtonDisabled,
        ]}
        onPress={onNextPress}
        disabled={!isNextEnabled}
        activeOpacity={isNextEnabled ? 0.8 : 1}
      >
        <Text
          style={[
            styles.nextButtonText,
            isNextEnabled ? styles.nextButtonTextEnabled : styles.nextButtonTextDisabled,
          ]}
        >
          {nextButtonText}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ApplicationFooter;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: ScaleFont(30),
    paddingBottom: Platform.OS === 'ios' ? ScaleFont(35) : ScaleFont(40),
  },
  nextButton: {
    width: '100%',
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonEnabled: {
    backgroundColor: '#0080FF',
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
  },
  nextButtonDisabled: {
    backgroundColor: '#BDBFC1',
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0000001c',
  },
  nextButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
  },
  nextButtonTextEnabled: {
    color: '#FFFFFF',
  },
  nextButtonTextDisabled: {
    color: '#FFFFFF',
  },
});
