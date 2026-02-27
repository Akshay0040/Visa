import React, { useEffect, useState } from 'react';
import {
  I18nManager,
  Image,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';
import DatePickerModal from './DatePickerModal';
import DropdownModal from './DropdownModal';
import MultiSelectModal from './MultiSelectModal';
import { Images } from '../../assets/images';

export type Option = { value: string; label?: string; flag?: string };

type FieldType =
  | 'text'
  | 'textarea'
  | 'dropdown'
  | 'multiselect'
  | 'radio'
  | 'toggle'
  | 'datepicker';

type Props = {
  type: FieldType;
  label?: string;
  placeholder?: string;
  required?: boolean;
  helperText?: string;
  value?: any;
  onChange?: (v: any) => void;
  options?: Option[];
  minDate?: string;
  maxDate?: string;
};

const FormField: React.FC<Props> = ({
  type,
  label,
  placeholder,
  required,
  helperText,
  value,
  onChange,
  options = [],
  minDate,
  maxDate,
}) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<any>(
    type === 'multiselect' ? (value ?? []) : value ?? ''
  );
  const [dateOpen, setDateOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(type === 'multiselect' ? (value ?? []) : value ?? '');
    }
  }, [open, value, type]);

  const commit = () => {
    onChange?.(draft);
    setOpen(false);
  };

  if (type === 'text' || type === 'textarea') {
    return (
      <View style={styles.fieldBlock}>
        {label ? (
          <View style={styles.labelWrap}>
            <Text style={styles.labelText}>
              {label}
              {required ? <Text style={styles.required}>*</Text> : null}
            </Text>
            {helperText ? (
              <Text style={styles.helperText}>{helperText}</Text>
            ) : null}
          </View>
        ) : null}

        <View style={[styles.inputRow, type === 'textarea' && styles.textAreaRow]}>
          <TextInput
            value={value}
            onChangeText={v => onChange?.(v)}
            placeholder={placeholder}
            placeholderTextColor={AppColors.black_005}
            style={[styles.textArea, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
            multiline={type === 'textarea'}
            textAlignVertical={type === 'textarea' ? 'top' : 'center'}
          />
        </View>
      </View>
    );
  }

  if (type === 'radio') {
    return (
      <View style={styles.fieldBlock}>
        {label ? (
          <Text style={styles.labelText}>
            {label}
            {required ? <Text style={styles.required}>*</Text> : null}
          </Text>
        ) : null}
        <View style={styles.radioRow}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.85}
              style={styles.radioOption}
              onPress={() => onChange?.(opt.value)}
            >
              <View
                style={[
                  styles.radioOuter,
                  value === opt.value && styles.radioOuterSelected,
                ]}
              >
                {value === opt.value && <View style={styles.radioInner} />}
              </View>
              <Text style={styles.radioLabel}>{opt.label ?? opt.value}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  if (type === 'toggle') {
    return (
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Switch
          value={!!value}
          onValueChange={v => onChange?.(v)}
          trackColor={{ false: AppColors.black_005, true: AppColors.blue_001 }}
          thumbColor={AppColors.white}
          ios_backgroundColor={AppColors.black_005}
        />
      </View>
    );
  }

  // dropdown / multiselect / datepicker use modal behaviour
  return (
    <View style={styles.fieldBlock}>
      {label ? (
        <Text style={styles.labelText}>
          {label}
          {required ? <Text style={styles.required}>*</Text> : null}
        </Text>
      ) : null}

      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.inputRow}
        onPress={() => {
          if (type === 'datepicker') setDateOpen(true);
          else setOpen(true);
        }}
      >
        {type === 'multiselect' ? (
          (value?.length ?? 0) > 0 ? (
            <View style={styles.chipContainer}>
              {value.slice(0, 2).map((val: string) => {
                const label =
                  options.find(o => o.value === val)?.label ?? val;

                return (
                  <View key={val} style={styles.chip}>
                    <Text style={styles.chipText}>{label}</Text>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={(e) => {
                        e.stopPropagation();
                        const updated = value.filter((v: string) => v !== val);
                        onChange?.(updated);
                      }}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Image
                        source={Images.closeTravelDetailsIcon}
                        style={styles.closeBtnIcon}
                      />
                    </TouchableOpacity>
                  </View>
                );
              })}

              {value.length > 2 && (
                <Text style={styles.moreText}>+{value.length - 2} more</Text>
              )}
            </View>
          ) : (
            <Text style={[styles.inputValue, styles.placeholder]}>
              {placeholder}
            </Text>
          )
        ) : (
          <Text style={[styles.inputValue, !value ? styles.placeholder : null]}>
            {value || placeholder}
          </Text>
        )}
        <View style={styles.trailingIcon}>
          {type === 'datepicker' ? <Image source={Images.calendarTravelDetailsIcon} style={styles.calendarTravelDetailsIcon} /> : <Image source={Images.dropdownTravelDetailsIcon} style={styles.dropdownTravelDetailsIcon} />}
        </View>
      </TouchableOpacity>

      {/* Date picker modal */}
      {type === 'datepicker' ? (
        <DatePickerModal
          isVisible={dateOpen}
          onClose={() => setDateOpen(false)}
          onSelect={dateString => {
            setDateOpen(false);
            onChange?.(dateString);
          }}
          minDate={minDate}
          maxDate={maxDate}
          title={label}
        />
      ) : null}

      {/* Options modal for dropdown / multiselect */}
      {type === 'dropdown' && (
        <DropdownModal
          visible={open}
          onClose={() => setOpen(false)}
          title={label}
          options={options}
          initialSelected={draft}
          onApply={v => {
            onChange?.(v);
            setOpen(false);
          }}
        />
      )}

      {type === 'multiselect' && (
        <MultiSelectModal
          visible={open}
          onClose={() => setOpen(false)}
          title={label}
          options={options}
          initialSelected={draft}
          onApply={v => {
            onChange?.(v);
            setOpen(false);
          }}
        />
      )}
    </View>
  );
};

export default FormField;

const styles = StyleSheet.create({
  fieldBlock: {
    width: '100%',
    gap: ScaleFont(10),
  },
  labelWrap: { gap: ScaleFont(4) },
  labelText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.white_004,
  },
  required: { color: AppColors.red_006 ?? '#BB0F0C' },
  helperText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.white_004,
  },
  inputRow: {
    height: ScaleFont(46),
    borderRadius: ScaleFont(14),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(10),
    backgroundColor: AppColors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputValue: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  placeholder: { color: AppColors.black_005 },
  trailingIcon: { width: ScaleFont(24), height: ScaleFont(24), alignItems: 'flex-end', justifyContent: 'center' },

  textAreaRow: { height: ScaleFont(100), alignItems: 'flex-start' },
  textArea: { flex: 1, width: '100%', fontFamily: Fonts.PoppinsRegular, fontSize: ScaleFont(14), color: AppColors.blue_003, padding: 0 },

  radioRow: { flexDirection: 'row', gap: ScaleFont(20), alignItems: 'center' },
  radioOption: { flexDirection: 'row', alignItems: 'center', gap: ScaleFont(10) },
  radioOuter: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(100),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.black_012,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: { borderColor: AppColors.blue_001 },
  radioInner: { width: ScaleFont(9), height: ScaleFont(9), borderRadius: ScaleFont(100), backgroundColor: AppColors.blue_001 },
  radioLabel: { fontFamily: Fonts.PoppinsRegular, fontSize: ScaleFont(14), color: AppColors.blue_003 },

  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggleLabel: { fontFamily: Fonts.PoppinsRegular, fontSize: ScaleFont(14), color: AppColors.white_004 },

  countriesOverlay: { flex: 1 },
  countriesBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  countriesStack: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'flex-end' },
  countriesCloseCircle: { backgroundColor: AppColors.white, borderRadius: ScaleFont(100), padding: ScaleFont(10), marginBottom: ScaleFont(10) },
  countriesCloseButton: { width: ScaleFont(18), height: ScaleFont(18), alignItems: 'center', justifyContent: 'center' },
  countriesSheet: { width: '100%', backgroundColor: AppColors.white, borderTopLeftRadius: ScaleFont(30), borderTopRightRadius: ScaleFont(30), overflow: 'hidden' },
  countriesSheetInner: { paddingTop: ScaleFont(30), paddingHorizontal: ScaleFont(30), paddingBottom: ScaleFont(20), gap: ScaleFont(20) },
  countriesHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countriesTitle: { fontFamily: Fonts.PoppinsSemiBold, fontSize: ScaleFont(16), color: AppColors.blue_003 },
  countriesList: { gap: ScaleFont(24) },
  countryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countryLeft: { flexDirection: 'row', alignItems: 'center', gap: ScaleFont(10) },
  countryFlag: { fontSize: ScaleFont(14), width: ScaleFont(14), height: ScaleFont(14), textAlign: 'center' },
  countryName: { fontFamily: Fonts.PoppinsRegular, fontSize: ScaleFont(12), lineHeight: ScaleFont(22), color: AppColors.blue_005 },
  countriesFooter: { borderTopWidth: 1, borderTopColor: AppColors.blue_002, paddingTop: ScaleFont(10), paddingBottom: ScaleFont(20), paddingHorizontal: ScaleFont(30), backgroundColor: AppColors.white },
  continueButton: { height: ScaleFont(50), borderRadius: ScaleFont(10), backgroundColor: AppColors.blue_001, alignItems: 'center', justifyContent: 'center', borderBottomWidth: ScaleFont(4), borderBottomColor: 'rgba(0,0,0,0.25)' },
  continueButtonText: { fontFamily: Fonts.PoppinsMedium, fontSize: ScaleFont(14), color: AppColors.white },
  squareCheckbox: { width: ScaleFont(16), height: ScaleFont(16), borderRadius: ScaleFont(4), alignItems: 'center', justifyContent: 'center' },
  squareCheckboxOn: { backgroundColor: AppColors.blue_001 },
  squareCheckboxOff: { backgroundColor: AppColors.blue_012 },
  calendarTravelDetailsIcon: { width: ScaleFont(18), height: ScaleFont(18), resizeMode: 'contain' },
  dropdownTravelDetailsIcon: { width: ScaleFont(9), height: ScaleFont(9), resizeMode: 'contain' },
  closeBtnIcon: { width: ScaleFont(8), height: ScaleFont(8), resizeMode: 'contain' },
  chipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: ScaleFont(6),
    flex: 1,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.blue_002,
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(2),
    borderRadius: ScaleFont(20),
  },
  chipText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    marginRight: ScaleFont(6),
  },
  chipCross: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  moreText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
});
