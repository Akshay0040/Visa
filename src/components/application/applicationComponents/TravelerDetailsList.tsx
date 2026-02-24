import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { Traveler } from '../../../utils/travelers';
import { useTranslation } from 'react-i18next';
import { Images } from '../../../assets/images';
import PendingDocumentsModal from './PendingDocumentsModal';
import AddTravelerModal, { DEFAULT_TRAVELER_TYPES } from './AddTravelerModal';
import { AppColors } from '../../../common/Colors';

interface TravelerDetailsListProps {
  travelers: Traveler[];
  onEditPress: (index: number, traveler: Traveler) => void;
  onViewPress: (index: number, traveler: Traveler) => void;
  onDeletePress: (index: number, traveler: Traveler) => void;
  onAddTraveler: () => void;
}

const TravelerDetailsList: React.FC<TravelerDetailsListProps> = ({
  travelers,
  onEditPress,
  onViewPress,
  onDeletePress,
  onAddTraveler,
}) => {
  const { t } = useTranslation();
  const [isPendingDocumentsVisible, setIsPendingDocumentsVisible] = useState(false);
  const [isAddTravelerVisible, setIsAddTravelerVisible] = useState(false);
  const [pendingDocumentsTravelerName, setPendingDocumentsTravelerName] = useState<
    string | undefined
  >(undefined);

  const openPendingDocumentsModal = (travelerName?: string) => {
    setPendingDocumentsTravelerName(travelerName);
    setIsPendingDocumentsVisible(true);
  };

  return (
    <View>
      <Text style={styles.sectionTitle}>{t('Traveler details')}</Text>

      {travelers.map((traveler, index) => (
        <View key={traveler?.id || new Date().getTime().toString()} style={styles.travelerCardWrapper}>
        <View key={traveler?.id || `inner_${new Date().getTime().toString()}`} style={styles.travelerCard}>
          <View style={styles.row}>
            <View style={styles.nameContainer}>
              <Text style={styles.travelerName} numberOfLines={1}>
                {traveler?.name ?? ''}
              </Text>
              <TouchableOpacity
                style={styles.warningIconBtn}
                onPress={() => openPendingDocumentsModal(traveler?.name ?? '')}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Image
                  source={Images.warningInfoIcon}
                  style={styles.warningIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.iconBtnContainer}>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => onViewPress(index, traveler)}
              >
                <Image
                  source={Images.icEye}
                  style={styles.iconImg}
                  resizeMode='contain'
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => onDeletePress(index, traveler)}
              >
                <Image
                  source={Images.icDelete}
                  style={styles.iconImg}
                  resizeMode='contain'
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <View style={styles.insuredBannerWrapper}>
          <View style={styles.insuredBanner}>
            <Image
              source={Images.insuredDesign2Icon}
              style={styles.insuredDesignIconLeft}
              resizeMode="contain"
            />
            <Image
              source={Images.insuredDesign1Icon}
              style={styles.insuredDesignIconRight}
              resizeMode="contain"
            />
            <Image
              source={Images.insuredIcon}
              style={styles.insuredBannerIcon}
              resizeMode="contain"
            />
            <Text style={styles.insuredBannerText}>
              {t('this_traveler_is_insured')}
            </Text>
            <Image
              source={Images.insuredDesign2Icon}
              style={styles.insuredDesignIconLeft}
              resizeMode="contain"
            />
            <Image
              source={Images.insuredDesign1Icon}
              style={styles.insuredDesignIconRight}
              resizeMode="contain"
            />
          </View>
        </View>
        </View>
      ))}

      <TouchableOpacity
        onPress={() => {
          if (DEFAULT_TRAVELER_TYPES.length > 1) {
            setIsAddTravelerVisible(true);
            return;
          }
          onAddTraveler();
        }}
      >
        <Text style={styles.addTraveler}>{t('add_a_traveler')}</Text>
      </TouchableOpacity>

      <AddTravelerModal
        visible={isAddTravelerVisible}
        onClose={() => setIsAddTravelerVisible(false)}
        onSelect={() => onAddTraveler()}
      />

      <PendingDocumentsModal
        visible={isPendingDocumentsVisible}
        travelerName={pendingDocumentsTravelerName}
        onClose={() => setIsPendingDocumentsVisible(false)}
      />
    </View>
  );
};

export default TravelerDetailsList;

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.white_004,
    marginBottom: ScaleFont(12),
    textAlign:'left'
  },
  travelerCard: {
    backgroundColor: AppColors.blue_029,
    borderRadius: ScaleFont(6),
    padding: ScaleFont(12),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    borderRadius: ScaleFont(4),
    backgroundColor: AppColors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: ScaleFont(10),
  },
  dot: {
    width: ScaleFont(4),
    height: ScaleFont(4),
    borderRadius: ScaleFont(4),
    backgroundColor: AppColors.white_008,
  },
  travelerName: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    textAlign:'left'
  },
  nameContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
    paddingRight: ScaleFont(10),
  },
  warningIconBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(2),
  },
  warningIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  addTraveler: {
    color: AppColors.blue_001,
    fontFamily: Fonts.PoppinsMedium,
    marginTop: ScaleFont(8),
    fontSize: ScaleFont(14),
    textAlign: 'center',
  },
  insuredBannerWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: ScaleFont(10),
  },
  insuredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.blue_002,
    borderBottomLeftRadius: ScaleFont(6),
    borderBottomRightRadius: ScaleFont(6),
    paddingVertical: ScaleFont(0),
    paddingHorizontal: ScaleFont(10),
  },
  insuredDesignIconLeft: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    marginRight: -ScaleFont(25),
  },
  insuredBannerIcon: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    marginHorizontal: ScaleFont(5),
  },
  insuredBannerText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    marginRight: ScaleFont(5),
    paddingTop: ScaleFont(2),
  },
  insuredDesignIconRight: {
    width: ScaleFont(24),
    height: ScaleFont(24),
  },
  travelerCardWrapper: {
    marginBottom: ScaleFont(10),
  },
  iconBtnContainer: {
    gap: ScaleFont(8),
    flexDirection: 'row',
    alignItems: 'center'
  },
  iconBtn: {
    height: ScaleFont(26),
    width: ScaleFont(26),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(6),
  },
  iconImg: {
    width: ScaleFont(14),
    height: ScaleFont(14)
  },
});
