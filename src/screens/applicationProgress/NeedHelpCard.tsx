import React from 'react';
import { Image, Linking, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import type { HelpChannel } from './types';
import { styles } from './styles';
import { t } from 'i18next';

/** Extract digits for wa.me (e.g. +91 8000-123-456 -> 918000123456) */
function toWhatsAppNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function NeedHelpCard({ channels }: { channels: HelpChannel[] }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, keyof RootStackParamList>>();
  const order = ['live_chat', 'whatsapp', 'email', 'call'];
  const byId = new Map(channels.map(c => [c.id, c]));
  const ordered = order.map(id => byId.get(id)).filter(Boolean) as HelpChannel[];

  const paletteById: Record<string, { bg: string; iconBg: string }> = {
    live_chat: { bg: '#E6EAFF', iconBg: '#F5F7FF' },
    whatsapp: { bg: '#E6F6EE', iconBg: '#F0FFF1' },
    email: { bg: '#F8E7E7', iconBg: '#FFF1F0' },
    call: { bg: '#E6F2FF', iconBg: '#EFF8FF' },
  };

  const handleChannelPress = (c: HelpChannel) => {
    if (c.id === 'live_chat') {
      navigation.navigate('InspireScreen', { fromLauncher: false });
      return;
    }
    if (c.id === 'whatsapp' && (c.phoneNumber || c.subtitle)) {
      const raw = c.phoneNumber ?? c.subtitle;
      const num = raw.startsWith('+') ? raw.slice(1).replace(/\D/g, '') : toWhatsAppNumber(raw);
      if (num) Linking.openURL(`https://wa.me/${num}`).catch(() => {});
      return;
    }
    if (c.id === 'email') {
      const email = c.email ?? c.subtitle;
      if (email) Linking.openURL(`mailto:${email}`).catch(() => {});
      return;
    }
    if (c.id === 'call' && (c.phoneNumber || c.subtitle)) {
      const phone = c.phoneNumber ?? c.subtitle;
      if (phone) Linking.openURL(`tel:${phone.replace(/\s/g, '')}`).catch(() => {});
    }
  };

  return (
    <View style={styles.helpCardContainer}>
      <Text style={styles.helpTitle}>{t('need_help')}</Text>

      <View style={styles.helpList}>
        {ordered.map(c => {
          const pal = paletteById[c.id] ?? { bg: c.backgroundColor, iconBg: c.iconwrapperColor };
          return (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.8}
              onPress={() => handleChannelPress(c)}
              style={[styles.helpRow, { backgroundColor: pal.bg }]}
            >
              <View style={[styles.helpIconWrap, { backgroundColor: pal.iconBg }]}>
                <Image source={c.icon} style={styles.helpIcon} />
              </View>
              <View style={styles.helpTextWrap}>
                <Text style={styles.helpRowTitle}>{c.title}</Text>
                <Text style={styles.helpRowSubtitle}>{c.subtitle}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.businessHoursPill}>
        <Text style={styles.businessHoursText}>
          Business hours: Mon to Sat, 10:00 AM to 07:00 PM
        </Text>
      </View>
    </View>
  );
}
