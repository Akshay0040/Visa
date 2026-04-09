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
  Share,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import CommonToast from '../../common/CommonToast';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { Images } from '../../assets/images';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {
  OrdersCard,
  OrdersEmptyState,
  OrdersTabBar,
  type OrdersCardData,
  type OrdersTabKey,
} from './components/MyApplication';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../../common/Colors';

type MyApplicationNavigation = NativeStackNavigationProp<
  RootStackParamList,
  'MyApplication'
>;

const getHeaderPaddingTop = (platformOS: typeof Platform.OS = Platform.OS) =>
  platformOS === 'ios' ? ScaleFont(30) : ScaleFont(40);

const MyApplication = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<MyApplicationNavigation>();

  const [search, setSearch] = useState('');
  const [selectedTab, setSelectedTab] = useState<OrdersTabKey>('all');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>(
    'info',
  );

  const tabs = useMemo(
    () => [
      { key: 'all' as const, label: t('all') },
      {
        key: 'action_required' as const,
        label: t('action_required', { defaultValue: 'Action required' }),
      },
      {
        key: 'in_progress' as const,
        label: t('in_progress'),
      },
      {
        key: 'completed' as const,
        label: t('completed'),
      },
    ],
    [t],
  );

  const tabCardData = useMemo<Record<OrdersTabKey, OrdersCardData[]>>(
    () => ({
      all: [
        {
          id: 'uae-all',
          destination: 'United Arab Emirates',
          countryCode: 'ae',
          visaType: 'Tourist e-Visa',
          stayInfo: '30 days stay',
          entryInfo: 'Single entry',
          validity: '90 days within 180 days (rolling)',
          applicants: [
            {
              id: 'a1',
              name: 'John doe',
              statusText: '1 document need attention',
              statusVariant: 'action_required',
            },
            {
              id: 'a2',
              name: 'Raone',
              statusText: 'Processing application',
              statusVariant: 'processing',
            },
            {
              id: 'a3',
              name: 'Jeeone',
              statusText: 'Visa approved',
              statusVariant: 'approved',
            },
            {
              id: 'a4',
              name: 'Jeetwo',
              statusText: 'Visa approved',
              statusVariant: 'approved',
            },
          ],
          footerActions: [{ id: 'view_order', label: t('view_order') }],
        },
        {
          id: 'uae-all-2',
          destination: 'India',
          countryCode: 'in',
          visaType: 'Tourist e-Visa',
          stayInfo: '30 days stay',
          entryInfo: 'Single entry',
          validity: '90 days within 180 days (rolling)',
          applicants: [
            {
              id: 'a1-2',
              name: 'Aisha Khan',
              statusText: 'Processing application',
              statusVariant: 'processing',
            },
            {
              id: 'a2-2',
              name: 'Vikram Singh',
              statusText: 'Visa approved',
              statusVariant: 'approved',
            },
            {
              id: 'a3-2',
              name: 'Fatima Noor',
              statusText: '1 document need attention',
              statusVariant: 'action_required',
            },
          ],
          footerActions: [{ id: 'view_order', label: t('view_order') }],
        },
      ],
      action_required: [
        {
          id: 'uae-action',
          destination: 'United Arab Emirates',
          countryCode: 'ae',
          visaType: 'Tourist e-Visa',
          stayInfo: '30 days stay',
          entryInfo: 'Single entry',
          validity: '90 days within 180 days (rolling)',
          applicants: [
            {
              id: 'ar1',
              name: 'John doe',
              statusText: '1 document need attention',
              statusVariant: 'action_required',
            },
            {
              id: 'ar2',
              name: 'Raone',
              statusText: '2 documents need attention',
              statusVariant: 'action_required',
            },
            {
              id: 'ar3',
              name: 'Razo',
              statusText: '3 documents need attention',
              statusVariant: 'action_required',
            },
          ],
          footerActions: [{ id: 'view_order', label: t('view_order') }],
        },
        {
          id: 'uae-action-2',
          destination: 'Saudi Arabia',
          countryCode: 'sa',
          visaType: 'Tourist e-Visa',
          stayInfo: '30 days stay',
          entryInfo: 'Single entry',
          validity: '90 days within 180 days (rolling)',
          applicants: [
            {
              id: 'ar1-2',
              name: 'Omar Saleh',
              statusText: '2 documents need attention',
              statusVariant: 'action_required',
            },
            {
              id: 'ar2-2',
              name: 'Leena Ahmad',
              statusText: '1 document need attention',
              statusVariant: 'action_required',
            },
            {
              id: 'ar3-2',
              name: 'Hassan Ali',
              statusText: '3 documents need attention',
              statusVariant: 'action_required',
            },
          ],
          footerActions: [{ id: 'view_order', label: t('view_order') }],
        },
      ],
      in_progress: [
        {
          id: 'uae-progress',
          destination: 'United Arab Emirates',
          countryCode: 'ae',
          visaType: 'Tourist e-Visa',
          stayInfo: '30 days stay',
          entryInfo: 'Single entry',
          validity: '90 days within 180 days (rolling)',
          applicants: [
            {
              id: 'ip1',
              name: 'Raone',
              statusText: 'Processing application',
              statusVariant: 'processing',
            },
          ],
          footerActions: [{ id: 'view_order', label: 'View order' }],
        },
        {
          id: 'uae-progress-2',
          destination: 'Thailand',
          countryCode: 'th',
          visaType: 'Tourist e-Visa',
          stayInfo: '30 days stay',
          entryInfo: 'Single entry',
          validity: '90 days within 180 days (rolling)',
          applicants: [
            {
              id: 'ip1-2',
              name: 'Niran Chai',
              statusText: 'Processing application',
              statusVariant: 'processing',
            },
          ],
          footerActions: [{ id: 'view_order', label: t('view_order') }],
        },
      ],
      completed: [
        {
          id: 'uae-completed',
          destination: 'United Arab Emirates',
          countryCode: 'ae',
          visaType: 'Tourist e-Visa',
          stayInfo: '30 days stay',
          entryInfo: 'Single entry',
          validity: '90 days within 180 days (rolling)',
          applicants: [
            {
              id: 'c1',
              name: 'Jeeone',
              statusText: 'Visa approved',
              statusVariant: 'approved',
            },
            {
              id: 'c2',
              name: 'Pawone',
              statusText: 'Visa approved',
              statusVariant: 'approved',
            },
          ],
          footerActions: [
            { id: 'view_order', label: t('view_order') },
            { id: 'download_all', label: t('download_all_visas') },
          ],
        },
        {
          id: 'uae-completed-2',
          destination: 'Singapore',
          countryCode: 'sg',
          visaType: 'Tourist e-Visa',
          stayInfo: '30 days stay',
          entryInfo: 'Single entry',
          validity: '90 days within 180 days (rolling)',
          applicants: [
            {
              id: 'c1-2',
              name: 'Mei Lin',
              statusText: 'Visa approved',
              statusVariant: 'approved',
            },
            {
              id: 'c2-2',
              name: 'Arjun Patel',
              statusText: 'Visa approved',
              statusVariant: 'approved',
            },
          ],
          footerActions: [
            { id: 'view_order', label: t('view_order') },
            { id: 'download_all', label: t('download_all_visas') },
          ],
        },
      ],
    }),
    [t],
  );

  const handleToastHide = useCallback(() => setToastVisible(false), []);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'info') => {
      setToastMessage(message);
      setToastType(type);
      setToastVisible(true);
    },
    [],
  );

  const downloadFile = useCallback(() => {
    const fileUrl =
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

    const { config, fs } = ReactNativeBlobUtil;
    const uniqueId = `${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 10)}`;
    const fileName = `visa_${uniqueId}.pdf`;

    const path =
      Platform.OS === 'ios'
        ? `${fs.dirs.DocumentDir}/${fileName}`
        : undefined;

    config({
      fileCache: true,
      path,
    })
      .fetch('GET', fileUrl)
      .then(async res => {
        const filePath = res.path();

        if (Platform.OS === 'ios') {
          // Option 1: Open Share Sheet (BEST WAY)
          await Share.share({
            url: `file://${filePath}`,
            title: 'Download PDF',
          });

          // showToast('Select "Save to Files" to store the PDF.', 'info');
        } else {
          // Android logic
          await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
            {
              name: fileName,
              parentFolder: '',
              mimeType: 'application/pdf',
            },
            'Download',
            res.path(),
          );

          showToast('Visas saved to Downloads.', 'info');
        }
      })
      .catch(error => {
        console.log(error);
      });
  }, [showToast]);

  const filteredCards = useMemo(() => {
    const items = tabCardData[selectedTab];
    const raw = search.trim();
    if (!raw) return items;

    const query = raw.toLowerCase();
    const normalize = (value: string) =>
      value.toLowerCase().replace(/\s+/g, ' ').trim();

    return items
      .map(card => {
        const destinationMatch = normalize(card.destination).includes(query);
        const matchedApplicants = card.applicants.filter(applicant =>
          normalize(applicant.name).includes(query),
        );
        if (destinationMatch) return card;
        if (matchedApplicants.length === 0) return null;
        return { ...card, applicants: matchedApplicants };
      })
      .filter(Boolean) as OrdersCardData[];
  }, [search, selectedTab, tabCardData]);

  const baseCardsForTab = useMemo(
    () => tabCardData[selectedTab],
    [selectedTab, tabCardData],
  );

  const isSearching = search.trim().length > 0;
  const showNoApiDataEmptyState = !isSearching && baseCardsForTab.length === 0;
  const showNoSearchResults = isSearching && filteredCards.length === 0;

  const tabCounts = useMemo(
    () => ({
      all: tabCardData.all.length,
      action_required: tabCardData.action_required.length,
      in_progress: tabCardData.in_progress.length,
      completed: tabCardData.completed.length,
    }),
    [tabCardData],
  );

  const onPressOrder = useCallback(
    (_id: string) => navigation.navigate('ApplicationProgress', { applicationId: _id }),
    [navigation],
  );

  const handleHistoryNavigation = () => {
    // @ts-ignore - navigation type handled by stack
    navigation.navigate('History');
  }
  
  const handleStartExploring = () => {
    // @ts-ignore - navigation type handled by stack
    navigation.navigate('DashBoard');
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_006, AppColors.white_033, AppColors.black_051]}
        style={styles.topShadow}
      />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={Images.arrowLeftIcon}
            style={[
              styles.icon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>
            {t('my_orders')}
          </Text>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          onPress={handleHistoryNavigation}
        >
          <Image source={Images.historyIcon} style={styles.historyIcon} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('search_by_country_or_applicant_name')}
          placeholderTextColor={AppColors.black_005}
          value={search}
          onChangeText={setSearch}
        />
        <Image source={Images.searchIcon} style={styles.searchIcon} />
      </View>

      <OrdersTabBar
        tabs={tabs}
        tabCounts={tabCounts}
        selectedTab={selectedTab}
        onSelectTab={setSelectedTab}
      />

      <ScrollView
        style={styles.scrollView}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollArea,
          styles.scrollAreaGrow,
          showNoApiDataEmptyState && styles.scrollAreaEmptyCentered,
        ]}
      >
        {showNoApiDataEmptyState ? (
          <OrdersEmptyState
            containerStyle={styles.emptyStateNoTopPadding}
            title={t('no_orders_found')}
            subtitle={t('no_orders_found_subtitle')}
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
          filteredCards.map(card => (
            <OrdersCard
              key={card.id}
              card={card}
              onPressApplicant={onPressOrder}
              onPressFooterAction={actionId => {
                if (actionId === 'download_all') {
                  downloadFile();
                  return;
                }
                onPressOrder(card.id);
              }}
            />
          ))
        )}
      </ScrollView>

      <CommonToast
        visible={toastVisible}
        type={toastType}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </SafeAreaView>
  );
};

export default MyApplication;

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
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
  },
  historyIcon: {
    width: ScaleFont(22),
    height: ScaleFont(22),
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
    textAlign: 'left',
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: ScaleFont(25),
    borderBottomWidth: 1,
    borderColor: AppColors.white_002,
    paddingHorizontal: ScaleFont(28),
    justifyContent: 'flex-start',
    gap: ScaleFont(20),
    position: 'relative',
  },
  tabButton: {
    paddingVertical: ScaleFont(5),
    alignItems: 'center',
    position: 'relative',
  },
  tabText: {
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.black_006,
    fontSize: ScaleFont(13),
  },
  tabTextActive: {
    color: AppColors.blue_001,
  },
  tabIndicator: {
    height: ScaleFont(2),
    backgroundColor: 'transparent',
    position: 'absolute',
    bottom: -StyleSheet.hairlineWidth,
    left: 0,
    right: 0,
    borderRadius: ScaleFont(40),
  },
  tabIndicatorActive: {
    backgroundColor: AppColors.blue_001,
  },
  scrollArea: {
    paddingBottom: ScaleFont(20),
  },
  scrollView: {
    flex: 1,
  },
  scrollAreaGrow: {
    flexGrow: 1,
  },
  scrollAreaEmptyCentered: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 0,
  },
  emptyStateNoTopPadding: {
    paddingTop: 0,
  },
  // Empty state is now a separate component (Figma)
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
