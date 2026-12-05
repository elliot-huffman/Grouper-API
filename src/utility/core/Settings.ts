import type { CurrentSettings } from '../types/core/Settings.js';

/** Name of the settings file used for persistent storage. */
export const settingsFileName = 'settings.json';

/** Initial settings used when no settings are present in persistent storage. */
export const initialSettings: CurrentSettings = {
    'version': 1
};
