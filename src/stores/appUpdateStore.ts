import { create } from 'zustand';
import { APP_VERSION_CODE } from '../constants/appVersion';
import { appUpdateService } from '../services/appUpdateService';
import type { AppRelease, UpdateStatus } from '../types/appUpdate';
import { resolveUpdateStatus } from '../utils/appUpdate';

/** Foreground re-checks are throttled so switching apps doesn't hit the network every time. */
const CHECK_INTERVAL_MS = 15 * 60 * 1000;

interface AppUpdateState {
  release: AppRelease | null;
  status: UpdateStatus;
  /** "Agora não" hides an optional update until a newer one (or the next cold start). */
  dismissedVersionCode: number | null;
  lastCheckedAt: number | null;
  isChecking: boolean;
  checkForUpdate: (options?: { force?: boolean }) => Promise<void>;
  dismiss: () => void;
}

export const useAppUpdateStore = create<AppUpdateState>((set, get) => ({
  release: null,
  status: 'none',
  dismissedVersionCode: null,
  lastCheckedAt: null,
  isChecking: false,

  checkForUpdate: async (options = {}) => {
    const { isChecking, lastCheckedAt } = get();
    if (isChecking) {
      return;
    }
    if (!options.force && lastCheckedAt !== null && Date.now() - lastCheckedAt < CHECK_INTERVAL_MS) {
      return;
    }

    set({ isChecking: true });
    try {
      const release = await appUpdateService.fetchLatestRelease();
      set({ release, status: resolveUpdateStatus(release, APP_VERSION_CODE) });
    } catch {
      // Silent by design: a failed check must never block using the app.
      // Keeps the previous result so a required update stays enforced offline.
    } finally {
      set({ isChecking: false, lastCheckedAt: Date.now() });
    }
  },

  dismiss: () => {
    const { release, status } = get();
    if (release && status === 'optional') {
      set({ dismissedVersionCode: release.versionCode });
    }
  },
}));
