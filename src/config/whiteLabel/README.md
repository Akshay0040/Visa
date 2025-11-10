# White Label Configuration System

This directory contains the white-label configuration system for the Visa application.

## 📁 Files

- **types.ts**: TypeScript type definitions for white-label configuration
- **defaultConfig.ts**: Default Musafir configuration
- **whiteLabel.ts**: Configuration manager that selects the active configuration
- **theme.ts**: Theme utilities (Colors, Fonts, AppConfig) for easy access
- **variants/**: Directory for client-specific configurations

## 🎯 Purpose

The white-label system allows you to:
- Customize app branding (logos, colors, fonts)
- Configure API endpoints per client
- Enable/disable features per client
- Customize app name and bundle identifiers
- Manage multiple client configurations in one codebase

## 🚀 Getting Started

1. See `WHITE_LABEL_SETUP.md` in the project root for setup instructions
2. Copy `variants/clientA.example.ts` to create your first client configuration
3. Update `whiteLabel.ts` to activate your configuration
4. Use the theme utilities in your components when ready

## 📖 Usage

```typescript
// Import theme utilities
import { Colors, Fonts, AppConfig, getGradientColors } from '../config/whiteLabel/theme';

// Use in your components
const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.primary,
    fontFamily: Fonts.primary,
  },
});

// Use branding assets
<Image source={AppConfig.branding.logo} />

// Use gradients
<LinearGradient colors={getGradientColors('primary')} />
```

## 🔧 Configuration

To create a new white-label variant:

1. Copy `variants/clientA.example.ts` to a new file (e.g., `clientB.ts`)
2. Update all configuration values
3. Import and add to `whiteLabel.ts`
4. Set `WHITE_LABEL_VARIANT` environment variable or update `getActiveConfig()`

## 📝 Notes

- This system doesn't modify any existing code
- You can integrate it gradually when ready
- All configurations are type-safe with TypeScript
- Backward compatible with existing Fonts structure

For detailed instructions, see `WHITE_LABEL_SETUP.md` in the project root.

