import React from 'react';
import { View, Text, TouchableOpacity, TextInput, Image, I18nManager } from 'react-native';
import { Images } from '../../../assets/images';
import { AppColors } from '../../../common/Colors';

type FieldBaseProps = {
  label: string;
  error?: string;
  touched?: boolean;
  styles: any;
};

type Props = FieldBaseProps & {
  value: string;
  placeholder: string;
  onPress: () => void;
  placeholderTextColor?: string;
};

const DatePickerField: React.FC<Props> = ({
  label,
  value,
  placeholder,
  onPress,
  placeholderTextColor,
  error,
  touched,
  styles,
}) => {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TouchableOpacity
        style={[styles.inputContainer, error && touched && styles.inputError]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <TextInput
          style={[styles.textInput, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
          value={value}
          editable={false}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor ?? AppColors.black_017}
        />
        <Image source={Images.calendarIcon} style={styles.calendarIcon} />
      </TouchableOpacity>
      {error && touched && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

export default DatePickerField;

