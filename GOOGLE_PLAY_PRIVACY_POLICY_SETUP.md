# How to Fix Google Play Privacy Policy Requirement for Camera Permission

## Problem
When uploading your APK/AAB to Google Play Console, you're getting this error:
```
Your APK or Android App Bundle is using permissions that require a privacy policy: (android.permission.CAMERA)
```

## Solution
Google Play requires a publicly accessible privacy policy URL for apps that use sensitive permissions like CAMERA. You need to:

1. **Create a Privacy Policy** (if you don't have one)
   - A template is provided in `PRIVACY_POLICY.md`
   - Update it with your company information, contact details, and specific data practices
   - Ensure it clearly explains how you use the CAMERA permission (for passport/document scanning)

2. **Host the Privacy Policy Online**
   - Upload the privacy policy to a publicly accessible URL
   - Options:
     - Your company website (recommended): `https://yourwebsite.com/privacy-policy`
     - GitHub Pages: `https://yourusername.github.io/privacy-policy`
     - Privacy policy hosting services (e.g., Termly, iubenda, PrivacyPolicies.com)
     - Any other public web hosting

3. **Add Privacy Policy URL to Google Play Console**
   - Log in to [Google Play Console](https://play.google.com/apps/publish/)
   - Select your app (Musafir Visa)
   - Navigate to: **Policy** → **App content** → **Privacy Policy**
   - Or navigate to: **Store presence** → **Store listing** → Scroll down to **Privacy Policy** section
   - Enter the URL where your privacy policy is hosted
   - Click **Save**
   - Make sure the URL is publicly accessible (no authentication required)

4. **Verify the Privacy Policy URL**
   - Ensure the URL is accessible from a web browser
   - The privacy policy should clearly mention:
     - That you use the CAMERA permission
     - How you use camera access (scanning passports/documents)
     - How you store and protect camera data
     - User rights regarding their data

5. **Re-upload Your Build**
   - After adding the privacy policy URL, try uploading your APK/AAB again
   - The error should be resolved

## Important Notes

- The privacy policy URL must be publicly accessible (no login required)
- The URL must use HTTPS (secure connection)
- The privacy policy should be in the same language as your app's primary language
- If your app supports multiple languages, consider providing privacy policies in all supported languages
- Keep your privacy policy updated as your app's data practices change

## Quick Checklist

- [ ] Privacy policy created and includes CAMERA permission usage
- [ ] Privacy policy hosted at a publicly accessible URL (HTTPS)
- [ ] Privacy policy URL added in Google Play Console
- [ ] Privacy policy URL verified (accessible from browser)
- [ ] Build re-uploaded to Google Play Console

## Additional Resources

- [Google Play User Data Policy](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Privacy Policy Requirements](https://support.google.com/googleplay/android-developer/answer/9214102)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer/)

## Troubleshooting

If you still encounter issues after adding the privacy policy URL:
1. Verify the URL is accessible from different browsers/devices
2. Ensure the URL uses HTTPS (not HTTP)
3. Check that the privacy policy clearly mentions CAMERA permission usage
4. Make sure you've saved the privacy policy URL in Google Play Console
5. Wait a few minutes and try uploading again (changes may take time to propagate)

