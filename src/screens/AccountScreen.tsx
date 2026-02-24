import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  I18nManager,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { RootStackParamList } from '../navigations/AppNavigator';
import { getAccountData, AccountData, MenuItem } from '../data/mockAccountData';
import FooterSection from '../components/homescreen/FooterSection';
import type { FooterData } from '../services/visaInfoService';
import { useLocalizedUserData } from '../hooks/useLocalizedUserData';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';
import AccountScreenSkeleton from '../components/skeletons/AccountScreenSkeleton';
import { Images } from '../assets/images';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../common/Colors';

type AccountScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'AccountScreen'
>;

const AccountScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<AccountScreenNavigationProp>();
  const [accountData, setAccountData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Toggle this to test different states
  const [footerData, setFooterData] = useState<FooterData | null>(null);
  // ✅ Use localized user data hook (updates when language changes)
  const { nationality, residency } = useLocalizedUserData();

  useEffect(() => {
    loadAccountData();
    loadFooterData();
  }, [isAuthenticated]);

  const getFlagUrl = (countryCode: string) => {
    if (!countryCode) return '';
    return `https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`;
  };

  const loadFooterData = async () => {
    try {
      const localData = await import('../data/visaInfo.json');
      setFooterData(localData.default.footer);
    } catch (error) {}
  };

  const loadAccountData = async () => {
    setLoading(true);
    try {
      const data = await getAccountData(isAuthenticated);
      setAccountData(data);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    // navigation.navigate('LoginMainScreen');

    // navigation.navigate('VerificationScreen', {
    //     mode: "registration",
    //     inputType: 'phoneOrEmail',
    //   });
    navigation.navigate('LoginMainScreen');
  };

  const handleLogin = () => {
    // Navigate to LoginMainScreen with login mode
    navigation.navigate('LoginMainScreen', { mode: 'login' });
  };

  const handleEditProfile = () => {
    // Navigate to Edit Profile screen (to be created)
  };

  const handleMenuItemPress = (item: MenuItem) => {
    // Handle navigation for each menu item
    if (item.id === 'my-applications') {
      navigation.navigate('MyApplication');
    } else if (item.id === 'my-drafts') {
      navigation.navigate('Drafts');
    } else if (item.id === 'my-documents') {
      navigation.navigate('MyDocuments');
    } else if (item.id === 'wishlist') {
      navigation.navigate('Wishlist');
    } else if (item.id === 'language') {
      navigation.navigate('Language');
    } else if (item.id === 'notifications') {
      navigation.navigate('NotificationSettingsScreen');
    }else if (item.id === 'contact-us') {
      navigation.navigate('GetHelpScreen');
    }
  };

  const getIconSource = (itemId: string) => {
    const iconMap: Record<string, any> = {
      'nationality-residency': Images.userIcon,
      'my-applications': Images.myOrdersIcon,
      'my-drafts': Images.editActionIcon,
      'my-documents': Images.documentTextIcon,
      wishlist: Images.wishlistIcon,
      language: Images.programAlgorithmIcon,
      notifications: Images.notificationIcon,
      'contact-us': Images.questionIcon,
    };

    return iconMap[itemId] || Images.userIcon; // Default fallback
  };

  const renderMenuItemSubtitle = (item: MenuItem) => {
    if (item.id === 'nationality-residency' && (nationality || residency)) {
      return (
        <View style={styles.nationalityResidencyRow}>
          {nationality && (
            <View style={styles.flagTextRow}>
              <Image
                source={{ uri: getFlagUrl(nationality.code) }}
                style={styles.roundFlag}
                resizeMode="cover"
              />
              <Text style={styles.nationalityResidencyText}>
                {nationality.nationality || nationality.name} {t('passport')}
              </Text>
            </View>
          )}
          {nationality && residency && (
            <Text style={styles.nationalityResidencyText}> • </Text>
          )}
          {residency && (
            <View style={styles.flagTextRow}>
              <Image
                source={{ uri: getFlagUrl(residency.code) }}
                style={styles.roundFlag}
                resizeMode="cover"
              />
              <Text style={styles.nationalityResidencyText}>
                {residency.residency || residency.name} {t('resident')}
              </Text>
            </View>
          )}
        </View>
      );
    }
    return item.subtitle ? (
      <Text style={styles.menuItemSubtitle}>{t(item.subtitle)}</Text>
    ) : null;
  };

  if (loading || !accountData) {
    return <AccountScreenSkeleton />;
  }

  const { user, menuItems, appVersion } = accountData;

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_002, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={Images.backArrowIcon}
            // style={styles.backIcon}
            style={[
              styles.backIcon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('account_title')}</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {accountData.isAuthenticated && user ? (
          // Authenticated State
          <>
            {/* Profile Section */}
            <View style={styles.profileSection}>
              {/* Avatar */}
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{user.initials}</Text>
                </View>
              </View>

              {/* User Name */}
              <Text style={styles.userName}>{user.name}</Text>

              {/* Email with Verified Icon */}
              <View style={styles.emailContainer}>
                <Text style={styles.emailText}>{user.email}</Text>
                {user.emailVerified && (
                  <Image
                    source={Images.checkCircleIcon}
                    style={styles.verifiedIcon}
                  />
                )}
              </View>

              {/* Edit Profile Button */}
              <TouchableOpacity
                style={styles.editProfileButton}
                onPress={handleEditProfile}
              >
                <Text style={styles.editProfileText}>{t('edit_profile')}</Text>
              </TouchableOpacity>
            </View>

            {/* Menu Items */}
            <View style={styles.menuContainer}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.menuItem,
                    index === 0 && styles.menuItemFirst,
                    index === menuItems.length - 1 && styles.menuItemLast,
                  ]}
                  onPress={() => handleMenuItemPress(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuIconContainer}>
                      <Image
                        source={getIconSource(item.id)}
                        style={[styles.menuIconImage, item.id === 'my-applications' && { width: ScaleFont(15), height: ScaleFont(15) }]}
                        resizeMode="contain"
                      />
                    </View>
                    <View style={styles.menuItemTextContainer}>
                      <Text style={styles.menuItemTitle}>
                        {item.id === 'my-drafts' && typeof item.count === 'number'
                          ? t(item.title, { count: item.count })
                          : t(item.title)}
                      </Text>
                      {renderMenuItemSubtitle(item)}
                    </View>
                  </View>
                  <Image
                    source={Images.rightChevronIcon}
                    style={[
                      styles.rightChevron,
                      I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          // Guest State
          <>
            {/* Branding Section */}
            <View style={styles.brandingSection}>
              <View style={styles.brandingTextContainer}>
                <Image
                  source={Images.searchBannerIcon}
                  style={styles.bannerImg}
                />
              </View>
            </View>

            {/* Register/Login Buttons */}
            <View style={styles.authButtonsContainer}>
              <TouchableOpacity
                style={styles.registerButton}
                onPress={handleRegister}
              >
                <Text style={styles.registerButtonText}>{t('register')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleLogin}
                activeOpacity={0.8}
              >
                <Text style={styles.loginButtonText}>{t('login')}</Text>
              </TouchableOpacity>
            </View>

            {/* Menu Items */}
            <View style={styles.menuContainer}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.menuItem,
                    index === 0 && styles.menuItemFirst,
                    index === menuItems.length - 1 && styles.menuItemLast,
                  ]}
                  onPress={() => handleMenuItemPress(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuIconContainer}>
                      <Image
                        source={getIconSource(item.id)}
                        style={styles.menuIconImage}
                        resizeMode="contain"
                      />
                    </View>
                    <View style={styles.menuItemTextContainer}>
                      <Text style={styles.menuItemTitle}>{t(item.title)}</Text>
                      {renderMenuItemSubtitle(item)}
                    </View>
                  </View>
                  <Image
                    source={Images.rightChevronIcon}
                    style={[
                      styles.rightChevron,
                      I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* Footer Links */}
        <View style={styles.footerLinks}>
          <TouchableOpacity style={styles.footerLink}>
            <Text style={styles.footerLinkText}>
              {t('big_terms_conditions')}
            </Text>
            <Image
              source={Images.rightChevronIcon}
              style={[
                styles.rightChevron,
                I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
              ]}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerLink}>
            <Text style={styles.footerLinkText}>{t('big_privacy_policy')}</Text>
            <Image
              source={Images.rightChevronIcon}
              style={[
                styles.rightChevron,
                I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
              ]}
            />
          </TouchableOpacity>
          <Text style={styles.appVersion}>
            {t('app_version')} {appVersion}
          </Text>
        </View>

        {/* Footer Section */}
        {footerData && <FooterSection data={footerData} />}

        {/* Toggle Button for Testing (Remove in production) */}
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setIsAuthenticated(!isAuthenticated)}
        >
          <Text style={styles.toggleButtonText}>
            {isAuthenticated
              ? t('switch_to_guest')
              : t('switch_to_authenticated')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AccountScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: ScaleFont(15),
    paddingHorizontal: ScaleFont(28),
    paddingTop: Platform.OS === 'ios' ? ScaleFont(25) : ScaleFont(35),
    backgroundColor: 'transparent',
    zIndex: 2, // header on top of shadow
  },
  headerTitle: {
    flex: 1,
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    textAlign: 'center',
    marginStart: ScaleFont(-20),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: ScaleFont(40),
  },
  // Profile Section (Authenticated)
  profileSection: {
    alignItems: 'center',
    paddingVertical: ScaleFont(20),
    paddingHorizontal: ScaleFont(28),
  },
  avatarContainer: {
    marginBottom: ScaleFont(16),
  },
  avatar: {
    width: ScaleFont(80),
    height: ScaleFont(80),
    borderRadius: ScaleFont(40),
    backgroundColor: AppColors.blue_002,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarText: {
    fontSize: ScaleFont(32),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_001,
    textAlign: 'center',
    includeFontPadding: false, // removes Android font padding
    textAlignVertical: 'center', // helps vertical centering
    lineHeight: ScaleFont(36), // fine-tunes visual balance
  },
  userName: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_003,
    marginBottom: ScaleFont(2),
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(20),
  },
  emailText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    marginRight: ScaleFont(3),
  },
  verifiedIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    resizeMode: 'contain',
  },
  editProfileButton: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    borderRadius: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.black_003,
    width: '100%',
  },
  editProfileText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_001,
    textAlign: 'center',
  },
  // Branding Section (Guest)
  brandingSection: {
    alignItems: 'center',
    paddingVertical: ScaleFont(30),
  },
  brandingTextContainer: {
    alignItems: 'center',
  },
  brandingTextLine1: {
    fontSize: ScaleFont(24),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    marginBottom: ScaleFont(4),
  },
  brandingTextLine2Container: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  brandingTextLine2: {
    fontSize: ScaleFont(36),
    fontFamily: Fonts.PoppinsBold,
    color: AppColors.blue_003,
  },
  airplaneContainer: {
    position: 'absolute',
    left: ScaleFont(-70),
    top: ScaleFont(-5),
    transform: [{ rotate: '-15deg' }],
  },
  airplaneIcon: {
    opacity: 0.4,
  },
  // Auth Buttons (Guest)
  authButtonsContainer: {
    flexDirection: 'row',
    paddingHorizontal: ScaleFont(28),
    marginBottom: ScaleFont(30),
    columnGap: ScaleFont(20),
  },
  registerButton: {
    flex: 1,
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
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
  registerButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  loginButton: {
    flex: 1,
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  loginButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
  // Menu Container
  menuContainer: {
    borderRadius: ScaleFont(10),
    marginHorizontal: ScaleFont(28),
    marginBottom: ScaleFont(20),
    overflow: 'hidden',
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
    paddingVertical: ScaleFont(10),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(16),
    paddingHorizontal: ScaleFont(20),
  },
  menuItemFirst: {
    borderTopLeftRadius: ScaleFont(12),
    borderTopRightRadius: ScaleFont(12),
  },
  menuItemLast: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: ScaleFont(12),
    borderBottomRightRadius: ScaleFont(12),
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIconContainer: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    borderRadius: ScaleFont(20),
    backgroundColor: AppColors.blue_002,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: ScaleFont(12),
  },
  menuIconImage: {
    width: ScaleFont(20),
    height: ScaleFont(20),
  },
  menuItemTextContainer: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    marginBottom: ScaleFont(2),
    textAlign: 'left',
  },
  menuItemSubtitle: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black_004,
    textAlign: 'left',
  },
  // Footer Links
  footerLinks: {
    paddingHorizontal: ScaleFont(48),
    marginBottom: ScaleFont(20),
  },
  footerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(12),
  },
  footerLinkText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
  },
  // Footer Meta
  appVersion: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.black_004,
    marginTop: ScaleFont(12),
  },
  // Toggle Button (for testing - remove in production)
  toggleButton: {
    marginHorizontal: ScaleFont(20),
    marginTop: ScaleFont(20),
    paddingVertical: ScaleFont(12),
    backgroundColor: AppColors.white_006,
    borderRadius: ScaleFont(8),
    alignItems: 'center',
  },
  toggleButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_015,
  },
  backIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  bannerImg: {
    height: ScaleFont(75),
    resizeMode: 'contain',
  },
  rightChevron: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
  },
  nationalityResidencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  flagTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roundFlag: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    borderRadius: ScaleFont(8),
    marginRight: ScaleFont(4),
  },
  nationalityResidencyText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120), // adjust height of shadow
    zIndex: 1,
  },
});
