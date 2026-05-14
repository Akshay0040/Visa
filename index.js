/**
 * @format
 */
/* global globalThis */

import { AppRegistry } from 'react-native';
import appConfig from './app.json';
import { backgroundMessageHandler } from './src/notification/NotificationBackground';

if (appConfig.b2c) {
  globalThis.__B2C_APP_CONFIG__ = appConfig.b2c;
}

if (appConfig.assistant) {
  globalThis.__ASSISTANT_APP_CONFIG__ = appConfig.assistant;
}

backgroundMessageHandler();

const App = require('./App').default;
const appName = appConfig.name;

AppRegistry.registerComponent(appName, () => App);
