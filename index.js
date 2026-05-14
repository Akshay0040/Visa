/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { backgroundMessageHandler } from './src/notification/NotificationBackground';

backgroundMessageHandler();

AppRegistry.registerComponent(appName, () => App);
