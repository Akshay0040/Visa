import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';

const StickyApplyNowBarSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      <SkeletonPlaceholder
        borderRadius={8}
        backgroundColor={AppColors.blue_047}
        highlightColor={AppColors.blue_048}
        speed={1200}
      >
        <View style={styles.content}>
          {/* Delivery time text */}
          <View style={styles.deliveryTime} />
          
          {/* Two option cards side by side */}
          <View style={styles.optionsRow}>
            <View style={styles.optionCard}>
              <View style={styles.optionCardContent}>
                <View style={styles.optionHeader}>
                  <View style={styles.radioButton} />
                  <View style={styles.optionType} />
                </View>
                <View style={styles.optionDetails}>
                  <View style={styles.optionPrice} />
                  <View style={styles.optionDeliveryTimeSmall} />
                </View>
              </View>
            </View>
            <View style={styles.optionCard}>
              <View style={styles.optionCardContent}>
                <View style={styles.optionHeader}>
                  <View style={styles.radioButton} />
                  <View style={styles.optionType} />
                </View>
                <View style={styles.optionDetails}>
                  <View style={styles.optionPrice} />
                  <View style={styles.optionDeliveryTimeSmall} />
                </View>
              </View>
            </View>
          </View>
          
          {/* Button at the bottom */}
          <View style={styles.button} />
        </View>
      </SkeletonPlaceholder>
    </View>
  );
};

export default StickyApplyNowBarSkeleton;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_002,
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(16),
    paddingBottom: ScaleFont(20),
  },
  content: {
    width: '100%',
  },
  deliveryTime: {
    width: ScaleFont(100),
    height: ScaleFont(12),
    borderRadius: ScaleFont(6),
    marginBottom: ScaleFont(8),
    alignSelf: 'center',
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: ScaleFont(8),
  },
  optionCard: {
    width: '48%',
    height: ScaleFont(70),
    borderRadius: ScaleFont(8),
    padding: ScaleFont(8),
  },
  optionCardContent: {
    flex: 1,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(4),
  },
  radioButton: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    borderRadius: ScaleFont(7),
    marginRight: ScaleFont(8),
  },
  optionType: {
    flex: 1,
    height: ScaleFont(12),
    borderRadius: ScaleFont(6),
  },
  optionDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: ScaleFont(22),
    marginTop: ScaleFont(4),
  },
  optionPrice: {
    width: ScaleFont(60),
    height: ScaleFont(12),
    borderRadius: ScaleFont(6),
  },
  optionDeliveryTimeSmall: {
    width: ScaleFont(70),
    height: ScaleFont(10),
    borderRadius: ScaleFont(5),
  },
  button: {
    width: '100%',
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    marginTop: ScaleFont(8),
  },
});

