import type { AppRelease, UpdateStatus } from '../types/appUpdate';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPositiveInt = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0;

const optionalString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim().length > 0 ? value : null;

/** Validates the remote manifest; returns null when it is malformed. */
export const parseReleaseManifest = (raw: unknown): AppRelease | null => {
  if (!isRecord(raw)) {
    return null;
  }

  const { versionCode, versionName, minVersionCode, apkUrl, notes, publishedAt } = raw;

  if (!isPositiveInt(versionCode)) {
    return null;
  }
  if (typeof versionName !== 'string' || versionName.length === 0) {
    return null;
  }
  if (typeof apkUrl !== 'string' || !apkUrl.startsWith('https://')) {
    return null;
  }

  return {
    versionCode,
    versionName,
    minVersionCode: isPositiveInt(minVersionCode) ? minVersionCode : 0,
    apkUrl,
    notes: optionalString(notes),
    publishedAt: optionalString(publishedAt),
  };
};

export const resolveUpdateStatus = (
  release: AppRelease,
  installedVersionCode: number,
): UpdateStatus => {
  if (installedVersionCode < release.minVersionCode) {
    return 'required';
  }
  if (installedVersionCode < release.versionCode) {
    return 'optional';
  }
  return 'none';
};
