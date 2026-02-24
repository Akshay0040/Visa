import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
  I18nManager,
  TextInput,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { Images } from '../../assets/images';
import {
  OrdersCard,
  OrdersEmptyState,
  type OrdersCardData,
} from './components/MyApplication';
import CommonToast from '../../common/CommonToast';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../../common/Colors';

type HistoryNavigation = NativeStackNavigationProp<RootStackParamList, 'History'>;

const getHeaderPaddingTop = (platformOS: typeof Platform.OS = Platform.OS) =>
  platformOS === 'ios' ? ScaleFont(30) : ScaleFont(40);

const History = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<HistoryNavigation>();

  const [search, setSearch] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const historyCards = useMemo<OrdersCardData[]>(
    () => [
      {
        id: 'history-uae-approved',
        destination: 'United Arab Emirates',
        countryCode: 'ae',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicants: [
          {
            id: 'h1',
            name: 'Jeeone',
            statusText: 'Visa approved',
            statusVariant: 'approved',
          },
          {
            id: 'h2',
            name: 'Pawone',
            statusText: 'Visa approved',
            statusVariant: 'approved',
          },
          {
            id: 'h3',
            name: 'Raone',
            statusText: 'Visa approved',
            statusVariant: 'approved',
          },{
            id: 'h4',
            name: 'Jeetwo',
            statusText: 'Visa approved',
            statusVariant: 'approved',
          },
        ],
        footerActions: [],
      },
      {
        id: 'history-uae-approved-2',
        destination: 'India',
        countryCode: 'in',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicants: [
          {
            id: 'h1-2',
            name: 'Jeeone',
            statusText: 'Visa approved',
            statusVariant: 'approved',
          },
          {
            id: 'h2-2',
            name: 'Raone',
            statusText: 'Visa approved',
            statusVariant: 'approved',
          },
          {
            id: 'h3-2',
            name: 'Jeetone',
            statusText: 'Visa approved',
            statusVariant: 'approved',
          },
          {
            id: 'h4-2',
            name: 'Jeetwo',
            statusText: 'Visa approved',
            statusVariant: 'approved',
          },
        ],
        footerActions: [],
      },
    ],
    [],
  );

  const filteredHistory = useMemo(() => {
    const raw = search.trim();
    if (!raw) return historyCards;
    const query = raw.toLowerCase();
    const normalize = (value: string) =>
      value.toLowerCase().replace(/\s+/g, ' ').trim();

    return historyCards
      .map(card => {
        const destinationMatch = normalize(card.destination).includes(query);
        const matchedApplicants = card.applicants.filter(app =>
          normalize(app.name).includes(query),
        );

        // If destination matches, show full card
        if (destinationMatch) return card;

        // If any applicant matches, show only matched applicants
        if (matchedApplicants.length === 0) return null;
        return { ...card, applicants: matchedApplicants };
      })
      .filter(Boolean) as OrdersCardData[];
  }, [historyCards, search]);

  const isSearching = search.trim().length > 0;
  const showNoApiDataEmptyState = !isSearching && historyCards.length === 0;
  const showNoSearchResults = isSearching && filteredHistory.length === 0;

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastVisible(true);
  }, []);

  const handleToastHide = useCallback(() => setToastVisible(false), []);

  const onPressOrder = useCallback(
    (_id: string) => navigation.navigate('ApplicationProgress', { applicationId: _id }),
    [],
  );

  const handleStartExploring = () => {
    // @ts-ignore - navigation type handled by stack
    navigation.navigate('Dashboard');
  };
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_006, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />

      <View style={styles.header}>
        <TouchableOpacity
          testID="back-button"
          onPress={() => navigation.goBack()}
        >
          <Image
            testID="language-back-icon"
            source={Images.arrowLeftIcon}
            style={[
              styles.icon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{t('history')}</Text>
        </View>

        <View style={styles.headerRightPlaceholder} />
      </View>

      {!showNoApiDataEmptyState && <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('search_by_country_or_applicant_name')}
          placeholderTextColor={AppColors.black_005}
          value={search}
          onChangeText={setSearch}
        />
        <Image source={Images.searchIcon} style={styles.searchIcon} />
      </View>}

      <ScrollView
        style={styles.scrollView}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollArea,
          styles.scrollAreaGrow,
          showNoApiDataEmptyState && styles.centerContent,
        ]}
      >
        {showNoApiDataEmptyState ? (
          <OrdersEmptyState
            iconSource={Images.noHistoryIcon}
            containerStyle={styles.emptyStateNoTopPadding}
            title={t('no_travel_history_found')}
            subtitle={t('no_travel_history_found_subtitle')}
            ctaLabel={t('start_exploring')}
            onPressCta={handleStartExploring}
          />
        ) : showNoSearchResults ? (
          <View style={styles.noResultsContainer}>
            <Text style={styles.noResultsTitle}>
              {t('no_results_found')}
            </Text>
            <Text style={styles.noResultsSubtitle}>
              {t('try_different_search')}
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.infoNote}>
              <Image source={Images.infoIcon} style={styles.infoIcon} />
              <Text style={styles.infoText}>
                {t('history_note')}
              </Text>
            </View>

            {filteredHistory.map(card => (
              <OrdersCard
                key={card.id}
                card={card}
                onPressApplicant={() => onPressOrder(card.id)}
                onPressOrder={() => onPressOrder(card.id)}
              />
            ))}
          </>
        )}
      </ScrollView>

      <CommonToast
        visible={toastVisible}
        message={toastMessage}
        onHide={handleToastHide}
        type="info"
      />
    </SafeAreaView>
  );
};

export default History;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingBottom: ScaleFont(10),
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
    paddingHorizontal: ScaleFont(28),
    paddingTop: getHeaderPaddingTop(),
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  headerRightPlaceholder: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    opacity: 0,
  },
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(20),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: Platform.OS === 'ios' ? ScaleFont(15) : ScaleFont(5),
    borderRadius: ScaleFont(14),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: 'transparent',
    zIndex: 2,
    marginHorizontal: ScaleFont(28),
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  searchInput: {
    flex: 1,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  scrollView: {
    flex: 1,
  },
  scrollArea: {
    paddingBottom: ScaleFont(20),
  },
  scrollAreaGrow: {
    flexGrow: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyStateNoTopPadding: {
    paddingTop: 0,
  },
  infoNote: {
    marginHorizontal: ScaleFont(28),
    backgroundColor: AppColors.black_003,
    borderRadius: ScaleFont(6),
    padding: ScaleFont(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ScaleFont(6),
    marginBottom: ScaleFont(18),
  },
  infoIcon: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    resizeMode: 'contain',
    tintColor: AppColors.black_004,
  },
  infoText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.black_004,
    textAlign: 'center',
  },
  noResultsContainer: {
    paddingVertical: ScaleFont(60),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(28),
  },
  noResultsTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(8),
    textAlign: 'center',
  },
  noResultsSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_007,
    textAlign: 'center',
  },
});
