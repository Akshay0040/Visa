import React from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  Image,
  I18nManager,
  ViewStyle,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';
import { Images } from '../../assets/images';

export interface SearchInputProps {
  placeholder?: string;
  value?: string;
  onChangeText: (text: string) => void;
  autoFocus?: boolean;
  style?: ViewStyle;
}

const SearchInput: React.FC<SearchInputProps> = ({
  placeholder = 'Search...',
  value,
  onChangeText,
  autoFocus = false,
  style,
}) => (
  <View style={[styles.container, style]}>
    <TextInput
      style={[styles.input, I18nManager.isRTL && styles.inputRTL]}
      placeholder={placeholder}
      placeholderTextColor={AppColors.black_005}
      value={value}
      onChangeText={onChangeText}
      autoFocus={autoFocus}
      autoCorrect={false}
      returnKeyType="search"
    />
    <Image source={Images.searchIcon} style={styles.icon} resizeMode="contain" />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(14),
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(10),
    minHeight: ScaleFont(46),
  },
  input: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.black,
    padding: 0,
    textAlign: 'left',
  },
  inputRTL: {
    textAlign: 'right',
  },
  icon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    marginLeft: ScaleFont(8),
  },
});

export default SearchInput;
