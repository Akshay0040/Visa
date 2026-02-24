import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Image,
  I18nManager,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import DocumentInfoNote from '../application/applicationComponents/DocumentInfoNote';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import * as DocumentPicker from '@react-native-documents/picker';
import CommonToast from '../../common/CommonToast';
import MyDocumentsSkeleton from '../skeletons/MyDocumentsSkeleton';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

interface Document {
  id: string;
  type: string;
  lastUpdated: string;
  syncedOffline: boolean;
}

interface CustomToggleProps {
  value: boolean;
  onToggle: (newValue: boolean) => void;
}

export const CustomToggle = ({ value, onToggle }: CustomToggleProps) => {
  return (
    <TouchableOpacity
      testID="offline-toggle"
      activeOpacity={0.8}
      onPress={() => onToggle(!value)}
      style={[
        styles.toggleContainer,
        { backgroundColor: value ? AppColors.blue_001 : AppColors.blue_012 },
        I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
      ]}
    >
      <View
        style={[
          styles.toggleCircle,
          value ? styles.toggleOn : styles.toggleOff,
        ]}
      />
    </TouchableOpacity>
  );
};

export const getHeaderPaddingTop = (platformOS: typeof Platform.OS = Platform.OS) =>
  platformOS === 'ios' ? ScaleFont(30) : ScaleFont(40);

const MyDocuments = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showOfflineOnly, setShowOfflineOnly] = useState(false);
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>(
    'success',
  );
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      type: t('document_passport'),
      lastUpdated: t('jan_10_2025'),
      syncedOffline: true,
    },
    {
      id: '2',
      type: t('document_id_1'),
      lastUpdated: t('jan_10_2025'),
      syncedOffline: true,
    },
    {
      id: '3',
      type: t('document_id_2'),
      lastUpdated: t('jan_10_2025'),
      syncedOffline: true,
    },
  ]);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleToastHide = () => {
    setToastVisible(false);
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.type
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesOffline = showOfflineOnly ? doc.syncedOffline : true;
    return matchesSearch && matchesOffline;
  });

  const handleReplace = async (docId: string) => {
    try {
      const result = await DocumentPicker.pick({
        allowMultiSelection: false,
        type: [DocumentPicker.types.pdf, 'image/jpeg', 'image/png'],
        copyTo: 'cachesDirectory',
      });

      if (!result || !result[0]) return;

      const selected = result[0];

      // Allowed types
      const validFormats = ['image/jpeg', 'image/png', 'application/pdf'];

      if (!validFormats.includes(selected.type || '')) {
        setToastVisible(true);
        setToastType('error');
        setToastMessage(t('invalid_format_message')); // ← translation key
        return;
      }

      // Update document
      setTimeout(() => {
        setDocuments(prevDocs =>
          prevDocs.map(doc =>
            doc.id === docId
              ? {
                  ...doc,
                  lastUpdated: new Date().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  }),
                }
              : doc,
          ),
        );

        setToastVisible(true);
        setToastType('success');
        setToastMessage(t('document_updated'));
      }, 1500);
    } catch (error: any) {
      if (error?.message?.includes('cancelled')) return;

      setToastVisible(true);
      setToastType('error');
      setToastMessage(t('failed_to_pick'));
    }
  };

  if (loading) {
    return <MyDocumentsSkeleton />;
  }

  return (
    <View style={styles.container}>
      {/* 🔵 ADD TOP SHADOW HERE */}
      <LinearGradient
        colors={[AppColors.blue_006, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      {/* Header */}
      <View testID="header-container" style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} testID="back-btn">
          <Image
            testID="back-icon"
            source={Images.arrowLeftIcon}
            style={[
              styles.icon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{t('my_documents')}</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('search_document_name')}
          placeholderTextColor={AppColors.black_005}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Image
          source={Images.searchIcon}
          style={styles.searchIcon}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Banner */}
        <View>
          <DocumentInfoNote
            text={t('info_note_text')}
            icon={Images.documentIcon}
            iconSize={14}
          />
        </View>

        {/* Offline Toggle */}
        <View style={styles.offlineToggleContainer}>
          <Text style={styles.offlineToggleText}>{t('show_only_offline')}</Text>
          <CustomToggle value={showOfflineOnly} onToggle={setShowOfflineOnly} />
        </View>

        {/* Document List */}
        {/* No Results Message */}
        {filteredDocuments.length === 0 && searchQuery.length > 0 ? (
          <View
            style={{ paddingVertical: ScaleFont(30), alignItems: 'center' }}
          >
            <Text
              style={{
                fontSize: ScaleFont(14),
                fontFamily: Fonts.PoppinsMedium,
                color: AppColors.blue_003,
                marginBottom: ScaleFont(6),
              }}
            >
              {t('no_documents_found')}
            </Text>

            <Text
              style={{
                fontSize: ScaleFont(12),
                fontFamily: Fonts.PoppinsRegular,
                color: AppColors.blue_003,
              }}
            >
              {t('try_adjusting_your_search')}
            </Text>
          </View>
        ) : (
          filteredDocuments.map(doc => (
            <View key={doc.id} style={styles.documentCard}>
              <Text style={styles.documentType}>{doc.type}</Text>
              <Text style={styles.documentDate}>
                {t('last_updated')}: {doc.lastUpdated}
              </Text>

              <View style={styles.syncedContainer}>
                <Image
                  source={Images.successToastIcon}
                  style={styles.successIcon}
                />
                <Text style={styles.syncedText}>{t('synced_for_offline')}</Text>
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.replaceButton}
                  onPress={() => handleReplace(doc.id)}
                >
                  <Text style={styles.replaceButtonText}>{t('replace')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.downloadButton}>
                  <Text style={styles.downloadButtonText}>{t('download')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <CommonToast
        visible={toastVisible}
        type={toastType}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </View>
  );
};

export default MyDocuments;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: getHeaderPaddingTop(),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2, // header on top of shadow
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
  offlineToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: ScaleFont(12),
    marginBottom: ScaleFont(18),
  },
  offlineToggleText: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
  },
  documentCard: {
    backgroundColor: AppColors.white_003,
    marginBottom: ScaleFont(20),
    paddingVertical: ScaleFont(16),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(10),
  },
  documentType: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(4),
  },
  documentDate: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.white_004,
    marginBottom: ScaleFont(4),
  },
  syncedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(8),
  },
  syncedText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.white_004,
    marginLeft: 6,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: ScaleFont(14),
  },
  replaceButton: {
    flex: 1,
    paddingVertical: ScaleFont(8),
    borderRadius: ScaleFont(6),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_012,
  },
  replaceButtonText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  downloadButton: {
    flex: 1,
    paddingVertical: ScaleFont(8),
    borderRadius: ScaleFont(6),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  downloadButtonText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
  },
  successIcon: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    resizeMode: 'contain',
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120), // adjust height of shadow
    zIndex: 1,
  },
  toggleContainer: {
    width: ScaleFont(40),
    height: ScaleFont(20),
    borderRadius: ScaleFont(30),
    justifyContent: 'center',
  },
  toggleCircle: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(20),
    backgroundColor: AppColors.white,
    position: 'absolute',
  },
  toggleOff: {
    left: ScaleFont(2),
  },
  toggleOn: {
    right: ScaleFont(2),
  },
});
