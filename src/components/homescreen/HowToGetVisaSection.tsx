import React, { useMemo, useState } from 'react';
import { Image, StyleSheet, View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { toVisaSteps } from '../../services/b2cService';
import type { PdpSteps } from '../../services/b2cTypes';

type StepItem = {
  order: number;
  title: string;
  description: string;
};

type HowToGetVisaData = {
  countryName?: string;
  steps: StepItem[];
};

interface Props {
  countryName?: string;
  code?: string;
  nationality?: string;
  stepsData?: PdpSteps;
  onPressViewAllSteps?: () => void;
}

const HowToGetVisaSection: React.FC<Props> = ({
  countryName,
  nationality,
  stepsData,
  onPressViewAllSteps,
}) => {
  const [showAll, setShowAll] = useState(false);
  const { t } = useTranslation();

  const data = useMemo<HowToGetVisaData | null>(() => {
    const formatted = toVisaSteps(stepsData);
    if (!formatted.steps.length) return null;
    return {
      countryName: countryName || formatted.countryName,
      steps: formatted.steps,
    };
  }, [countryName, stepsData]);

  const sectionTitle = useMemo(() => {
    const resolvedName = data?.countryName || countryName || nationality;
    return `${t('how_to_get')} ${resolvedName ? resolvedName + ' ' : ''}${t(
      'visa',
    )}?`;
  }, [countryName, data?.countryName, nationality, t]);

  if (!data || !data.steps || data.steps.length === 0) {
    return null;
  }

  const steps = data.steps;
  const totalSteps = steps.length;
  const visibleSteps = totalSteps <= 4 || showAll ? steps : steps.slice(0, 4);

  const handleToggle = () => setShowAll(!showAll);

  return (
    <View style={styles.container}>
      <View style={styles.widgetContainer}>
        <Text style={styles.heading}>{sectionTitle}</Text>

        <View style={styles.listWrap}>
          {visibleSteps.map((step, index) => {
            const realIndex = index;

            return (
              <View key={`${realIndex}-${step.title}`}>
                <View style={styles.itemRow}>
                  {/* Left column */}
                  <View style={styles.leftCol}>
                    <LinearGradient
                      colors={[AppColors.green_004, AppColors.blue_016, AppColors.blue_017, AppColors.blue_018]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.stepPill}
                    >
                      <Text style={styles.stepPillText}>{`${t('step')} ${
                        realIndex + 1
                      }`}</Text>
                    </LinearGradient>

                    {index < visibleSteps.length - 1 && (
                      <Image
                        source={
                          index % 2 === 0
                            ? Images.stepConnector1Icon
                            : Images.stepConnector2Icon
                        }
                        style={styles.connector}
                        resizeMode="contain"
                      />
                    )}
                  </View>

                  {/* Right column */}
                  <View style={styles.rightCol}>
                    <Text style={styles.title}>{step.title}</Text>
                    <Text style={styles.desc}>{step.description}</Text>
                  </View>
                </View>
              </View>
            );
          })}

          {/* View all / View less button */}
          {totalSteps > 4 && (
            <TouchableOpacity onPress={() => {
              handleToggle();
              onPressViewAllSteps?.();
            }} activeOpacity={0.8}>
              <View style={styles.viewAllContainer}>
                <Text style={styles.viewAllText}>
                  {showAll
                    ? t('view_less')
                    : `${t('view_all')} ${totalSteps} ${t('steps')}`}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  widgetContainer: {
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
  },
  heading: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(12),
  },
  listWrap: {
    gap: ScaleFont(12),
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    columnGap: ScaleFont(18),
  },
  leftCol: {
    alignItems: 'center',
  },
  stepPill: {
    // paddingHorizontal: ScaleFont(12),
    // paddingVertical: ScaleFont(6),
    borderRadius: ScaleFont(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPillText: {
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(6),
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    textAlign: 'center',
  },
  rightCol: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(2),
  },
  desc: {
    fontFamily: Fonts.PoppinsRegular,
    fontWeight: '400',
    fontSize: ScaleFont(12),
    color: AppColors.black_011,
  },
  connector: {
    width: ScaleFont(20),
    height: ScaleFont(36),
    marginTop: ScaleFont(8),
  },
  errorText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.red,
  },
  viewAllContainer: {
    backgroundColor: AppColors.blue_009,
    borderTopWidth: ScaleFont(2),
    borderTopColor: AppColors.blue_007,
    paddingVertical: ScaleFont(16),
    marginTop: ScaleFont(12),
    marginHorizontal: ScaleFont(-20),
    marginBottom: ScaleFont(-20),
    borderBottomLeftRadius: ScaleFont(15),
    borderBottomRightRadius: ScaleFont(15),
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewAllText: {
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
  },
});

export default HowToGetVisaSection;
