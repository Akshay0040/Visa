import React from 'react';
import { Image, Linking, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import type { HelpChannel } from './types';
import { styles } from './styles';
import { t } from 'i18next';
import { AppColors } from '../../common/Colors';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

function toWhatsAppNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function NeedHelpCard({ channels }: { channels: HelpChannel[] }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, keyof RootStackParamList>>();
  const order = ['live_chat', 'whatsapp', 'email', 'call'];
  const byId = new Map(channels.map(c => [c.id, c]));
  const ordered = order.map(id => byId.get(id)).filter(Boolean) as HelpChannel[];

  const paletteById: Record<string, { bg: string; iconBg: string }> = {
    live_chat: { bg: AppColors.blue_043, iconBg: AppColors.white_020 },
    whatsapp: { bg: AppColors.green_001, iconBg: AppColors.green_006 },
    email: { bg: AppColors.red_001, iconBg: AppColors.red_010 },
    call: { bg: AppColors.blue_002, iconBg: AppColors.blue_044 },
  };

  const handleChannelPress = async (c: HelpChannel) => {
    const params = {
      type: c.id === 'call' ? 'phone' : c.id,
      entry_method: 'my_orders',
    };
    await trackEvent(EventConstants.VISA_SUPPORT_CONTACT_CLICK, params);
    if (c.id === 'live_chat') {
      navigation.navigate('InspireScreen', { fromLauncher: false });
      return;
    }
    if (c.id === 'whatsapp' && (c.phoneNumber || c.subtitle)) {
      const raw = c.phoneNumber ?? c.subtitle ?? '';
      const num = raw?.startsWith('+') ? raw?.slice(1).replace(/\D/g, '') : toWhatsAppNumber(raw ?? '');
      if (num) Linking.openURL(`https://wa.me/${num}`).catch(() => {});
      return;
    }
    if (c.id === 'email') {
      const email = c.email ?? c.subtitle ?? '';
      if (email) Linking.openURL(`mailto:${email}`).catch(() => {});
      return;
    }
    if (c.id === 'call' && (c.phoneNumber || c.subtitle)) {
      const phone = c.phoneNumber ?? c.subtitle ?? '';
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
          {t('business_hours', { days: 'Mon to Sat', time: '10:00 AM to 07:00 PM' })}
        </Text>
      </View>
    </View>
  );
}
