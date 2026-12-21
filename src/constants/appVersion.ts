import type { ReleaseChannel } from '../types/appUpdate';
import releaseChannel from '../../release-channel.json';
import version from '../../version.json';

// Same file feeds versionCode/versionName in android/app/build.gradle,
// so the JS bundle always matches the APK it shipped in.
export const APP_VERSION_CODE: number = version.versionCode;
export const APP_VERSION_NAME: string = version.versionName;

// Overwritten only during `npm run release:android -- -Channel dev`; the tracked value is "production".
export const APP_RELEASE_CHANNEL: ReleaseChannel =
  releaseChannel.channel === 'dev' ? 'dev' : 'production';
