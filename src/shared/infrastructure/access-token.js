const tokenKey = 'veygo.token';

/** @type {Function|null} */
let unauthorizedHandler = null;

/**
 * Holds the JWT access token of the signed-in user and the reaction to an expired token.
 *
 * @remarks
 * It lives in the shared infrastructure so every context API can send the token without
 * depending on the IAM context. Storage access is wrapped in try/catch because it can be
 * unavailable (private mode, blocked site data); then the token only lives in memory.
 */
let memoryToken = null;

export const accessToken = {

    /**
     * Saves the token.
     *
     * @param {string} token - The JWT returned by the sign-in endpoint.
     */
    set(token) {
        memoryToken = token;
        try {
            localStorage.setItem(tokenKey, token);
        } catch (error) {
            console.warn('Access token could not be persisted:', error);
        }
    },

    /**
     * Reads the token.
     *
     * @returns {string|null} The token, if the user is signed in.
     */
    get() {
        if (memoryToken) return memoryToken;
        try {
            memoryToken = localStorage.getItem(tokenKey);
        } catch (error) {
            memoryToken = null;
        }
        return memoryToken;
    },

    /** Removes the token. */
    clear() {
        memoryToken = null;
        try {
            localStorage.removeItem(tokenKey);
        } catch (error) {
            console.warn('Access token could not be cleared:', error);
        }
    },

    /**
     * Registers what to do when the API answers 401 to a signed-in user (expired or invalid token).
     *
     * @param {Function} handler - Callback executed once per expired session.
     */
    onUnauthorized(handler) {
        unauthorizedHandler = handler;
    },

    /** Runs the registered 401 handler. */
    notifyUnauthorized() {
        if (unauthorizedHandler) unauthorizedHandler();
    }
};
