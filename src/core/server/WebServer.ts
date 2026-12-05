import { DEBUG_MODE, IS_APP_SERVICE } from '../../constants/core.js';
import express, { type Express } from 'express';
import { extractAuthZ, newAuthenticationMiddleware } from '@elliot-labs/authentication-engine';
import { CLIENT_AUTH_APP_ID } from '../../constants/authentication.js';
import { accessControlHeaderConfig } from './Middleware/accessControl.js';
import compression from 'compression';
import { preflightSupport } from './Routes/preflight.js';

/** Web server engine responsible for handling HTTP requests and responses. */
export class WebServerEngine {
    /** Instance of the LegalSignatureEngine singleton. */
    static #instance: WebServerEngine | undefined = void 0;
    /** Instance of the web server framework used to operate the HTTP APIs. */
    #webServer: Express;

    // #region Initialization

    /**
     * Initializes the properties and state of the WebServerEngine.
     */
    private constructor() {
        // Initialize the web server framework instance.
        this.#webServer = express();

        // Ensure that the web server is configured for use.
        this.#initializeWebServer();
    }

    /**
     * Initializes the singleton instance if not already and then returns the instance.
     * @returns Instance of the singleton class.
     */
    public static getInstance(): WebServerEngine {
        /** Check if the singleton instance is initialized, and initialize it if it isn't. */
        if (typeof this.#instance === 'undefined') { this.#instance = new WebServerEngine(); }

        // If the instance is already initialized, return it to the caller.
        return this.#instance;
    }

    /**
     * Resets the singleton instance to an uninitialized state.
     * @deprecated This is used for testing purposes to ensure that each test can start with a clean slate.
     */
    public static clearInstance(): void { this.#instance = void 0; }

    // #endregion Initialization

    // #region Business Logic

    /** Initializes the web server, including middleware and routes. */
    #initializeWebServer(): void {
        // Ensure that the middleware is initialized before the routes so that all routes have the middleware applied to them.
        this.#initializeMiddleware();

        // Initialize the routes that allow remote access to the server's core business logic.
        this.#initializeRoutes();
    }

    /** Initializes the middleware for the web server. */
    #initializeMiddleware(): void {
        // Ensure that the web server compresses responses to optimize network performance and bandwidth usage.
        this.#webServer.use(compression());

        // Ensure that JSON is parsed into binary objects for easier handling
        this.#webServer.use(express.json({ 'limit': '100mb' }));

        // If the app is running in an Azure App Service, trust the load balancer to forward the correct client IP and protocol information
        if (IS_APP_SERVICE) { this.#webServer.set('trust proxy', 1); }

        // Ensure that the CORS headers are set on all responses
        this.#webServer.use(accessControlHeaderConfig);

        // Require Authentication for all routes except when in debug mode.
        if (!DEBUG_MODE) { this.#webServer.use(newAuthenticationMiddleware([], [CLIENT_AUTH_APP_ID])); }

        // Populate the Authorization data on the request object for all routes
        this.#webServer.use(extractAuthZ);
    }

    /** Initializes the API routes for the web server. */
    #initializeRoutes(): void {
        // Allow the browser to perform preflight requests to the API for CORS configuration support
        this.#webServer.use(preflightSupport);
    }

    /**
     * Starts the web server on the specified port.
     * @param port The port number on which the web server should listen.
     */
    public start(port: number): void { this.#webServer.listen(port); }

    // #endregion Business Logic
}
