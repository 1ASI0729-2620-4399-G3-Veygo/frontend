import {accessToken} from '@/shared/infrastructure/access-token.js';

/**
 * Axios response interceptor that centralizes technical error handling.
 *
 * @remarks
 * Successful responses are returned untouched. Failed responses are logged and
 * converted into a single human-readable message that the Application layer
 * (stores) can show to the user.
 */
export const errorInterceptor = {

    /**
     * Passes successful responses through.
     *
     * @param {import('axios').AxiosResponse} response - The HTTP response.
     * @returns {import('axios').AxiosResponse} The same response.
     */
    onResponse: (response) => response,

    /**
     * Normalizes an Axios error into a message.
     *
     * @param {import('axios').AxiosError} error - The HTTP error.
     * @returns {Promise<never>} A rejected promise with the error message.
     */
    onError: (error) => {
        let message;

        if (error.response) {
            console.error('Status:', error.response.status, 'Data:', error.response.data);
            message = error.response.data?.detail || error.response.data?.message || `Error ${error.response.status}: ${error.response.statusText}`;
            // A 401 on a private endpoint means the token expired or is invalid: end the session.
            const isSignIn = error.config?.url?.endsWith('/tokens');
            if (error.response.status === 401 && accessToken.get() && !isSignIn) accessToken.notifyUnauthorized();
        } else if (error.request) {
            console.error('Request:', error.request);
            message = 'The Veygo service is not responding. Please try again later.';
        } else {
            console.error('Error Message:', error.message);
            message = error.message;
        }

        return Promise.reject(message);
    }
};
