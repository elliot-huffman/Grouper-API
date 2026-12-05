import type { NextFunction, Request, Response } from 'express';

/**
 * Middleware to handle CORS settings.
 * @param _request The incoming request object.
 * @param response The outgoing response object.
 * @param next Function that triggers the next middleware in the stack.
 */
export function accessControlHeaderConfig(_request: Request, response: Response, next: NextFunction): void {
    // Allow any UI host to access the API
    response.set('Access-Control-Allow-Origin', '*');

    // Allow only specific HTTP methods to be used when accessing the API
    response.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');

    // Allow specific headers to be included in requests to the API, to reduce risk of side chanel attacks
    response.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Move on to the next middleware in the stack
    next();
}
