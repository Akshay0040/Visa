import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { styles } from './styles';

export function SimpleLinkCard({
  title,
  actionLabel,
  onPressAction,
}: {
  title: string;
  actionLabel: string;
  onPressAction?: () => void;
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.simpleCardHeader}>
        <Text style={styles.sectionCardTitle}>{title}</Text>
        <TouchableOpacity activeOpacity={0.8} onPress={onPressAction}>
          <Text style={styles.sectionCardAction}>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
