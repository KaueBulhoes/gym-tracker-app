import { AppError } from '../types/errors';
import type { AppRelease } from '../types/appUpdate';
import { parseReleaseManifest } from '../utils/appUpdate';
import { mapFetchError } from '../utils/errorMapper';
import { supabase } from './supabase';

const BUCKET = 'app-releases';
const MANIFEST_PATH = 'android/latest.json';
const CHECK_FAILED_MESSAGE = 'Não foi possível verificar atualizações';

const fetchLatestRelease = async (): Promise<AppRelease> => {
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(MANIFEST_PATH);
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
