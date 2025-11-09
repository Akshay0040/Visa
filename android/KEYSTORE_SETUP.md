# Keystore Setup Guide

## Security Notice

**IMPORTANT**: Keystore credentials are sensitive information and must never be committed to version control. This guide explains how to properly configure keystore signing for release builds.

## Overview

The Android build system reads keystore credentials from environment variables (recommended for CI/CD) or from a local `gradle.properties` file (for local development). The `build.gradle` file prioritizes environment variables over properties.

## Setup Options

### Option 1: Environment Variables (Recommended for CI/CD)

Set the following environment variables before building:

```bash
export MYAPP_UPLOAD_STORE_FILE=release.keystore.jks
export MYAPP_UPLOAD_STORE_PASSWORD=your_store_password
export MYAPP_UPLOAD_KEY_ALIAS=your_key_alias
export MYAPP_UPLOAD_KEY_PASSWORD=your_key_password
```

Then build your release:

```bash
cd android
./gradlew assembleRelease
```

### Option 2: Local gradle.properties (For Local Development)

1. Copy the template file:
   ```bash
   cp android/gradle.properties.template android/gradle.properties
   ```

2. Edit `android/gradle.properties` and fill in your actual keystore credentials:
   ```properties
   MYAPP_UPLOAD_STORE_FILE=release.keystore.jks
   MYAPP_UPLOAD_KEY_ALIAS=your_key_alias
   MYAPP_UPLOAD_STORE_PASSWORD=your_store_password
   MYAPP_UPLOAD_KEY_PASSWORD=your_key_password
   ```

3. **Important**: The `gradle.properties` file is gitignored and will not be committed to the repository.

## Credential Rotation

If keystore credentials have been exposed in version control:

1. **Generate a new keystore**:
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore release.keystore.jks -alias your_new_alias -keyalg RSA -keysize 2048 -validity 10000
   ```

2. **Update credentials** in your CI/CD environment variables or local `gradle.properties`

3. **Update the keystore file** in your secure storage location (not in git)

4. **Important**: If you're updating an existing app on Google Play Store, you'll need to use the same keystore. Only generate a new keystore if:
   - This is a new app, or
   - You're willing to publish as a new app (different package name)

## CI/CD Configuration

### GitHub Actions Example

```yaml
env:
  MYAPP_UPLOAD_STORE_FILE: release.keystore.jks
  MYAPP_UPLOAD_STORE_PASSWORD: ${{ secrets.KEYSTORE_PASSWORD }}
  MYAPP_UPLOAD_KEY_ALIAS: ${{ secrets.KEYSTORE_ALIAS }}
  MYAPP_UPLOAD_KEY_PASSWORD: ${{ secrets.KEY_PASSWORD }}
```

### GitLab CI Example

```yaml
variables:
  MYAPP_UPLOAD_STORE_FILE: "release.keystore.jks"
  MYAPP_UPLOAD_STORE_PASSWORD: "${KEYSTORE_PASSWORD}"
  MYAPP_UPLOAD_KEY_ALIAS: "${KEYSTORE_ALIAS}"
  MYAPP_UPLOAD_KEY_PASSWORD: "${KEY_PASSWORD}"
```

Store the keystore file and passwords as protected CI/CD variables/secrets.

## Troubleshooting

### Error: "Missing keystore configuration"

This error occurs when neither environment variables nor `gradle.properties` contain the required keystore credentials. Ensure you've:

1. Set the environment variables, OR
2. Created a local `gradle.properties` file from the template

### Error: "Keystore file not found"

Ensure the keystore file (`release.keystore.jks`) exists in the `android/app/` directory, or update the path in your configuration.

## Files

- `gradle.properties.template`: Template file with placeholder values (committed to repo)
- `gradle.properties`: Local configuration file (gitignored, contains actual credentials)
- `app/build.gradle`: Build configuration that reads credentials from environment variables or properties

## Security Best Practices

1. ✅ Never commit `gradle.properties` with real credentials
2. ✅ Use environment variables in CI/CD pipelines
3. ✅ Store keystore files in secure, encrypted storage
4. ✅ Rotate credentials if they've been exposed
5. ✅ Use strong, unique passwords for keystore and key
6. ✅ Limit access to keystore credentials to authorized personnel only

