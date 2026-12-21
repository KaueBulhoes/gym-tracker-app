import { parseReleaseManifest, resolveUpdateStatus } from '../src/utils/appUpdate';

const validManifest = {
  versionCode: 5,
  versionName: '1.0.4',
  minVersionCode: 3,
  apkUrl: 'https://example.supabase.co/storage/v1/object/public/app-releases/android/gym-tracker-1.0.4-5.apk',
  notes: 'Correções',
  publishedAt: '2026-12-21T15:00:00Z',
};

describe('parseReleaseManifest', () => {
  it('accepts a valid manifest', () => {
    expect(parseReleaseManifest(validManifest)).toEqual(validManifest);
  });

  it('defaults optional fields', () => {
    const required = {
      versionCode: validManifest.versionCode,
      versionName: validManifest.versionName,
      apkUrl: validManifest.apkUrl,
    };
    expect(parseReleaseManifest({ ...required, notes: '  ' })).toEqual({
      ...required,
      minVersionCode: 0,
      notes: null,
      publishedAt: null,
    });
  });

  it('rejects malformed input', () => {
    expect(parseReleaseManifest(null)).toBeNull();
    expect(parseReleaseManifest([])).toBeNull();
    expect(parseReleaseManifest({ ...validManifest, versionCode: '5' })).toBeNull();
    expect(parseReleaseManifest({ ...validManifest, versionCode: 1.5 })).toBeNull();
    expect(parseReleaseManifest({ ...validManifest, versionName: '' })).toBeNull();
    expect(parseReleaseManifest({ ...validManifest, apkUrl: 'http://insecure/app.apk' })).toBeNull();
  });
});

describe('resolveUpdateStatus', () => {
  const release = parseReleaseManifest(validManifest)!;

  it('requires update below minVersionCode', () => {
    expect(resolveUpdateStatus(release, 2)).toBe('required');
  });

  it('offers optional update between min and latest', () => {
    expect(resolveUpdateStatus(release, 3)).toBe('optional');
    expect(resolveUpdateStatus(release, 4)).toBe('optional');
  });

  it('does nothing when up to date or ahead', () => {
    expect(resolveUpdateStatus(release, 5)).toBe('none');
    expect(resolveUpdateStatus(release, 6)).toBe('none');
  });
});
