import React, { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import ApiService from '../../services/ApiService'; // ✅ Use your API service
import HowToGetVisaSectionSkeleton from '../skeletons/HowToGetVisaSectionSkeleton';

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
}

const HowToGetVisaSection: React.FC<Props> = ({ countryName, code }) => {
  const [data, setData] = useState<HowToGetVisaData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showAll, setShowAll] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    let isMounted = true;

    const fetchVisaSteps = async () => {
      if (!code) {
        if (isMounted) {
          setLoading(false);
          setError('Country code is required');
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        const endpoint = `meta/visasteps?EntityId=68df7149872198361965b962&IsoCode2=${code}`;
        console.log('🌐 Fetching visa steps from:', endpoint);
        console.log('📋 Country code:', code);
        
        const response = await ApiService.request<any>(
          endpoint,
          {},
          'GET'
        );

        console.log('✅ Visa Steps API Response:', JSON.stringify(response, null, 2));

        if (
          response?.context?.statusCode === 200 &&
          Array.isArray(response?.response) &&
          response.response.length > 0
        ) {
          const visaData = response.response[0];
          const steps = visaData?.steps || [];
          
          if (steps.length > 0) {
            const formattedData: HowToGetVisaData = {
              countryName: countryName || visaData?.countryName || '',
              steps: steps,
            };

            if (isMounted) {
              setData(formattedData);
              setError(null);
            }
          } else {
            throw new Error('No steps found in visa data.');
          }
        } else {
          throw new Error('Invalid API response structure.');
        }
      } catch (e: any) {
        console.error('❌ Visa Steps API Error:', e);
        if (isMounted) {
          setError(e?.message || 'Failed to load visa steps. Please try again later.');
          setData(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchVisaSteps();

    return () => {
      isMounted = false;
    };
  }, [code, countryName]);

  const sectionTitle = useMemo(() => {
    const resolvedName = countryName || data?.countryName || '';
    return `${t('how_to_get')} ${resolvedName ? resolvedName + ' ' : ''}${t('visa')}?`;
  }, [countryName, data?.countryName]);

  if (loading) {
    return (
      <View style={styles.container}>
        <HowToGetVisaSectionSkeleton/>
      </View>
    );
  }

  if (error || !data || !data.steps || data.steps.length === 0) {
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
                      colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.stepPill}
                    >
                      <Text style={styles.stepPillText}>{`${t('step')} ${realIndex + 1}`}</Text>
                    </LinearGradient>

                    {index < visibleSteps.length - 1 && (
                      <Image
                        source={
                          index % 2 === 0
                            ? require('../../assets/step_connector1.png')
                            : require('../../assets/step_connector2.png')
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
            <TouchableOpacity onPress={handleToggle} activeOpacity={0.8}>
              <View style={styles.viewAllContainer}>
                <Text style={styles.viewAllText}>
                  {showAll ? t('view_less') : `${t('view_all')} ${totalSteps} ${t('steps')}`}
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
    color: 'red',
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
