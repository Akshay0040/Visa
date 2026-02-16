import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { styles } from './styles';
import { t } from 'i18next';

export function CompletedFooterButtons({
  onEmailVisa,
  onDownloadVisa,
}: {
  onEmailVisa?: () => void;
  onDownloadVisa?: () => void;
}) {
  return (
    <View style={styles.completedFooterBar}>
      <View style={styles.completedFooterButtonsRow}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onEmailVisa}
          style={styles.completedFooterEmailButton}
        >
          <Text style={styles.completedFooterEmailButtonText}>{t('email_visa')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onDownloadVisa}
          style={styles.completedFooterDownloadButton}
        >
          <Text style={styles.completedFooterDownloadButtonText}>{t('download_visa')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
