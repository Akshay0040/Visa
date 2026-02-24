import React from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as DocumentPicker from '@react-native-documents/picker';
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import { Images } from '../assets/images';
import { AppColors } from '../common/Colors';

export type TrackingDocAction = 'view' | 'edit';

export type TrackingDocItem = {
  id: string;
  title: string;
  reason: string;
  actions: TrackingDocAction[];
};

export function TrackingDetailsDocumentsCard({
  title = 'Tracking details',
  actionLabel = 'Track visa',
  onPressAction,
  items,
  bannerText,
  onDocumentPicked,
}: {
  title?: string;
  actionLabel?: string;
  onPressAction?: () => void;
  items: TrackingDocItem[];
  bannerText: string;
  /** Called when user picks a document from the picker after tapping edit. Optional. */
  onDocumentPicked?: (item: TrackingDocItem, file: { name: string; uri: string; type?: string }) => void;
}) {
  const handleEditPress = async (item: TrackingDocItem) => {
    try {
      const result = await DocumentPicker.pick({
        allowMultiSelection: false,
        type: [DocumentPicker.types.images, DocumentPicker.types.pdf],
      });
      const selected = result?.[0];
      if (selected?.uri) {
        onDocumentPicked?.(item, {
          name: selected.name ?? '',
          uri: selected.uri,
          type: selected.type ?? undefined,
        });
      }
    } catch (e: any) {
      if (e?.code !== 'DOCUMENT_PICKER_CANCELED' && e?.message !== 'User canceled document picker') {
        Alert.alert('Error', e?.message ?? 'Failed to pick document.');
      }
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{title}</Text>
        <TouchableOpacity activeOpacity={0.8} onPress={onPressAction}>
          <Text style={styles.headerAction}>{actionLabel}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      <View style={styles.body}>
        {items.map(item => (
          <View key={item.id} style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.docTitle}>{item.title}</Text>
              <Text
                style={styles.docReason}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {item.reason}
              </Text>
            </View>

            <View style={styles.actions}>
              {item.actions.includes('view') && (
                <TouchableOpacity activeOpacity={0.8} style={styles.iconButton}>
                  <Image source={Images.icEye} style={styles.icon} />
                </TouchableOpacity>
              )}
              {item.actions.includes('edit') && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.iconButton}
                  onPress={() => handleEditPress(item)}
                >
                  <Image source={Images.editPencilIcon} style={styles.icon} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.banner}>
        <View style={styles.bannerIconWrap}>
          <Image source={Images.bestProductIcon} style={styles.bannerIcon} />
        </View>
        <Text style={styles.bannerText}>{bannerText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: ScaleFont(26),
    marginHorizontal: ScaleFont(30),
    borderRadius: ScaleFont(20),
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
  },
  headerAction: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_001,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: AppColors.blue_002,
  },
  body: {
    paddingHorizontal: ScaleFont(20),
    paddingTop: ScaleFont(14),
    paddingBottom: ScaleFont(18),
    gap: ScaleFont(22),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: ScaleFont(12),
  },
  rowText: { flex: 1, gap: ScaleFont(6) },
  docTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    alignSelf: 'flex-start',
  },
  docReason: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.red_002,
    lineHeight: ScaleFont(18),
    alignSelf: 'flex-start',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    paddingTop: ScaleFont(4),
  },
  iconButton: {
    width: ScaleFont(34),
    height: ScaleFont(34),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_007,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  banner: {
    backgroundColor: AppColors.green_001,
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  bannerIconWrap: {
    width: ScaleFont(28),
    height: ScaleFont(28),
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  bannerText: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.green_002,
    lineHeight: ScaleFont(18),
  },
});

