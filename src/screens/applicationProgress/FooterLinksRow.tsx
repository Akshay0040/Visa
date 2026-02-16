import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { styles } from './styles';

export function FooterLinksRow({ links }: { links: string[] }) {
  if (!links?.length) return null;
  return (
    <View style={styles.footerLinksRow}>
      {links.map(l => (
        <TouchableOpacity key={l} activeOpacity={0.8}>
          <Text style={styles.footerLinkText}>{l}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
