/** Manifest published at app-releases/android/latest.json. */
export type AppRelease = {
  versionCode: number;
  versionName: string;
  /** Installed versions below this get a mandatory update. */
  minVersionCode: number;
  apkUrl: string;
  notes: string | null;
  publishedAt: string | null;
};

export type UpdateStatus = 'none' | 'optional' | 'required';

/** Each channel has its own manifest, so testers never push builds to regular users. */
export type ReleaseChannel = 'production' | 'dev';
