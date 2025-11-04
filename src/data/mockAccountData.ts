// Mock data for Account Screen
// Switch between authenticated and guest states by changing isAuthenticated

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  initials: string;
  avatar?: string;
}

export interface MenuItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: string; // Icon name or identifier
  route?: string;
  isUniversal?: boolean; // Available in both states
  isAuthenticatedOnly?: boolean; // Only for logged-in users
}

export interface AccountData {
  isAuthenticated: boolean;
  user?: UserProfile;
  menuItems: MenuItem[];
  appVersion: string;
}

// Mock data - Guest State (Unauthenticated)
export const mockGuestAccountData: AccountData = {
  isAuthenticated: false,
  menuItems: [
    {
      id: 'nationality-residency',
      title: 'Nationality & Residency',
      subtitle: '🇮🇳 Indian passport • 🇦🇪 UAE resident',
      icon: 'person',
      route: 'NationalityResidency',
      isUniversal: true,
    },
    {
      id: 'language',
      title: 'Language',
      subtitle: 'Choose your preferred language',
      icon: 'language',
      route: 'Language',
      isUniversal: true,
    },
    {
      id: 'contact-us',
      title: 'Contact us',
      subtitle: "We're here to help",
      icon: 'contact',
      route: 'ContactUs',
      isUniversal: true,
    },
  ],
  appVersion: '1.0.0',
};

// Mock data - Authenticated State (Logged In)
export const mockAuthenticatedAccountData: AccountData = {
  isAuthenticated: true,
  user: {
    id: '1',
    name: 'Harsh Chaudhari',
    email: 'harsh@gmail.com',
    emailVerified: true,
    initials: 'HC',
    avatar: undefined,
  },
  menuItems: [
    {
      id: 'nationality-residency',
      title: 'Nationality & Residency',
      subtitle: '🇮🇳 Indian passport • 🇦🇪 UAE resident',
      icon: 'person',
      route: 'NationalityResidency',
      isUniversal: true,
    },
    {
      id: 'my-applications',
      title: 'My applications',
      subtitle: 'Track your application progress',
      icon: 'applications',
      route: 'MyApplications',
      isAuthenticatedOnly: true,
    },
    {
      id: 'my-documents',
      title: 'My Documents',
      subtitle: 'Access and upload documents',
      icon: 'documents',
      route: 'MyDocuments',
      isAuthenticatedOnly: true,
    },
    {
      id: 'wishlist',
      title: 'Wishlist',
      subtitle: 'Save what you like',
      icon: 'wishlist',
      route: 'Wishlist',
      isAuthenticatedOnly: true,
    },
    {
      id: 'language',
      title: 'Language',
      subtitle: 'Choose your preferred language',
      icon: 'language',
      route: 'Language',
      isUniversal: true,
    },
    {
      id: 'notifications',
      title: 'Notifications',
      subtitle: 'Control what you get notified about',
      icon: 'notifications',
      route: 'Notifications',
      isUniversal: true,
    },
    {
      id: 'contact-us',
      title: 'Contact us',
      subtitle: "We're here to help",
      icon: 'contact',
      route: 'ContactUs',
      isUniversal: true,
    },
  ],
  appVersion: '1.0.0',
};

// Helper function to get account data (simulates API call)
// Set IS_AUTHENTICATED to true/false to test different states
export const IS_AUTHENTICATED = false; // 👈 Change this to toggle between guest/authenticated states

export const getAccountData = async (isAuthenticated?: boolean): Promise<AccountData> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Use the constant if no parameter is provided, otherwise use the parameter
  const authState = isAuthenticated !== undefined ? isAuthenticated : IS_AUTHENTICATED;
  
  return authState ? mockAuthenticatedAccountData : mockGuestAccountData;
};

