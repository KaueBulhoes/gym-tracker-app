import { createNavigationContainerRef } from '@react-navigation/native';
import type { AppStackParamList, AuthStackParamList } from './types';

/** Lets non-screen code (e.g. notification presses) navigate. */
export const navigationRef = createNavigationContainerRef<
  AuthStackParamList & AppStackParamList
>();
