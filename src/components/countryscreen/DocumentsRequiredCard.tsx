import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ImageSourcePropType,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import DocumentsModal from './DocumentsModal';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import ApiService from '../../services/ApiService';
import DocumentsRequiredCardSkeleton from '../skeletons/DocumentsRequiredCardSkeleton';

interface DocumentItem {
  id: string;
  name: string;
  desc: string;
  icon: ImageSourcePropType;
}

const DocumentsRequiredCard: React.FC = () => {
  const route = useRoute();
  const { selectedCountry }: any = route.params || {};
  const [modalVisible, setModalVisible] = useState(false);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true); // 👈 added loading state
  const { t } = useTranslation();

  useEffect(() => {
    async function fetchDocuments() {
      try {
        setLoading(true); // start loading
        const res: any = await ApiService.request(
          `v1/visa/destination/documents?isoCode2=${selectedCountry?.isoCode2 || 'DE'}`,
          '',
          'GET'
        );

        console.log('## API Response:', res);

        const apiDocs =
          res?.Response?.Documents?.map((doc: any) => ({
            id: doc.Id,
            name: doc.Name,
            desc: doc.Desc,
            icon: { uri: doc.Icon } as ImageSourcePropType,
          })) || [];

        setDocuments(apiDocs);
      } catch (e) {
        console.error('Failed to fetch documents:', e);
      } finally {
        setLoading(false); // stop loading
      }
    }

    fetchDocuments();
  }, [selectedCountry]);

  const displayedDocs = documents.slice(0, 3);
  const totalDocs = documents.length;

  // 👇 Show skeleton when loading
  if (loading) {
    return <DocumentsRequiredCardSkeleton />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.docsCard}>
        <Text style={styles.docsTitle}>{t('documents_required')}</Text>

        {displayedDocs.map((item) => (
          <View key={item.id} style={styles.docItem}>
            <Image source={item.icon} style={styles.docIcon} />
            <View>
              <Text style={styles.docName}>{item.name}</Text>
              <Text style={styles.docDesc}>{item.desc}</Text>
            </View>
          </View>
        ))}

        {totalDocs > 3 && (
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            activeOpacity={0.8}
          >
            <View style={styles.viewAllContainer}>
              <Text style={styles.viewAllText}>
                {t('view_all')} {totalDocs} {t('documents')}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Modal */}
      <DocumentsModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        documents={documents}
        nationality={selectedCountry?.nationality || t('country')}
      />
    </View>
  );
};

export default DocumentsRequiredCard;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  docsCard: {
    backgroundColor: '#fff',
    borderRadius: ScaleFont(20),
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    overflow: 'hidden',
  },
  docsTitle: {
    fontSize: ScaleFont(16),
    marginTop: ScaleFont(20),
    color: '#00366B',
    fontFamily: Fonts.PoppinsMedium,
    paddingHorizontal: ScaleFont(16),
    textAlign: 'left',
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: ScaleFont(20),
    marginVertical: ScaleFont(8),
    paddingHorizontal: ScaleFont(16),
  },
  docIcon: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    marginRight: ScaleFont(20),
  },
  docName: {
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsMedium,
    textAlign: 'left',
  },
  docDesc: {
    fontSize: ScaleFont(12),
    color: '#54595E',
    fontFamily: Fonts.PoppinsRegular,
    fontWeight: '400',
    textAlign: 'left',
     width:ScaleFont(200),
  },
  viewAllContainer: {
    backgroundColor: '#E6F2FF4D',
    borderTopWidth: ScaleFont(2),
    borderTopColor: '#F2F2F8',
    paddingVertical: ScaleFont(16),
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
