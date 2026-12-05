import { assertGuardEquals, json } from 'typia';
import { initialSettings, settingsFileName } from '../utility/core/Settings.js';
import type { BlobServiceClient } from '@azure/storage-blob';
import type { CurrentSettings } from '../utility/types/core/Settings.js';
import { RestClientEngine } from './RestClient.js';

/** Engine responsible for managing interactions with the persistent storage layers. */
export class StorageEngine {
    /** Instance of the StorageEngine singleton. */
    static #instance: StorageEngine | undefined = void 0;
    /** Configured storage account blob client used for persistent storage operations. */
    #storageBlobClient: InstanceType<typeof BlobServiceClient>;

    // #region Initialization

    /** Initializes the properties and state of the StorageEngine. */
    private constructor() {
        /** Instance of the REST Client engine used for interacting with the storage service. */
        const restClient = RestClientEngine.getInstance();

        // Store a reference to the storage client for future use in storage operations.
        this.#storageBlobClient = restClient.storageClient;
    }

    /**
     * Retrieves the singleton instance of the StorageEngine.
     * If the instance does not exist, it creates a new one.
     * @returns The singleton instance of the StorageEngine.
     */
    public static getInstance(): StorageEngine {
        // Check if the singleton instance already exists. If not, create it.
        if (StorageEngine.#instance === void 0) {
            // Instantiate the class instance
            StorageEngine.#instance = new StorageEngine();
        }

        // Return the singleton instance of the StorageEngine.
        return StorageEngine.#instance;
    }

    /**
     * Resets the singleton instance to an uninitialized state.
     * @deprecated This is used for testing purposes to ensure that each test can start with a clean slate.
     */
    public static clearInstance(): void { this.#instance = void 0; }

    // #endregion Initialization

    // #region Business Logic

    /**
     * Saves the provided settings to the persistent storage.
     * @param newSettings The new settings to be saved.
     * @returns The saved settings as a confirmation of the save operation.
     */
    public async saveSettings(newSettings: CurrentSettings): Promise<CurrentSettings> {
        // #region Input Validation
        assertGuardEquals(newSettings);
        // #endregion Input Validation

        /** Blob container client used for storing and retrieving the app's settings. */
        const folderClient = this.#storageBlobClient.getContainerClient('settings');

        // Ensure that the folder is present before performing operations against it
        await folderClient.createIfNotExists();

        /** Block blob client used for storing and retrieving the current settings file. */
        const fileClient = folderClient.getBlockBlobClient(settingsFileName);

        /** Serialized settings string to be uploaded to the blob storage. */
        const settingsString = json.stringify(newSettings);

        /** UTF-8 byte length of the serialized settings payload. */
        const settingsLength = Buffer.byteLength(settingsString, 'utf8');

        // Upload the new settings to the blob storage
        await fileClient.upload(settingsString, settingsLength, {
            'blobHTTPHeaders': {
                'blobContentEncoding': 'utf-8',
                'blobContentType': 'application/json'
            }
        });

        // Return the new settings as a confirmation of the save operation.
        return newSettings;
    }

    /**
     * Retrieves the current settings from persistent storage.
     * @returns The current settings retrieved from storage, or default settings if not present in storage.
     */
    public async getSettings(): Promise<CurrentSettings> {
        /** Blob container client used for storing and retrieving the app's settings. */
        const folderClient = this.#storageBlobClient.getContainerClient('settings');

        // Ensure that the folder is present before performing operations against it
        await folderClient.createIfNotExists();

        /** Block blob client used for storing and retrieving the current settings file. */
        const fileClient = folderClient.getBlockBlobClient(settingsFileName);

        // Attempt gracefully to retrieve the settings from storage. If any part of this process fails, we should fall back to the default settings to ensure that the application can continue to operate.
        try {
            // If the settings file has not been created yet, return the initial settings.
            if (!await fileClient.exists()) { return initialSettings; }

            /** Downloaded settings payload from blob storage. */
            const settingsBuffer = await fileClient.downloadToBuffer();

            /** Parsed settings loaded from persistent storage. */
            const persistedSettings = json.assertParse<CurrentSettings>(settingsBuffer.toString('utf8'));

            return persistedSettings;
        } catch {
            // Fall back to the initial settings if retrieval from storage fails for any reason to ensure that the application can continue to operate with sane defaults.
            return initialSettings;
        }
    }

    // #endregion Business Logic

    /*
     * Helper Functions
     */
    // #region Helper Functions

    // Coming soon

    // #endregion Helper Functions
}
