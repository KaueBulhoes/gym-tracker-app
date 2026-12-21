import { createNavigationContainerRef } from '@react-navigation/native';
import type { AppStackParamList, AuthStackParamList } from './types';

/** Lets non-screen code (e.g. notification presses) navigate. */
export const navigationRef = createNavigationContainerRef<
  AuthStackParamList & AppStackParamList
>();

type ReadyListener = () => void;
const readyListeners = new Set<ReadyListener>();

/** Passed to `NavigationContainer.onReady`. */
export const notifyNavigationReady = (): void => {
  readyListeners.forEach(listener => listener());
};

/** Subscribes to the container becoming ready. Returns the unsubscribe. */
export const onNavigationReady = (listener: ReadyListener): (() => void) => {
  readyListeners.add(listener);
  return () => {
    readyListeners.delete(listener);
  };
};
