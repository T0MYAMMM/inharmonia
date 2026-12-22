import { beforeEach, describe, expect, it } from 'vitest';
import { storage } from '@/core/persistence/storage';
import { DEFAULT_SETTINGS, SETTINGS_VERSION, useSettings } from './settings';

/** What a visit finds when this state was stored by an earlier one. */
async function reopenWith(state: object) {
  storage.set('settings', JSON.stringify({ state, version: SETTINGS_VERSION }));
  await useSettings.persist.rehydrate();
  return useSettings.getState();
}

describe('showKeys', () => {
  beforeEach(() => useSettings.setState(DEFAULT_SETTINGS));

  it('is on for settings stored before it existed', async () => {
    expect((await reopenWith({ theme: 'dark' })).showKeys).toBe(true);
  });

  it('is kept between visits, and anything but a boolean is ignored', async () => {
    expect((await reopenWith({ showKeys: false })).showKeys).toBe(false);
    useSettings.setState(DEFAULT_SETTINGS);
    expect((await reopenWith({ showKeys: 'no' })).showKeys).toBe(true);
  });
});
