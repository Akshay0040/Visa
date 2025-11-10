# White Label Setup Guide

This guide explains how to set up and use the white-label system for your Visa application.

## 📁 File Structure

```
src/
  config/
    whiteLabel/
      types.ts              # TypeScript type definitions
      defaultConfig.ts      # Default Musafir configuration
      whiteLabel.ts         # Configuration manager
      theme.ts              # Theme utilities (Colors, Fonts, etc.)
      variants/
        clientA.example.ts  # Example client configuration
```

## 🚀 Quick Start

### Step 1: Create a New Client Configuration

1. Copy the example file:
   ```bash
   cp src/config/whiteLabel/variants/clientA.example.ts src/config/whiteLabel/variants/clientA.ts
   ```

2. Edit `clientA.ts` with your client's information:
   - App name and bundle identifiers
   - Logo assets (add logos to `src/assets/`)
   - Colors and theme
   - API endpoints
   - Social media links
   - Support information

### Step 2: Add Client Assets

1. Add logo files to `src/assets/`:
   - `clientA_logo.png`
   - `clientA_logo_dark.png` (optional)
   - `clientA_app_icon.png` (optional)

2. Update the configuration to reference these assets:
   ```typescript
   branding: {
     logo: require('../../../assets/clientA_logo.png'),
     // ...
   }
   ```

### Step 3: Activate the Configuration

1. Open `src/config/whiteLabel/whiteLabel.ts`

2. Import your client config:
   ```typescript
   import clientAConfig from './variants/clientA';
   ```

3. Update `getActiveConfig()`:
   ```typescript
   const getActiveConfig = (): WhiteLabelConfig => {
     const whiteLabelVariant = process.env.WHITE_LABEL_VARIANT || 'default';
     
     switch (whiteLabelVariant) {
       case 'clientA':
         return clientAConfig;
       default:
         return defaultConfig;
     }
   };
   ```

### Step 4: Use in Your Code (When Ready)

Import the theme utilities in your components:

```typescript
import { Colors, Fonts, AppConfig, getGradientColors } from '../config/whiteLabel/theme';

// Use colors
const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.primary,
  },
});

// Use fonts
const styles = StyleSheet.create({
  text: {
    fontFamily: Fonts.primary,
  },
});

// Use branding
<Image source={AppConfig.branding.logo} />

// Use gradients
<LinearGradient colors={getGradientColors('primary')} />
```

## 📋 Configuration Options

### App Identity
- `appName`: Display name of the app
- `appDisplayName`: Internal app name
- `bundleIdentifier`: iOS and Android bundle IDs

### Branding Assets
- `logo`: Main logo image
- `logoDark`: Dark mode logo (optional)
- `appIcon`: App icon
- `splashScreen`: Splash screen configuration
- `footer`: Footer logos (main logo and powered by logo)

### Colors & Theme
- `primary`: Primary brand color
- `secondary`: Secondary brand color
- `accent`: Accent color
- `gradient`: Gradient color arrays
- `calendar`: Calendar-specific colors
- And many more...

### API Configuration
- `baseUrl`: Base API URL
- `endpoints`: Custom API endpoints (optional)

### Feature Flags
- `enableSocialLogin`: Enable social login
- `enableBiometric`: Enable biometric authentication
- `enablePushNotifications`: Enable push notifications
- `enableAnalytics`: Enable analytics
- Add custom feature flags as needed

### Localization
- `defaultLanguage`: Default language code
- `supportedLanguages`: Array of supported languages

### Social Media & Support
- `social`: Social media links (website, Facebook, Twitter, etc.)
- `support`: Support contact information (email, phone, website)

## 🔧 Usage Examples

### Example 1: Using Colors

```typescript
import { Colors } from '../config/whiteLabel/theme';

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
  },
  button: {
    backgroundColor: Colors.primary,
    borderColor: Colors.border,
  },
  text: {
    color: Colors.text,
  },
});
```

### Example 2: Using Fonts

```typescript
import { Fonts } from '../config/whiteLabel/theme';

const styles = StyleSheet.create({
  title: {
    fontFamily: Fonts.primaryBold,
  },
  body: {
    fontFamily: Fonts.primary,
  },
});
```

### Example 3: Using Branding Assets

```typescript
import { AppConfig } from '../config/whiteLabel/theme';

function MyComponent() {
  return (
    <View>
      <Image source={AppConfig.branding.logo} />
      <Image source={AppConfig.branding.footer.mainLogo} />
    </View>
  );
}
```

### Example 4: Using Gradients

```typescript
import { getGradientColors } from '../config/whiteLabel/theme';
import LinearGradient from 'react-native-linear-gradient';

function MyComponent() {
  return (
    <LinearGradient colors={getGradientColors('primary')}>
      {/* Your content */}
    </LinearGradient>
  );
}
```

### Example 5: Using Feature Flags

```typescript
import { isFeatureEnabled } from '../config/whiteLabel/theme';

function MyComponent() {
  if (isFeatureEnabled('enableSocialLogin')) {
    return <SocialLoginButton />;
  }
  return null;
}
```

### Example 6: Using API Configuration

```typescript
import { AppConfig } from '../config/whiteLabel/theme';

const apiUrl = AppConfig.api.baseUrl;
// Use apiUrl in your API service
```

## 🏗️ Building with White-Label

### Option 1: Environment Variable

```bash
# Set environment variable
export WHITE_LABEL_VARIANT=clientA

# Run the app
npm run ios
npm run android
```

### Option 2: Build Script (Create this later)

Create a build script that sets the environment variable:

```bash
#!/bin/bash
WHITE_LABEL_VARIANT=clientA npm run ios
```

## 📱 Native Configuration

### iOS Configuration

When ready to deploy, update:

1. **Info.plist** (`ios/Musafir_Visa/Info.plist`):
   ```xml
   <key>CFBundleDisplayName</key>
   <string>Client A Visa</string>
   ```

2. **Bundle Identifier** (`ios/Musafir_Visa.xcodeproj/project.pbxproj`):
   - Change `PRODUCT_BUNDLE_IDENTIFIER` to match your config

3. **App Icon**: Update app icon assets

### Android Configuration

When ready to deploy, update:

1. **strings.xml** (`android/app/src/main/res/values/strings.xml`):
   ```xml
   <string name="app_name">Client A Visa</string>
   ```

2. **build.gradle** (`android/app/build.gradle`):
   ```gradle
   applicationId "com.clienta.visa"
   ```

3. **App Icon**: Update app icon in `android/app/src/main/res/mipmap-*/`

## 🎨 Color Palette Guidelines

When creating a new white-label configuration:

1. **Primary Color**: Main brand color (used for buttons, links, etc.)
2. **Secondary Color**: Secondary brand color (used for accents)
3. **Accent Color**: Highlight color (used for special elements)
4. **Gradient Colors**: Array of colors for gradients
5. **Calendar Colors**: Colors specific to calendar components

Make sure to provide:
- Base color
- Dark variant (for hover/pressed states)
- Light variant (for backgrounds)

## 🔄 Migration Strategy (When Ready)

When you're ready to migrate existing components:

1. **Replace hardcoded colors**:
   ```typescript
   // Before
   backgroundColor: '#0087FA'
   
   // After
   import { Colors } from '../config/whiteLabel/theme';
   backgroundColor: Colors.primary
   ```

2. **Replace hardcoded fonts**:
   ```typescript
   // Before
   fontFamily: 'Poppins-Regular'
   
   // After
   import { Fonts } from '../config/whiteLabel/theme';
   fontFamily: Fonts.primary
   ```

3. **Replace hardcoded logos**:
   ```typescript
   // Before
   <Image source={require('../../assets/logo.png')} />
   
   // After
   import { AppConfig } from '../config/whiteLabel/theme';
   <Image source={AppConfig.branding.logo} />
   ```

4. **Replace hardcoded API URLs**:
   ```typescript
   // Before
   const API_URL = 'https://api.example.com';
   
   // After
   import { AppConfig } from '../config/whiteLabel/theme';
   const API_URL = AppConfig.api.baseUrl;
   ```

## 📝 Best Practices

1. **Never hardcode colors, fonts, or branding** - Always use the white-label configuration
2. **Use TypeScript** - The type definitions help catch configuration errors
3. **Test all variants** - Make sure changes work with all configurations
4. **Version control** - Keep all configurations in version control
5. **Documentation** - Document any client-specific customizations
6. **Environment variables** - Use environment variables for sensitive data

## 🐛 Troubleshooting

### Colors not updating?
- Make sure you're importing from `config/whiteLabel/theme`
- Check that the configuration is being loaded correctly
- Clear Metro bundler cache: `npm start -- --reset-cache`

### Logo not showing?
- Verify the logo file exists in `src/assets/`
- Check the path in the configuration
- Make sure the require() path is correct

### Build fails?
- Check that all required fields are filled in the configuration
- Verify TypeScript types are correct
- Check for syntax errors in the configuration file

## 📚 Additional Resources

- See `src/config/whiteLabel/variants/clientA.example.ts` for a complete example
- Check `src/config/whiteLabel/types.ts` for all available configuration options
- Refer to `src/config/whiteLabel/theme.ts` for available utilities

## 🎯 Next Steps

1. Create your first client configuration using the example
2. Add client assets (logos, icons)
3. Test the configuration
4. When ready, start migrating components to use the white-label system
5. Update native configuration files for deployment

---

**Note**: This white-label system is ready to use but doesn't modify any existing code. You can integrate it gradually when you're ready to migrate your components.

