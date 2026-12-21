/**
 * @format
 */

import 'react-native-url-polyfill/auto';
import { AppRegistry } from 'react-native';
import App from './App';
import { notificationService } from './src/services/notificationService';
import { name as appName } from './app.json';

// Rest notifications (F3) can be pressed while the app is in background.
notificationService.registerBackgroundHandler();

AppRegistry.registerComponent(appName, () => App);
