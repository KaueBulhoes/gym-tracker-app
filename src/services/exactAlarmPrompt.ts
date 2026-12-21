import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee from '@notifee/react-native';
import { Alert } from 'react-native';

/** Per-device convenience flag: the explanation was already shown once. */
export const EXACT_ALARM_PROMPT_STORAGE_KEY = '@gymtracker:exact-alarm-prompted';

let isPromptInFlight = false;

/**
 * Explains, a single time per install, the "Alarmes e lembretes" permission
 * needed for the rest alert to fire on time with the screen off (Android 12+).
 * Never throws: storage or native failures just skip the prompt.
 */
export const promptExactAlarmPermissionOnce = async (): Promise<void> => {
  if (isPromptInFlight) {
    return;
  }
  isPromptInFlight = true;
  try {
    const alreadyShown = await AsyncStorage.getItem(EXACT_ALARM_PROMPT_STORAGE_KEY);
    if (alreadyShown) {
      return;
    }
    await AsyncStorage.setItem(EXACT_ALARM_PROMPT_STORAGE_KEY, '1');

    Alert.alert(
      'Aviso do descanso na hora certa',
      'Para o aviso de fim do descanso tocar na hora exata com a tela desligada, ' +
        'permita "Alarmes e lembretes" para o Gym Tracker nas configurações. ' +
        'Sem isso, o aviso pode atrasar alguns minutos.',
      [
        { text: 'Agora não', style: 'cancel' },
        {
          text: 'Abrir configurações',
          onPress: () => {
            notifee.openAlarmPermissionSettings().catch(() => undefined);
          },
        },
      ],
      { cancelable: true },
    );
  } catch {
    // Best-effort explanation only.
  } finally {
    isPromptInFlight = false;
  }
};
