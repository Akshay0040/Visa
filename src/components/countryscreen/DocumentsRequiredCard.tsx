import React, { useMemo, useState } from 'react';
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
import { AppColors } from '../../common/Colors';
import { Images } from '../../assets/images';
import { toDocumentItems } from '../../services/b2cService';
import type { PdpDocuments } from '../../services/b2cTypes';

interface DocumentItem {
  id: string;
  name: string;
  desc: string;
  icon: ImageSourcePropType;
  fallbackIcon: ImageSourcePropType;
}

type Props = {
  documents?: PdpDocuments;
  onPressViewAllDocuments?: () => void;
};

const fallbackIconForDocument = (id: string, name: string): ImageSourcePropType => {
  const value = `${id} ${name}`.toLowerCase();
  if (value.includes('passport')) return Images.passportIcon;
  if (value.includes('photo') || value.includes('photograph')) return Images.photographIcon;
  if (value.includes('bank') || value.includes('finance')) return Images.bankIcon;
  if (value.includes('insurance')) return Images.insuredIcon;
  if (value.includes('itinerary') || value.includes('ticket')) return Images.travelDetailsIcon;
  if (value.includes('form') || value.includes('cover')) return Images.documentTextIcon;
  if (value.includes('employment')) return Images.userIcon;
  return Images.documentModalIcon;
};

const DocumentIcon = ({
  source,
  fallback,
}: {
  source: ImageSourcePropType;
  fallback: ImageSourcePropType;
}) => {
  const [hasError, setHasError] = useState(false);
  return (
    <Image
      source={hasError ? fallback : source}
      style={styles.docIcon}
      onError={() => setHasError(true)}
    />
  );
};

const DocumentsRequiredCard: React.FC<Props> = ({
  documents: pdpDocuments,
  onPressViewAllDocuments,
}) => {
  const route = useRoute();
  const { selectedCountry }: any = route.params || {};
  const [modalVisible, setModalVisible] = useState(false);
  const { t } = useTranslation();

  const documents = useMemo<DocumentItem[]>(
    () =>
      toDocumentItems(pdpDocuments).map(doc => ({
        id: doc.id,
        name: doc.name,
        desc: doc.desc,
        icon: (doc.icon as ImageSourcePropType | undefined) || fallbackIconForDocument(doc.id, doc.name),
        fallbackIcon: fallbackIconForDocument(doc.id, doc.name),
      })),
    [pdpDocuments],
  );

  const displayedDocs = documents.slice(0, 3);
  const totalDocs = documents.length;

  if (totalDocs === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.docsCard}>
        <Text style={styles.docsTitle}>{t('documents_required')}</Text>

        {displayedDocs.map((item) => (
          <View key={item.id} style={styles.docItem}>
            <DocumentIcon source={item.icon} fallback={item.fallbackIcon} />
            <View>
              <Text style={styles.docName}>{item.name}</Text>
              <Text style={styles.docDesc}>{item.desc}</Text>
            </View>
          </View>
        ))}

        {totalDocs > 3 && (
          <TouchableOpacity
            onPress={() => {
              onPressViewAllDocuments?.();
              setModalVisible(true);
            }}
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
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(20),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
  },
  docsTitle: {
    fontSize: ScaleFont(16),
    marginTop: ScaleFont(20),
    color: AppColors.blue_003,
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
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
    textAlign: 'left',
  },
  docDesc: {
    fontSize: ScaleFont(12),
    color: AppColors.black_011,
    fontFamily: Fonts.PoppinsRegular,
    fontWeight: '400',
    textAlign: 'left',
     width:ScaleFont(200),
  },
  viewAllContainer: {
    backgroundColor: AppColors.blue_009,
    borderTopWidth: ScaleFont(2),
    borderTopColor: AppColors.blue_007,
    paddingVertical: ScaleFont(16),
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
