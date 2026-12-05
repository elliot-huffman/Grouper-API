import { WEB_SERVER_PORT } from './constants/core.js';
import { WebServerEngine } from './core/server/WebServer.js';

/** Instance of the web server, used to issue the start command. */
const webServer = WebServerEngine.getInstance();

// Start the web server on the configured port.
webServer.start(WEB_SERVER_PORT);
