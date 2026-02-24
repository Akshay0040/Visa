import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../../../common/ScaleFonts';
import { Fonts } from '../../../../common/Fonts';
import type { OrdersCardData } from './types';
import OrdersApplicantRow from './OrdersApplicantRow';
import { getFlagUrl } from './utils';
import { AppColors } from '../../../../common/Colors';

type Props = {
  card: OrdersCardData;
  onPressOrder?: () => void;
  onPressApplicant?: (id: string) => void;
  onPressFooterAction?: (id: string) => void;
};

const OrdersCard: React.FC<Props> = ({
  card,
  onPressOrder,
  onPressApplicant,
  onPressFooterAction,
}) => {
  const hasFooter = card?.footerActions?.length > 0;
  const hasTwoFooterActions = card?.footerActions?.length === 2;
  const shouldConstrainApplicants = card?.applicants?.length > 2;
  const thumbHeight = ScaleFont(62);

  const scrollY = useRef(new Animated.Value(0)).current;
  const [scrollViewHeight, setScrollViewHeight] = useState(0);
  const [scrollContentHeight, setScrollContentHeight] = useState(0);

  const maxScroll = useMemo(() => {
    const v = scrollContentHeight - scrollViewHeight;
    return v > 0 ? v : 0;
  }, [scrollContentHeight, scrollViewHeight]);

  const translateY = useMemo(() => {
    if (!shouldConstrainApplicants || maxScroll <= 0 || scrollViewHeight <= 0) {
      return 0;
    }

    return scrollY.interpolate({
      inputRange: [0, maxScroll],
      outputRange: [0, Math.max(0, scrollViewHeight - thumbHeight)],
      extrapolate: 'clamp',
    });
  }, [maxScroll, scrollViewHeight, scrollY, shouldConstrainApplicants, thumbHeight]);

  const cardBody = (
    <LinearGradient
      colors={[AppColors.green_004, AppColors.blue_016, AppColors.blue_017, AppColors.blue_018]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.6)', AppColors.white, AppColors.white]}
        locations={[0, 0.3212, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.cardFadeOverlay}
      />

      <View style={styles.cardTop}>
        <View style={styles.destinationRow}>
          <View style={styles.flagWrap}>
            {!!card?.countryCode ? (
              <Image
                source={{ uri: getFlagUrl(card.countryCode) }}
                style={styles.flag}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.flagPlaceholder} />
            )}
          </View>
          <Text style={styles.destination}>{card?.destination || ''}</Text>
        </View>

        <View style={styles.metaWrap}>
          <Text style={styles.metaText}>{card?.visaType || ''}</Text>
          <View style={styles.dot} />
          <Text style={styles.metaText}>{card?.stayInfo || ''}</Text>
          <View style={styles.dot} />
          <Text style={styles.metaText}>{card?.entryInfo || ''}</Text>
        </View>
        <View style={styles.metaWrap}>
          <View style={styles.dot} />
          <Text style={styles.metaText}>{card?.validity || ''}</Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      <View
        style={[
          styles.applicantsWrap,
          !hasFooter && styles.applicantsWrapNoFooter,
        ]}
      >
        <Animated.ScrollView
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          style={[
            styles.applicantsScroll,
            shouldConstrainApplicants && styles.applicantsScrollConstrained,
          ]}
          contentContainerStyle={styles.applicantsContent}
          onLayout={e => setScrollViewHeight(e.nativeEvent.layout.height)}
          onContentSizeChange={(_w, h) => setScrollContentHeight(h)}
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false },
          )}
        >
          {card?.applicants?.map((applicant, idx) => (
            <View
              key={applicant.id}
              style={
                idx === card?.applicants?.length - 1
                  ? undefined
                  : styles.applicantSpacing
              }
            >
              <OrdersApplicantRow
                applicant={applicant}
                onPress={() => onPressApplicant?.(applicant.id)}
              />
            </View>
          ))}
        </Animated.ScrollView>

        {shouldConstrainApplicants && maxScroll > 0 && (
          <View pointerEvents="none" style={styles.scrollThumbTrack}>
            <Animated.View
              style={[
                styles.scrollThumb,
                typeof translateY === 'number'
                  ? { transform: [{ translateY: 0 }] }
                  : { transform: [{ translateY }] },
                { height: thumbHeight },
              ]}
            />
          </View>
        )}
      </View>

      {hasFooter && (
        <View style={styles.footer}>
          <View style={styles.footerDivider} />

          <View style={styles.footerRow}>
            {card?.footerActions?.map((action, idx) => (
              <React.Fragment key={action?.id}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={styles.footerAction}
                  onPress={() => onPressFooterAction?.(action?.id)}
                >
                  <Text style={styles.footerActionText}>{action?.label || ''}</Text>
                </TouchableOpacity>

                {hasTwoFooterActions && idx === 0 && (
                  <View style={styles.footerMidDivider} />
                )}
              </React.Fragment>
            ))}
          </View>
        </View>
      )}
    </LinearGradient>
  );

  return onPressOrder ? (
    <TouchableOpacity
      activeOpacity={0.98}
      onPress={onPressOrder}
      style={styles.cardContainer}
    >
      {cardBody}
    </TouchableOpacity>
  ) : (
    <View style={styles.cardContainer}>{cardBody}</View>
  );
};

export default OrdersCard;

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: ScaleFont(28),
    marginBottom: ScaleFont(18),
  },
  card: {
    borderRadius: ScaleFont(16),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
  },
  cardFadeOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  cardTop: {
    paddingTop: ScaleFont(14),
    paddingHorizontal: ScaleFont(20),
    paddingBottom: ScaleFont(12),
  },
  destinationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    marginBottom: ScaleFont(8),
  },
  flagWrap: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(8),
    overflow: 'hidden',
    backgroundColor: AppColors.white,
  },
  flag: { width: '100%', height: '100%' },
  flagPlaceholder: { flex: 1, backgroundColor: AppColors.black_003 },
  destination: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
  metaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ScaleFont(8),
    marginBottom: ScaleFont(2),
  },
  metaText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
  dot: {
    width: ScaleFont(3),
    height: ScaleFont(3),
    borderRadius: ScaleFont(2),
    backgroundColor: AppColors.blue_003,
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: AppColors.white_002,
  },
  applicantsWrap: {
    paddingHorizontal: ScaleFont(20),
    paddingTop: ScaleFont(14),
    paddingBottom: ScaleFont(14),
    position: 'relative',
  },
  applicantsWrapNoFooter: {
    paddingBottom: ScaleFont(20),
  },
  applicantsScroll: {
    // Default: let it size to content
    flexGrow: 0,
  },
  applicantsScrollConstrained: {
    // Show ~2.5 rows, remaining scrollable (matches Figma feel)
    height: ScaleFont(190),
  },
  applicantsContent: {
    paddingRight: ScaleFont(16), // keep space for the scroll bar/pill
  },
  applicantSpacing: {
    marginBottom: ScaleFont(14),
  },
  scrollThumbTrack: {
    position: 'absolute',
    right: ScaleFont(6), // beside card border (inside)
    top: ScaleFont(14),
    bottom: ScaleFont(14),
    width: ScaleFont(4),
  },
  scrollThumb: {
    width: ScaleFont(4),
    borderRadius: ScaleFont(100),
    backgroundColor: AppColors.black_010,
  },
  footer: {
    backgroundColor: 'rgba(230,242,255,0.3)',
    paddingBottom: ScaleFont(12),
  },
  footerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: AppColors.blue_019,
    opacity: 0.8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: ScaleFont(12),
    paddingHorizontal: ScaleFont(10),
  },
  footerAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: ScaleFont(2),
  },
  footerActionText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_001,
    textAlign: 'center',
  },
  footerMidDivider: {
    width: StyleSheet.hairlineWidth,
    height: ScaleFont(22),
    backgroundColor: AppColors.blue_019,
  },
});

