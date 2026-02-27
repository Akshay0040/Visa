import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { AppColors } from '../../../common/Colors';
import FormField from '../../common/FormField';
import { Images } from '../../../assets/images';

type ScreenId =
  | 'travel-details-list'
  | 'travel-details-add'
  | 'travel-details-confirm';

export type TravelDetailsFormValues = {
  travelDate?: string;
  reasonOfTravel?: string;
  countriesToBeVisited?: string[];
  travelledInternationally?: 'yes' | 'no';
  itineraryDetails?: string;
  saveForFuture?: boolean;
};

type Props = {
  currentScreenId: ScreenId;
  initialValues?: TravelDetailsFormValues;
  onFieldUpdate?: (id: keyof TravelDetailsFormValues, value: any) => void;
};

const REASON_OPTIONS = ['Business', 'Tourism', 'Family visit', 'Medical'];
const COUNTRY_OPTIONS: Array<{ code: string; flag: string; label: string }> = [
  { code: 'UAE', flag: '🇦🇪', label: 'UAE' },
  { code: 'Japan', flag: '🇯🇵', label: 'Japan' },
  { code: 'USA', flag: '🇺🇸', label: 'USA' },
  { code: 'Russia', flag: '🇷🇺', label: 'Russia' },
  { code: 'Australia', flag: '🇦🇺', label: 'Australia' },
  { code: 'Germany', flag: '🇩🇪', label: 'Germany' },
];

const TravelDetailsStep: React.FC<Props> = ({
  currentScreenId,
  initialValues,
  onFieldUpdate,
}) => {
  const { t } = useTranslation();

  if (currentScreenId !== 'travel-details-list') {
    return (
      <View style={styles.placeholderWrap}>
        <Text style={styles.placeholderText}></Text>
      </View>
    );
  }

  const [travelDate, setTravelDate] = useState(initialValues?.travelDate ?? '');
  const [reasonOfTravel, setReasonOfTravel] = useState(
    initialValues?.reasonOfTravel ?? 'Business',
  );
  const [countries, setCountries] = useState<string[]>(
    initialValues?.countriesToBeVisited ?? ['UAE', 'USA'],
  );
  const [travelledInternationally, setTravelledInternationally] = useState<
    'yes' | 'no'
  >(initialValues?.travelledInternationally ?? 'yes');
  const [itineraryDetails, setItineraryDetails] = useState(
    initialValues?.itineraryDetails ?? '',
  );
  const [saveForFuture, setSaveForFuture] = useState(
    initialValues?.saveForFuture ?? true,
  );

  const update = <K extends keyof TravelDetailsFormValues>(
    key: K,
    value: TravelDetailsFormValues[K],
  ) => onFieldUpdate?.(key, value);

  const toggleCountry = (code: string) => {
    setCountries(prev => {
      const exists = prev.includes(code);
      const next = exists ? prev.filter(c => c !== code) : [...prev, code];
      update('countriesToBeVisited', next);
      return next;
    });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Secure info banner */}
      <View style={styles.infoBanner}>
        <View style={styles.infoIconWrap}>
          <Image source={Images.travelDetailsIcon} style={styles.infoIcon} />
        </View>
        <Text style={styles.infoText}>
          {t('travel_details_secure_note')}
        </Text>
      </View>

      {/* Dynamic form fields (rendered via FormField) */}
      <FormField
        type="datepicker"
        label={t('travel_details_travel_date')}
        required
        helperText={t('travel_details_travel_date_helper')}
        value={travelDate}
        onChange={v => {
          setTravelDate(v);
          update('travelDate', v);
        }}
        placeholder={t('travel_details_select_date')}
        minDate={new Date().toISOString().split('T')[0]}
        maxDate={new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().split('T')[0]}
      />

      <FormField
        type="dropdown"
        label={t('travel_details_reason')}
        value={reasonOfTravel}
        onChange={v => {
          setReasonOfTravel(v);
          update('reasonOfTravel', v);
        }}
        options={REASON_OPTIONS.map(opt => ({ value: opt, label: opt }))}
      />

      <FormField
        type="multiselect"
        label={t('travel_details_countries')}
        value={countries}
        onChange={v => {
          setCountries(v);
          update('countriesToBeVisited', v);
        }}
        options={COUNTRY_OPTIONS.map(c => ({ value: c.code, label: c.label, flag: c.flag }))}
      />

      <FormField
        type="radio"
        label={t('travel_details_international_question')}
        value={travelledInternationally}
        onChange={v => {
          setTravelledInternationally(v);
          update('travelledInternationally', v);
        }}
        options={[{ value: 'yes', label: t('yes', { defaultValue: 'Yes' }) }, { value: 'no', label: t('no', { defaultValue: 'No' }) }]}
      />

      <FormField
        type="textarea"
        label={t('travel_details_itinerary')}
        value={itineraryDetails}
        onChange={v => {
          setItineraryDetails(v);
          update('itineraryDetails', v);
        }}
        placeholder={t('travel_details_add_comment')}
      />

      <FormField
        type="toggle"
        label={t('travel_details_save_future')}
        value={saveForFuture}
        onChange={v => {
          setSaveForFuture(v);
          update('saveForFuture', v);
        }}
      />

    </ScrollView>
  );
};

export default TravelDetailsStep;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(16),
    paddingBottom: ScaleFont(24),
    gap: ScaleFont(20),
  },

  placeholderWrap: {
    paddingHorizontal: ScaleFont(30),
    paddingVertical: ScaleFont(24),
  },
  placeholderText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_025,
  },

  infoBanner: {
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(10),
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ScaleFont(14),
  },
  infoIconWrap: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    borderRadius: ScaleFont(100),
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_019,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: ScaleFont(2),
  },
  infoText: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_012, // #292F36
    lineHeight: ScaleFont(16),
  },

  fieldBlock: {
    width: '100%',
    gap: ScaleFont(10),
  },
  labelWrap: {
    gap: ScaleFont(4),
  },
  labelText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.white_004, // #707478
  },
  required: {
    color: AppColors.red_006 ?? '#BB0F0C',
  },
  helperText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.white_004,
  },

  inputRow: {
    height: ScaleFont(46),
    borderRadius: ScaleFont(14),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007, // #F2F2F8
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
  placeholder: {
    color: AppColors.black_005, // #B5B5B5
  },
  trailingIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    alignItems: 'flex-end',
    justifyContent: 'center',
  },

  chipsWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    overflow: 'hidden',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(100),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(2),
    gap: ScaleFont(8),
  },
  chipText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  chipClose: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },

  radioRow: {
    flexDirection: 'row',
    gap: ScaleFont(20),
    alignItems: 'center',
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
  },
  radioOuter: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(100),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.black_012, // will be overridden for selected
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: AppColors.blue_001,
  },
  radioInner: {
    width: ScaleFont(9),
    height: ScaleFont(9),
    borderRadius: ScaleFont(100),
    backgroundColor: AppColors.blue_001,
  },
  radioLabel: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },

  textAreaRow: {
    height: ScaleFont(100),
    alignItems: 'flex-start',
  },
  textArea: {
    flex: 1,
    width: '100%',
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    padding: 0,
  },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleLabel: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.white_004,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: ScaleFont(24),
  },
  modalCard: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(14),
    padding: ScaleFont(16),
    gap: ScaleFont(8),
  },
  modalTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(8),
    textAlign: 'left',
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(12),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: AppColors.black_003,
  },
  modalRowText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  modalDone: {
    marginTop: ScaleFont(10),
    height: ScaleFont(44),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDoneText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
  // ---- Countries modal (Figma 15059:26186) ----
  countriesOverlay: { flex: 1 },
  countriesBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  countriesStack: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  countriesCloseCircle: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(100),
    padding: ScaleFont(10),
    marginBottom: ScaleFont(10),
  },
  countriesCloseButton: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    alignItems: 'center',
    justifyContent: 'center',
  },
  countriesSheet: {
    width: '100%',
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    overflow: 'hidden',
  },
  countriesSheetInner: {
    paddingTop: ScaleFont(30),
    paddingHorizontal: ScaleFont(30),
    paddingBottom: ScaleFont(20),
    gap: ScaleFont(20),
  },
  countriesHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countriesTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
  },
  allToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    paddingVertical: ScaleFont(4),
  },
  allText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_001,
  },
  squareCheckbox: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareCheckboxOn: {
    backgroundColor: AppColors.blue_001,
  },
  squareCheckboxOff: {
    backgroundColor: AppColors.blue_012, // #BDBFC1
  },
  countriesList: {
    gap: ScaleFont(24),
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
  },
  countryFlag: {
    fontSize: ScaleFont(14),
    width: ScaleFont(14),
    height: ScaleFont(14),
    textAlign: 'center',
  },
  countryName: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(22),
    color: AppColors.blue_005, // #3F6B96
  },
  countriesFooter: {
    borderTopWidth: 1,
    borderTopColor: AppColors.blue_002,
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(20),
    paddingHorizontal: ScaleFont(30),
    backgroundColor: AppColors.white,
  },
  continueButton: {
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: 'rgba(0,0,0,0.25)',
  },
  continueButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
  infoIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  dropdownTravelDetailsIcon: {
    width: ScaleFont(9),
    height: ScaleFont(9),
    resizeMode: 'contain',
  },
  calendarTravelDetailsIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  closeTravelDetailsIcon: {
    width: ScaleFont(8),
    height: ScaleFont(8),
    resizeMode: 'contain',
  },
});

