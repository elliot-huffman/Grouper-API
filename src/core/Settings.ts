import type { CurrentSettings } from '../utility/types/core/Settings.js';
import { StorageEngine } from './Storage.js';
import { assertGuardEquals } from 'typia';

/** Engine responsible for managing persisted application settings. */
export class SettingsEngine {
    /** Instance of the SettingsEngine singleton. */
    static #instance: SettingsEngine | undefined = void 0;
    /** Current settings for the application. These are stored on non-volatile memory. Loaded at startup. */
    public currentSettings: Promise<CurrentSettings>;
    /** Flag that indicates if the settings are currently being saved. */
    #isSaving: boolean;
    /** Instance of the storage engine used for persisting settings. */
    #storageEngine: StorageEngine;

    // #region Initialization

    /** Initializes the properties and state of the SettingsEngine. */
    private constructor() {
        // Initialize the current settings with default values. These will be overwritten once the actual settings are loaded.
        this.currentSettings = this.#loadSettings();

        // Initialize the storage engine instance to be used for saving and retrieving settings from persistent storage.
        this.#storageEngine = StorageEngine.getInstance();

        // Initialize the saving flag to false since we are not currently saving when the class is instantiated.
        this.#isSaving = false;
    }

    /**
     * Retrieves the singleton instance of the SettingsEngine.
     * If the instance does not exist, it creates a new one.
     * @returns The singleton instance of the SettingsEngine.
     */
    public static getInstance(): SettingsEngine {
        // Check if the singleton instance already exists. If not, create it.
        if (SettingsEngine.#instance === void 0) { SettingsEngine.#instance = new SettingsEngine(); }

        // Return the singleton instance of the SettingsEngine.
        return SettingsEngine.#instance;
    }

    /**
     * Resets the singleton instance of this class.
     * This is useful for testing purposes or if you need to reinitialize the settings during runtime.
     * @deprecated This method is intended for testing and should not be used in production code.
     */
    public static clearInstance(): void { SettingsEngine.#instance = void 0; }

    // #endregion Initialization

    // #region Business Logic

    /**
     * Saves the current settings to ProgramData as a JSON document.
     * @param newSettings The new settings to be saved.
     * @returns The current settings after the save operation is complete. This will be the new settings if the save operation was successful.
     */
    public saveSettings(newSettings: CurrentSettings): Promise<CurrentSettings> {
        // #region Input Validation
        assertGuardEquals(newSettings);
        // #endregion Input Validation

        // If a save operation is already in progress, we should not start another one
        if (this.#isSaving) { return this.currentSettings; }

        // Set the saving flag to true to indicate that a save operation is in progress
        this.#isSaving = true;

        // Guarantee that the save flag is reset in the case of any error
        try {
            // Save to blob storage
            this.currentSettings = this.#storageEngine.saveSettings(newSettings);
        } finally {
            // Reset the saving flag to false after the save operation is complete, regardless of success or failure
            this.#isSaving = false;
        }

        // Return the current settings to the caller, which will be the new settings once the save operation is complete.
        return this.currentSettings;
    }

    // #endregion Business Logic

    // #region Helper Functions

    /**
     * Loads settings from disk when present and leaves defaults in place when the file is absent or invalid.
     * @returns The current settings retrieved from storage, or default settings if not present in storage.
     */
    async #loadSettings(): Promise<CurrentSettings> {
        // Load settings from blob storage
        return await this.#storageEngine.getSettings();
    }

    // #endregion Helper Functions
}
