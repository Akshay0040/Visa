import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  I18nManager,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { Images } from '../../assets/images';
import CommonToast from '../../common/CommonToast';
import {
  DraftCard,
  DraftDeleteSheet,
  type DraftCardData,
} from './components/Drafts';
import { OrdersEmptyState } from './components/MyApplication';
import type { RootStackParamList } from '../../navigations/AppNavigator';
import LinearGradient from 'react-native-linear-gradient';

type DraftsNavigation = NativeStackNavigationProp<RootStackParamList, 'Drafts'>;

const getHeaderPaddingTop = (platformOS: typeof Platform.OS = Platform.OS) =>
  platformOS === 'ios' ? ScaleFont(30) : ScaleFont(40);

const Drafts = () => {
  const navigation = useNavigation<DraftsNavigation>();
  const { t } = useTranslation();

  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState<DraftCardData[]>([
    {
      id: 'draft-uae-1',
      destination: 'United Arab Emirates',
      countryCode: 'ae',
      visaType: 'Tourist e-Visa',
      stayInfo: '30 days stay',
      entryInfo: 'Single entry',
      validity: '90 days within 180 days (rolling)',
      applicants: [
        { id: 'a-1', name: 'Jeeone', completedSteps: 4, totalSteps: 4 },
        { id: 'a-2', name: 'Pawone', completedSteps: 3, totalSteps: 4 },
        { id: 'a-3', name: 'Alena', completedSteps: 1, totalSteps: 4 },
      ],
    },
    {
      id: 'draft-uae-2',
      destination: 'United Arab Emirates',
      countryCode: 'ae',
      visaType: 'Tourist e-Visa',
      stayInfo: '30 days stay',
      entryInfo: 'Single entry',
      validity: '90 days within 180 days (rolling)',
      applicants: [
        { id: 'b-1', name: 'Noah', completedSteps: 2, totalSteps: 4 },
        { id: 'b-2', name: 'Mina', completedSteps: 4, totalSteps: 4 },
        { id: 'b-3', name: 'Ravi', completedSteps: 3, totalSteps: 4 },
      ],
    },
  ]);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>(
    'info',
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

  const normalizedQuery = useMemo(() => search.trim().toLowerCase(), [search]);
  const isSearching = normalizedQuery.length > 0;

  const filteredDrafts = useMemo(() => {
    if (!isSearching) return drafts;

    return drafts
      .map(draft => {
        const destinationMatch = draft.destination.toLowerCase().includes(normalizedQuery);
        if (destinationMatch) return draft;

        const matchedApplicants = draft.applicants.filter(a =>
          a.name.toLowerCase().includes(normalizedQuery),
        );

        if (matchedApplicants.length === 0) return null;

        return {
          ...draft,
          applicants: matchedApplicants,
        };
      })
      .filter(Boolean) as DraftCardData[];
  }, [drafts, isSearching, normalizedQuery]);

  const showNoApiDataEmptyState = !isSearching && drafts.length === 0;
  const showNoSearchResults = isSearching && filteredDrafts.length === 0;

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleStartExploring = () => {
    // @ts-ignore - navigation type handled by stack
    navigation.navigate('Dashboard');
  };

  const openDeleteSheet = useCallback((draftId: string) => {
    setDeleteTargetId(draftId);
  }, []);

  const closeDeleteSheet = useCallback(() => {
    setDeleteTargetId(null);
  }, []);

  const confirmDelete = useCallback(() => {
    if (!deleteTargetId) return;
    setDrafts(prev => prev.filter(d => d.id !== deleteTargetId));
    setDeleteTargetId(null);
    showToast(t('application_deleted_from_drafts'), 'info');
  }, [deleteTargetId, showToast, t]);

  const onPressResume = useCallback(
    (draftId: string) => {
      showToast(
        t('resume_application', { defaultValue: 'Resume application' }),
        'info',
      );
    },
    [showToast, t],
  );

  const onPressApplicant = useCallback(
    (_draftId: string, _applicantId: string) => {
      showToast(t('resume_application', { defaultValue: 'Resume application' }), 'info');
    },
    [showToast, t],
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#E9F2F6', 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
        pointerEvents="none"
      />
      <CommonToast
        visible={toastVisible}
        type={toastType}
        message={toastMessage}
        onHide={handleToastHide}
      />

      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleBack}
          style={styles.headerIconWrap}
        >
          <Image
            source={Images.arrowLeftIcon}
            style={[styles.headerIcon, I18nManager.isRTL && styles.headerIconRtl]}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t('my_drafts')}</Text>

        <View style={styles.headerIconWrapHidden} />
      </View>

      {!showNoApiDataEmptyState && (
        <View style={styles.searchContainer}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('search_by_country_or_applicant')}
            placeholderTextColor="#B5B5B5"
            style={styles.searchInput}
            returnKeyType="search"
          />
          <Image source={Images.searchIcon} style={styles.searchIcon} />
        </View>
      )}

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
            iconSource={Images.noDraftsIcon}
            iconWrapperStyle={styles.draftsIconWrapper}
            containerStyle={styles.emptyStateNoTopPadding}
            title={t('no_drafts_title')}
            subtitle={t('no_drafts_subtitle')}
            ctaLabel={t('start_exploring')}
            onPressCta={handleStartExploring}
          />
        ) : showNoSearchResults ? (
          <View style={styles.noResultsContainer}>
            <Text style={styles.noResultsTitle}>{t('no_results_found')}</Text>
            <Text style={styles.noResultsSubtitle}>{t('try_different_search')}</Text>
          </View>
        ) : (
          filteredDrafts.map(draft => (
            <DraftCard
              key={draft.id}
              draft={draft}
              onPressTrash={() => openDeleteSheet(draft.id)}
              onPressResume={() => onPressResume(draft.id)}
              onPressApplicant={applicantId => onPressApplicant(draft.id, applicantId)}
            />
          ))
        )}
      </ScrollView>

      <DraftDeleteSheet
        visible={deleteTargetId !== null}
        onClose={closeDeleteSheet}
        onConfirmRemove={confirmDelete}
      />
    </SafeAreaView>
  );
};

export default Drafts;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    justifyContent: 'space-between',
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
    paddingHorizontal: ScaleFont(28),
    paddingTop: getHeaderPaddingTop(),
  },
  headerIconWrap: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconWrapHidden: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    opacity: 0,
  },
  headerIcon: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    resizeMode: 'contain',
    tintColor: '#00366B',
  },
  headerIconRtl: {
    transform: [{ rotate: '180deg' }],
  },
  headerTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: '#00366B',
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(20),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: Platform.OS === 'ios' ? ScaleFont(15) : ScaleFont(5),
    borderRadius: ScaleFont(14),
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    backgroundColor: 'transparent',
    zIndex: 2,
    marginHorizontal: ScaleFont(28),
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#00366B',
    textAlign: 'left',
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  scrollView: {
    flex: 1,
  },
  scrollArea: {
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(20),
  },
  scrollAreaGrow: {
    flexGrow: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 0,
  },
  emptyStateNoTopPadding: {
    paddingTop: 0,
  },
  draftsIconWrapper: {
    backgroundColor: '#EBF2FF',
  },
  noResultsContainer: {
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(20),
    gap: ScaleFont(8),
  },
  noResultsTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: '#00366B',
  },
  noResultsSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#667085',
  },
});

