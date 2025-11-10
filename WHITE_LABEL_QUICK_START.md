# White Label Quick Start Guide

## 🎯 What is White Labeling?

White labeling allows you to customize your app's branding, colors, fonts, and configuration for different clients without changing the core code.

## 📦 What's Included

The white-label system includes:
- ✅ Configuration system (no existing code modified)
- ✅ Theme utilities (Colors, Fonts, Branding)
- ✅ Type-safe TypeScript definitions
- ✅ Example client configuration
- ✅ Complete documentation

## 🚀 Quick Setup (3 Steps)

### Step 1: Create Client Configuration

```bash
# Copy the example
cp src/config/whiteLabel/variants/clientA.example.ts src/config/whiteLabel/variants/myClient.ts
```

### Step 2: Edit Configuration

Open `src/config/whiteLabel/variants/myClient.ts` and update:
- App name
- Bundle identifiers
- Logo paths
- Colors
- API URLs
- Social media links

### Step 3: Activate Configuration

Open `src/config/whiteLabel/whiteLabel.ts`:

```typescript
// 1. Import your config
import myClientConfig from './variants/myClient';

// 2. Update getActiveConfig()
const getActiveConfig = (): WhiteLabelConfig => {
  const whiteLabelVariant = process.env.WHITE_LABEL_VARIANT || 'default';
  
  switch (whiteLabelVariant) {
    case 'myClient':
      return myClientConfig;
    default:
      return defaultConfig;
  }
};
```

## 💡 Usage Examples

### Using Colors

```typescript
import { Colors } from '../config/whiteLabel/theme';

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.primary,  // ✅ Use theme color
  },
});
```

### Using Fonts

```typescript
import { Fonts } from '../config/whiteLabel/theme';

const styles = StyleSheet.create({
  text: {
    fontFamily: Fonts.primary,  // ✅ Use theme font
  },
});
```

### Using Logos

```typescript
import { AppConfig } from '../config/whiteLabel/theme';

<Image source={AppConfig.branding.logo} />
```

### Using Gradients

```typescript
import { getGradientColors } from '../config/whiteLabel/theme';

<LinearGradient colors={getGradientColors('primary')} />
```

## 🔧 Building with White-Label

```bash
# Set environment variable
export WHITE_LABEL_VARIANT=myClient

# Run app
npm run ios
npm run android
```

## 📚 Full Documentation

See `WHITE_LABEL_SETUP.md` for complete documentation.

## ✨ Key Features

- 🎨 **Colors**: Customize all app colors
- 🔤 **Fonts**: Customize fonts
- 🖼️ **Branding**: Customize logos and assets
- 🔌 **API**: Configure API endpoints
- 🚩 **Features**: Enable/disable features per client
- 🌐 **Social**: Configure social media links
- 📧 **Support**: Configure support information

## 📁 File Structure

```
src/config/whiteLabel/
  ├── types.ts              # Type definitions
  ├── defaultConfig.ts      # Default config
  ├── whiteLabel.ts         # Config manager
  ├── theme.ts              # Theme utilities
  └── variants/
      └── clientA.example.ts # Example config
```

## 🎉 That's It!

The white-label system is ready to use. You can integrate it into your components whenever you're ready. No existing code has been modified.

---

**Need help?** See `WHITE_LABEL_SETUP.md` for detailed instructions.

