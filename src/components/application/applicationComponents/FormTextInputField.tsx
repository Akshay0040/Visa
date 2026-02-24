import React from 'react';
import { View, Text, TextInput, I18nManager } from 'react-native';
import { AppColors } from '../../../common/Colors';

type FieldBaseProps = {
  label: string;
  error?: string;
  touched?: boolean;
  styles: any;
};

type Props = FieldBaseProps & {
  value: string;
  placeholder?: string;
  onChangeText: (v: string) => void;
  onBlur: () => void;
};

const FormTextInputField: React.FC<Props> = ({
  label,
  value,
  placeholder,
  onChangeText,
  onBlur,
  error,
  touched,
  styles,
}) => {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputContainer, error && touched && styles.inputError]}>
        <TextInput
          style={[styles.textInput, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor={AppColors.black_017}
        />
      </View>
      {error && touched && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

export default FormTextInputField;

