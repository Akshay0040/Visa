This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## B2C API Configuration

Week 2 discovery calls use `JETT.VISA.B2C.Api` directly with JWT bearer auth. The app has explicit `local` and `qa` B2C profiles.

Create ignored local profile files from the committed examples:

```sh
cp config/b2c/local.json.example config/b2c/local.json
cp config/b2c/qa.json.example config/b2c/qa.json
```

Fill those files with the right values:

```sh
B2C_BASE_URL=https://<b2c-host>/api
B2C_CLIENT_ID=<client-id>
B2C_CLIENT_SECRET=<client-secret>
```

Select the runtime profile before starting Metro/building:

```sh
npm run b2c:local
npm run start:local
npm run ios:local
npm run android:local

npm run b2c:qa
npm run start:qa
npm run ios:qa
npm run android:qa
```

The selector writes the chosen profile into `app.json.b2c`, and `index.js` injects that config before `App` is required. You can also provide CI/one-off values through environment variables instead of profile files:

```sh
B2C_BASE_URL=https://<b2c-host>/api \
B2C_CLIENT_ID=<client-id> \
B2C_CLIENT_SECRET=<client-secret> \
npm run b2c:qa
```

Reset committed-safe blanks after local testing:

```sh
npm run b2c:clear
```

The mobile app reads values from `globalThis.__B2C_CONFIG__` first, then `process.env` where the bundler exposes it, then `app.json` under the `b2c` key, then the active white-label config (`src/config/whiteLabel/defaultConfig.ts` or a variant). The selected `app.json` shape is:

```json
"b2cEnv": "qa",
"b2c": {
  "baseUrl": "https://<b2c-host>/api",
  "clientId": "<client-id>",
  "clientSecret": "<client-secret>"
}
```

Do not commit real client secrets or a dirty `app.json` with real values. For production, replace this QA-friendly path with secure native configuration and avoid embedding long-lived secrets in the app bundle.

The B2C client stores access token, refresh token, and expiry in AsyncStorage, sends `Authorization: Bearer <token>`, refreshes once on 401, and serializes concurrent refreshes through a shared refresh promise. Current backend auth binding accepts root-level `{ ClientId, ClientSecret }` and `{ AccessToken, RefreshToken }` bodies.

Real Week 2 endpoints wired from backend branch `JETT.VISA.B2C.Api/main-2`: country master/search, visa modes/purposes, top destinations, continent destination grids, visa-mode destination grids, country details, documents, steps, visa list, and SKU details. Booking/application/payment/callback, offers, company highlights, FAQs, travel-date ranking, comparison filters/results, and geo-IP residency lookup still remain legacy/mock/future-owned.

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
