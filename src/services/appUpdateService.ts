import { APP_RELEASE_CHANNEL } from '../constants/appVersion';
import { AppError } from '../types/errors';
import type { AppRelease, ReleaseChannel } from '../types/appUpdate';
import { parseReleaseManifest } from '../utils/appUpdate';
import { mapFetchError } from '../utils/errorMapper';
import { supabase } from './supabase';

const BUCKET = 'app-releases';
// Production keeps the original path so builds from before channels existed still find it.
const MANIFEST_PATHS: Record<ReleaseChannel, string> = {
  production: 'android/latest.json',
  dev: 'android/dev/latest.json',
};
const CHECK_FAILED_MESSAGE = 'Não foi possível verificar atualizações';

const fetchLatestRelease = async (): Promise<AppRelease> => {
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(MANIFEST_PATHS[APP_RELEASE_CHANNEL]);
  // Query param bypasses CDN/HTTP caches so a fresh release shows up right away.
  const url = `${data.publicUrl}?t=${Date.now()}`;

  try {
    const response = await fetch(url, { headers: { 'Cache-Control': 'no-cache' } });
    if (!response.ok) {
      throw new AppError(
        response.status === 404 || response.status === 400 ? 'NOT_FOUND' : 'UNKNOWN',
        CHECK_FAILED_MESSAGE,
        { status: response.status },
      );
    }

    const release = parseReleaseManifest(await response.json());
    if (!release) {
      throw new AppError('VALIDATION_ERROR', CHECK_FAILED_MESSAGE);
    }
    return release;
  } catch (error) {
    throw mapFetchError(error, CHECK_FAILED_MESSAGE);
  }
};

export const appUpdateService = {
  fetchLatestRelease,
};
