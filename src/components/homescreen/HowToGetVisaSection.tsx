import React, { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';

type StepItem = {
  icon: string;
  title: string;
  description: string;
};

type HowToGetVisaData = {
  countryName: string;
  steps: StepItem[];
};

type Props = {
  countryName?: string;
};

const HowToGetVisaSection: React.FC<Props> = ({ countryName }) => {
  const [data, setData] = useState<HowToGetVisaData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const response = await import('../../data/howToGetVisa.mock.json');
        if (!isMounted) return;
        const json = (response as any).default as HowToGetVisaData;
        setData(json);
      } catch (e) {
        if (!isMounted) return;
        setError('Something went wrong. Please try again later.');
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const sectionTitle = useMemo(() => {
    const resolvedName = countryName || data?.countryName || '';
    return `How to get ${
      resolvedName ? resolvedName.toLowerCase() + ' ' : ''
    }visa?`;
  }, [countryName, data?.countryName]);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const steps = data?.steps || [];
  const totalSteps = steps.length;

  // Determine which steps to show
  const visibleSteps =
    totalSteps <= 4 || showAll
      ? steps
      : [...steps.slice(0, 2), ...steps.slice(-2)];

  const handleToggle = () => setShowAll(!showAll);

  return (
    <View style={styles.container}>
      <View style={styles.widgetContainer}>
        <Text style={styles.heading}>{sectionTitle}</Text>

        <View style={styles.listWrap}>
          {visibleSteps.map((step, index) => {
            const realIndex =
              totalSteps > 4 && !showAll && index >= 2
                ? totalSteps - 2 + (index - 2)
                : index;

            return (
              <View key={`${realIndex}-${step.title}`}>
                <View style={styles.itemRow}>
                  {/* Left column */}
                  <View style={styles.leftCol}>
                    <LinearGradient
                      colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.stepPill}
                    >
                      <Text style={styles.stepPillText}>{`Step ${
                        realIndex + 1
                      }`}</Text>
                    </LinearGradient>

                    {/* Connector */}
                    {(() => {
                      // Get real index of next step
                      const nextStepIndex = realIndex + 1;

                      // In collapsed mode, only show connector if next step is also visible
                      if (!showAll && totalSteps > 4) {
                        // In collapsed view, visible steps are first 2 and last 2
                        if (index === 1 || index === visibleSteps.length - 1) {
                          return null; // no connector after 2nd or last visible step
                        }
                      }

                      // In expanded mode, don't show connector after last step
                      if (nextStepIndex >= totalSteps) return null;

                      return (
                        <Image
                          source={
                            realIndex % 2 === 0
                              ? require('../../assets/step_connector1.png')
                              : require('../../assets/step_connector2.png')
                          }
                          style={styles.connector}
                          resizeMode="contain"
                        />
                      );
                    })()}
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

          {/* Show "View all" / "View less" button at the bottom */}
          {totalSteps > 4 && (
            <TouchableOpacity
              onPress={handleToggle}
              activeOpacity={0.8}
            >
              <View style={styles.viewAllContainer}>
                <Text style={styles.viewAllText}>
                  {showAll ? 'View less' : `View all ${totalSteps} steps`}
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
    borderColor: '#F2F2F8',
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
  },
  heading: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: '#00366B',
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
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(6),
    borderRadius: ScaleFont(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPillText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
    textAlign: 'center',
  },
  rightCol: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#00366B',
    marginBottom: ScaleFont(2),
  },
  desc: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#54595E',
  },
  connector: {
    width: ScaleFont(20),
    height: ScaleFont(36),
    marginTop: ScaleFont(8),
  },
  errorText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#00366B',
  },
  viewAllContainer: {
    backgroundColor: '#E6F2FF4D',
    borderTopWidth: ScaleFont(2),
    borderTopColor: '#F2F2F8',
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
    color: '#0080FF',
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
  },
});

export default HowToGetVisaSection;
