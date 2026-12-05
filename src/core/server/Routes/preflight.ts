import type { NextFunction, Request, Response } from 'express';

/**
 * Respond to all options requests on all endpoints to handle preflight requests for browsers.
 * @param request The incoming request object.
 * @param response The outgoing response object.
 * @param next Function that triggers the next middleware in the stack.
 */
export function preflightSupport(request: Request, response: Response, next: NextFunction): void {
    // No options method support is needed for the API, but we need to handle the preflight requests that are sent by browsers when CORS is involved.
    if (request.method === 'OPTIONS') {
        // Indicate that there is no content to send back
        response.status(204);

        // Send the response back to the client to end the preflight request
        response.send();

        // Stop execution to prevent fallthrough
        return;
    }

    // If the request is not an OPTIONS method, continue to the next middleware in the stack
    next();
}
