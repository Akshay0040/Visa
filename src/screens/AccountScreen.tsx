import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { RootStackParamList } from '../navigations/AppNavigator';
import { getAccountData, AccountData, MenuItem } from '../data/mockAccountData';

type AccountScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AccountScreen'>;

const AccountScreen: React.FC = () => {
  const navigation = useNavigation<AccountScreenNavigationProp>();
  const [accountData, setAccountData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Toggle this to test different states

  useEffect(() => {
    loadAccountData();
  }, [isAuthenticated]);

  const loadAccountData = async () => {
    setLoading(true);
    try {
      const data = await getAccountData(isAuthenticated);
      setAccountData(data);
    } catch (error) {
      console.error('Error loading account data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    navigation.navigate('RegisterScreen');
  };

  const handleLogin = () => {
    navigation.navigate('LoginScreen');
  };

  const handleEditProfile = () => {
    // Navigate to Edit Profile screen (to be created)
    console.log('Navigate to Edit Profile');
  };

  const handleMenuItemPress = (item: MenuItem) => {
    console.log('Navigate to:', item.route);
    // Handle navigation for each menu item
  };

  const getIconComponent = (iconName: string) => {
    const iconMap: Record<string, string> = {
      person: 'person-outline',
      language: 'language',
      contact: 'help-outline',
      applications: 'edit',
      documents: 'sync', // Document with sync icon
      wishlist: 'favorite-border',
      notifications: 'notifications-none',
    };

    return iconMap[iconName] || 'circle';
  };

  if (loading || !accountData) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { user, menuItems, appVersion } = accountData;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={ScaleFont(24)} color="#00366B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account</Text>
        <View style={styles.headerSpacer} />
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
                  <Icon name="check-circle" size={ScaleFont(16)} color="#07A654" style={styles.verifiedIcon} />
                )}
              </View>

              {/* Edit Profile Button */}
              <TouchableOpacity style={styles.editProfileButton} onPress={handleEditProfile}>
                <Text style={styles.editProfileText}>Edit Profile</Text>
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
                      <Icon
                        name={getIconComponent(item.icon)}
                        size={ScaleFont(20)}
                        color="#0080FF"
                      />
                    </View>
                    <View style={styles.menuItemTextContainer}>
                      <Text style={styles.menuItemTitle}>{item.title}</Text>
                      {item.subtitle && (
                        <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
                      )}
                    </View>
                  </View>
                  <Icon name="chevron-right" size={ScaleFont(24)} color="#BDBFC1" />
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
                <Text style={styles.brandingTextLine1}>Search.</Text>
                <View style={styles.brandingTextLine2Container}>
                  <Text style={styles.brandingTextLine2}>Visa. Go.</Text>
                  {/* Airplane icon placeholder - you can replace with actual SVG/Image */}
                  <View style={styles.airplaneContainer}>
                    <Icon name="flight" size={ScaleFont(60)} color="#0080FF" style={styles.airplaneIcon} />
                  </View>
                </View>
              </View>
            </View>

            {/* Register/Login Buttons */}
            <View style={styles.authButtonsContainer}>
              <TouchableOpacity
                style={styles.registerButton}
                onPress={handleRegister}
                activeOpacity={0.8}
              >
                <Text style={styles.registerButtonText}>Register</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleLogin}
                activeOpacity={0.8}
              >
                <Text style={styles.loginButtonText}>Login</Text>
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
                      <Icon
                        name={getIconComponent(item.icon)}
                        size={ScaleFont(20)}
                        color="#0080FF"
                      />
                    </View>
                    <View style={styles.menuItemTextContainer}>
                      <Text style={styles.menuItemTitle}>{item.title}</Text>
                      {item.subtitle && (
                        <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
                      )}
                    </View>
                  </View>
                  <Icon name="chevron-right" size={ScaleFont(24)} color="#BDBFC1" />
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* Footer Links */}
        <View style={styles.footerLinks}>
          <TouchableOpacity
            style={styles.footerLink}
            onPress={() => console.log('Terms & Conditions')}
          >
            <Text style={styles.footerLinkText}>Terms & Conditions</Text>
            <Icon name="chevron-right" size={ScaleFont(20)} color="#BDBFC1" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.footerLink}
            onPress={() => console.log('Privacy Policy')}
          >
            <Text style={styles.footerLinkText}>Privacy Policy</Text>
            <Icon name="chevron-right" size={ScaleFont(20)} color="#BDBFC1" />
          </TouchableOpacity>
        </View>

        {/* App Version and Powered By */}
        <View style={styles.footerMeta}>
          <Text style={styles.appVersion}>App version {appVersion}</Text>
          <Text style={styles.poweredBy}>Powered by JETT</Text>
        </View>

        {/* Toggle Button for Testing (Remove in production) */}
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setIsAuthenticated(!isAuthenticated)}
        >
          <Text style={styles.toggleButtonText}>
            {isAuthenticated ? 'Switch to Guest' : 'Switch to Authenticated'}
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
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(16),
    borderBottomWidth: ScaleFont(1),
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: ScaleFont(8),
  },
  headerTitle: {
    flex: 1,
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
    textAlign: 'center',
    marginRight: ScaleFont(32), // Compensate for back button width
  },
  headerSpacer: {
    width: ScaleFont(40),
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
    paddingVertical: ScaleFont(40),
    paddingHorizontal: ScaleFont(20),
  },
  avatarContainer: {
    marginBottom: ScaleFont(16),
  },
  avatar: {
    width: ScaleFont(80),
    height: ScaleFont(80),
    borderRadius: ScaleFont(40),
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: ScaleFont(32),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
  },
  userName: {
    fontSize: ScaleFont(20),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
    marginBottom: ScaleFont(8),
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(20),
  },
  emailText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    marginRight: ScaleFont(6),
  },
  verifiedIcon: {
    marginLeft: ScaleFont(4),
  },
  editProfileButton: {
    paddingHorizontal: ScaleFont(24),
    paddingVertical: ScaleFont(10),
    borderRadius: ScaleFont(6),
    borderWidth: ScaleFont(1),
    borderColor: '#0080FF',
  },
  editProfileText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0080FF',
  },
  // Branding Section (Guest)
  brandingSection: {
    alignItems: 'center',
    paddingVertical: ScaleFont(40),
    paddingHorizontal: ScaleFont(20),
    position: 'relative',
  },
  brandingTextContainer: {
    alignItems: 'center',
  },
  brandingTextLine1: {
    fontSize: ScaleFont(24),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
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
    color: '#00366B',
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
    paddingHorizontal: ScaleFont(20),
    marginBottom: ScaleFont(30),
    gap: ScaleFont(12),
  },
  registerButton: {
    flex: 1,
    paddingVertical: ScaleFont(14),
    borderRadius: ScaleFont(8),
    borderWidth: ScaleFont(1),
    borderColor: '#0080FF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  registerButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0080FF',
  },
  loginButton: {
    flex: 1,
    paddingVertical: ScaleFont(14),
    borderRadius: ScaleFont(8),
    backgroundColor: '#0080FF',
    alignItems: 'center',
  },
  loginButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#FFFFFF',
  },
  // Menu Container
  menuContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(12),
    marginHorizontal: ScaleFont(20),
    marginBottom: ScaleFont(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(16),
    paddingHorizontal: ScaleFont(20),
    borderBottomWidth: ScaleFont(1),
    borderBottomColor: '#F5F5F5',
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
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: ScaleFont(12),
  },
  menuItemTextContainer: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(2),
  },
  menuItemSubtitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
  },
  // Footer Links
  footerLinks: {
    paddingHorizontal: ScaleFont(20),
    marginBottom: ScaleFont(20),
  },
  footerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(12),
    borderBottomWidth: ScaleFont(1),
    borderBottomColor: '#F5F5F5',
  },
  footerLinkText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  // Footer Meta
  footerMeta: {
    alignItems: 'center',
    paddingHorizontal: ScaleFont(20),
    marginBottom: ScaleFont(20),
  },
  appVersion: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#BDBFC1',
    marginBottom: ScaleFont(8),
  },
  poweredBy: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#BDBFC1',
  },
  // Toggle Button (for testing - remove in production)
  toggleButton: {
    marginHorizontal: ScaleFont(20),
    marginTop: ScaleFont(20),
    paddingVertical: ScaleFont(12),
    backgroundColor: '#F0F0F0',
    borderRadius: ScaleFont(8),
    alignItems: 'center',
  },
  toggleButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0080FF',
  },
});

