/**
 * Null UUID.
 * Read more about it here: https://en.wikipedia.org/wiki/Universally_unique_identifier#Special_values.
 */
export const NULL_UUID = '00000000-0000-0000-0000-000000000000';

/** Flag that indicates whether the application is running in debug mode. */
export const DEBUG_MODE = process.env['GROUPER_Debug'] === 'true';

/** Flag that indicates whether the application is running in an Azure App Service (`true`) or not (`false`). */
export const IS_APP_SERVICE = typeof process.env['WEBSITE_OWNER_NAME'] === 'string';

/**
 * Port on which the web server is running.
 * @default 2000
 */
export const WEB_SERVER_PORT = isNaN(parseInt(process.env['PORT'] ?? '', 10)) ? 2000 : parseInt(process.env['PORT'] ?? '', 10);
