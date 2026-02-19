import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../../../common/ScaleFonts';
import { Fonts } from '../../../../common/Fonts';
import { Images } from '../../../../assets/images';
import DraftApplicantRow from './DraftApplicantRow';
import type { DraftCardData } from './types';
import { getFlagUrl } from '../MyApplication/utils';
import { t } from 'i18next';

type Props = {
  draft: DraftCardData;
  onPressTrash?: () => void;
  onPressApplicant?: (applicantId: string) => void;
  onPressResume?: () => void;
};

const DraftCard: React.FC<Props> = ({
  draft,
  onPressTrash,
  onPressApplicant,
  onPressResume,
}) => {
  const flagUrl = useMemo(() => getFlagUrl(draft.countryCode), [draft.countryCode]);

  const shouldConstrainApplicants = draft.applicants.length > 2;
  const thumbFixedHeight = ScaleFont(62);

  const scrollY = useRef(new Animated.Value(0)).current;
  const [scrollViewHeight, setScrollViewHeight] = useState(0);
  const [scrollContentHeight, setScrollContentHeight] = useState(0);

  const maxScroll = Math.max(0, scrollContentHeight - scrollViewHeight);
  const trackHeight = Math.max(0, scrollViewHeight - thumbFixedHeight);

  const translateY = useMemo(() => {
    if (!shouldConstrainApplicants || maxScroll <= 0 || trackHeight <= 0) return 0;
    const maxTranslate = trackHeight;
    return scrollY.interpolate({
      inputRange: [0, maxScroll],
      outputRange: [0, maxTranslate],
      extrapolate: 'clamp',
    });
  }, [shouldConstrainApplicants, maxScroll, trackHeight, scrollY]);

  return (
    <View style={styles.cardContainer}>
      <LinearGradient
        colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(255,255,255,0.6)', '#FFFFFF', '#FFFFFF']}
          locations={[0, 0.3212, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.cardFadeOverlay}
        />

        <View style={styles.cardTop}>
          <View style={styles.topLeft}>
            {flagUrl ? (
              <Image source={{ uri: flagUrl }} style={styles.flag} />
            ) : (
              <View style={styles.flagPlaceholder} />
            )}
            <Text style={styles.destination}>{draft?.destination || ''}</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onPressTrash}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Image
              source={Images.trashIcon}
              style={styles.trash}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.metaWrap}>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{draft?.visaType || ''}</Text>
            <View style={styles.dot} />
            <Text style={styles.metaText}>{draft?.stayInfo || ''}</Text>
            <View style={styles.dot} />
            <Text style={styles.metaText}>{draft?.entryInfo || ''}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.metaText}>{draft?.validity || ''}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.applicantsWrap}>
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
            {draft?.applicants?.map((applicant, idx) => (
              <View
                key={applicant?.id}
                style={idx === draft?.applicants?.length - 1 ? undefined : styles.applicantSpacing}
              >
                <DraftApplicantRow
                  applicant={applicant}
                  onPress={() => onPressApplicant?.(applicant?.id)}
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
                  { height: thumbFixedHeight },
                ]}
              />
            </View>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.infoBox}>
          <Image source={Images.bestProductIcon} style={styles.infoIcon} />
          <Text style={styles.infoText}>
            {t('get_it_on_if_documents_are_submitted', {
              ondate: '28 Oct',
              submitdate: '25 Oct',
              time: '1 PM IST',
            })}
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onPressResume}
          style={styles.resumeCta}
        >
          <View style={styles.resumeDivider} />
          <Text style={styles.resumeText}>{t('resume_application')}</Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
};

export default DraftCard;

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: ScaleFont(30),
    marginBottom: ScaleFont(18),
  },
  card: {
    borderRadius: ScaleFont(16),
    borderWidth: ScaleFont(1),
    borderColor: '#F2F2F8',
    overflow: 'hidden',
  },
  cardFadeOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: ScaleFont(16),
  },
  cardTop: {
    paddingHorizontal: ScaleFont(20),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(8),
    paddingTop: ScaleFont(14),
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    flex: 1,
    paddingRight: ScaleFont(10),
  },
  flag: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(16),
    resizeMode: 'cover',
  },
  flagPlaceholder: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(16),
    backgroundColor: '#EAEAEB',
  },
  destination: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
  },
  trash: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    resizeMode: 'contain',
    tintColor: '#BB0F0C',
  },
  metaWrap: {
    paddingHorizontal: ScaleFont(20),
    gap: ScaleFont(4),
    paddingBottom: ScaleFont(10),
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ScaleFont(8),
  },
  metaText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#00366B',
  },
  bullet: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(16),
    color: '#B5B5B5',
    marginTop: ScaleFont(-2),
  },
  dot: {
    width: ScaleFont(3),
    height: ScaleFont(3),
    borderRadius: ScaleFont(3),
    backgroundColor: '#00366B',
  },
  divider: {
    height: ScaleFont(1),
    backgroundColor: '#F2F2F8',
    opacity: 1,
  },
  applicantsWrap: {
    paddingHorizontal: ScaleFont(20),
    paddingTop: ScaleFont(14),
    paddingBottom: ScaleFont(14),
  },
  applicantsScroll: {
    width: '100%',
  },
  applicantsScrollConstrained: {
    height: ScaleFont(199),
  },
  applicantsContent: {
    paddingRight: ScaleFont(12),
  },
  applicantSpacing: {
    marginBottom: ScaleFont(14),
  },
  scrollThumbTrack: {
    position: 'absolute',
    right: ScaleFont(3),
    top: 0,
    bottom: 0,
    width: ScaleFont(4),
    alignItems: 'center',
  },
  scrollThumb: {
    width: ScaleFont(4),
    borderRadius: ScaleFont(100),
    backgroundColor: '#D9D9D9',
  },
  infoBox: {
    marginHorizontal: ScaleFont(20),
    marginTop: ScaleFont(14),
    marginBottom: ScaleFont(14),
    backgroundColor: '#E6F6EE',
    borderRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
  },
  infoIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
    tintColor: '#07A654',
  },
  infoText: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#07A654',
    textAlign: 'left',
  },
  resumeCta: {
    backgroundColor: 'rgba(230,242,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: ScaleFont(12),
  },
  resumeDivider: {
    height: ScaleFont(1),
    backgroundColor: '#F2F2F8',
    width: '100%',
    opacity: 1,
    marginBottom: ScaleFont(12),
  },
  resumeText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#0087FA',
  },
});

