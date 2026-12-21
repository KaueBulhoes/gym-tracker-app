import version from '../../version.json';

// Same file feeds versionCode/versionName in android/app/build.gradle,
// so the JS bundle always matches the APK it shipped in.
export const APP_VERSION_CODE: number = version.versionCode;
export const APP_VERSION_NAME: string = version.versionName;
