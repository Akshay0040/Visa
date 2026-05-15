/**
 * @format
 */

/* global globalThis */

import { AppRegistry } from 'react-native';
import App from './App';
import appManifest, { name as appName } from './app.json';
import { backgroundMessageHandler } from './src/notification/NotificationBackground';

globalThis.__B2C_APP_CONFIG__ = appManifest.b2c || {};
globalThis.__ASSISTANT_APP_CONFIG__ = appManifest.assistant || {};

backgroundMessageHandler();

AppRegistry.registerComponent(appName, () => App);
