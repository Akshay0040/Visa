# ProGuard/R8 Setup Guide

## Overview
ProGuard/R8 has been enabled for release builds to minify and obfuscate the Java bytecode, reducing APK size and improving security.

## Changes Made

### 1. Enabled ProGuard/R8
- Set `enableProguardInReleaseBuilds = true` in `android/app/build.gradle`
- Enabled resource shrinking with `shrinkResources`
- Using optimized ProGuard rules (`proguard-android-optimize.txt`)

### 2. Comprehensive ProGuard Rules
Added rules in `android/app/proguard-rules.pro` for:
- React Native core components
- Hermes JavaScript engine
- New Architecture (TurboModules/Fabric)
- All React Native libraries in use:
  - React Navigation
  - React Native SVG
  - React Native Image Picker
  - React Native Vector Icons
  - React Native Fast Image
  - React Native Document Scanner/Picker
  - React Native Permissions
  - React Native Calendars
  - React Native Linear Gradient
  - React Native Blur
  - And more...
- Application-specific classes
- Reflection and annotation support

## Testing the Release Build

### 1. Clean Build (Recommended)
```bash
cd android
./gradlew clean
cd ..
```

### 2. Build Release APK
```bash
cd android
./gradlew assembleRelease
```

The APK will be generated at:
`android/app/build/outputs/apk/release/app-release.apk`

### 3. Build Release Bundle (AAB) for Play Store
```bash
cd android
./gradlew bundleRelease
```

The AAB will be generated at:
`android/app/build/outputs/bundle/release/app-release.aab`

### 4. Install and Test
```bash
# Install the release APK on a connected device
adb install android/app/build/outputs/apk/release/app-release.apk

# Or install via React Native CLI
react-native run-android --mode=release
```

## Verification Checklist

After building, verify the following:

- [ ] App launches without crashes
- [ ] All screens navigate correctly
- [ ] Image loading works (React Native Fast Image, Image Picker)
- [ ] Vector icons display properly
- [ ] SVG graphics render correctly
- [ ] Network requests work (API calls)
- [ ] Document picker/scanner functions
- [ ] Permissions requests work
- [ ] Calendar components function
- [ ] Translations/i18n work correctly
- [ ] Navigation (React Navigation) works
- [ ] All native modules function as expected

## Troubleshooting

### If the app crashes on startup:

1. **Check ProGuard logs:**
   ```bash
   # Check the mapping file
   android/app/build/outputs/mapping/release/mapping.txt
   ```

2. **Check for missing classes:**
   - Review build logs for warnings about missing classes
   - Add keep rules for any classes that are being removed incorrectly

3. **Common issues:**
   - **Missing native modules:** Add keep rules for the specific module
   - **Reflection errors:** Ensure annotation attributes are kept
   - **JavaScript bridge errors:** Verify React Native bridge rules are present

### Adding New ProGuard Rules

If you encounter issues with a specific library, add rules to `android/app/proguard-rules.pro`:

```proguard
# Example: Keep a specific class
-keep class com.example.library.** { *; }

# Example: Keep a specific package
-keep class com.example.package.** { *; }
-dontwarn com.example.package.**
```

## Benefits

1. **Reduced APK Size:** Code shrinking removes unused code
2. **Resource Shrinking:** Removes unused resources
3. **Code Obfuscation:** Makes reverse engineering harder
4. **Performance:** Smaller APK means faster downloads and installs

## Notes

- ProGuard/R8 only runs on release builds
- Debug builds are not affected
- Always test release builds thoroughly before deploying
- Keep the mapping file (`mapping.txt`) if you need to de-obfuscate crash reports

## Additional Resources

- [React Native ProGuard Documentation](https://reactnative.dev/docs/signed-apk-android#enabling-proguard-to-reduce-the-size-of-the-apk-optional)
- [Android R8/ProGuard Documentation](https://developer.android.com/studio/build/shrink-code)
- [ProGuard Manual](https://www.guardsquare.com/manual/configuration/usage)

