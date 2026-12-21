import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { useAppUpdateStore } from '../stores/appUpdateStore';

/** Checks for a new APK on launch and whenever the app returns to the foreground (Android only). */
export const useAppUpdateCheck = (): void => {
  const checkForUpdate = useAppUpdateStore(state => state.checkForUpdate);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }

    checkForUpdate({ force: true }).catch(() => undefined);

    const subscription = AppState.addEventListener('change', status => {
      if (status === 'active') {
        checkForUpdate().catch(() => undefined);
      }
    });

    return () => subscription.remove();
  }, [checkForUpdate]);
};
