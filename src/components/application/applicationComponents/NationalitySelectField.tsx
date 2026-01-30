import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { Images } from '../../../assets/images';

type FieldBaseProps = {
  label: string;
  error?: string;
  touched?: boolean;
  styles: any;
};

type Props = FieldBaseProps & {
  value: string;
  placeholder: string;
  flagUri?: string;
  onPress: () => void;
};

const NationalitySelectField: React.FC<Props> = ({
  label,
  value,
  placeholder,
  flagUri,
  onPress,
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
        {!!flagUri && (
          <Image source={{ uri: flagUri }} style={styles.flagIcon} resizeMode="stretch" />
        )}
        <Text style={[styles.textInput, { paddingVertical: 0 }]}>
          {value || placeholder}
        </Text>
        <Image source={Images.downArrowIcon} style={styles.dropdownIcon} />
      </TouchableOpacity>
      {error && touched && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

export default NationalitySelectField;

