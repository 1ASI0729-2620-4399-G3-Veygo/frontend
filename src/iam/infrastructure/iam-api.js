import {BaseApi} from '@/shared/infrastructure/base-api.js';
import {BaseEndpoint} from '@/shared/infrastructure/base-endpoint.js';

const usersEndpointPath = import.meta.env.VITE_USERS_ENDPOINT_PATH;
const tokensEndpointPath = import.meta.env.VITE_TOKENS_ENDPOINT_PATH;

/**
 * RESTful API client for the Identity and Access Management (IAM) bounded context.
 *
 * @remarks
 * Talks to the Veygo ASP.NET Core Web Services: sign-up (`POST /users`), sign-in
 * (`POST /tokens`, returns the user and a JWT) and account management. Private endpoints
 * receive the token through the Bearer header added by {@link BaseApi}.
 */
export class IamApi extends BaseApi {
    /** @type {BaseEndpoint} */
    #usersEndpoint;
    /** @type {BaseEndpoint} */
    #tokensEndpoint;

    constructor() {
        super();
        this.#usersEndpoint = new BaseEndpoint(this, usersEndpointPath);
        this.#tokensEndpoint = new BaseEndpoint(this, tokensEndpointPath);
    }

    /**
     * Signs in with the given credentials.
     *
     * @param {import('./iam-resources.js').SignInRequest} request - The credentials.
     * @returns {Promise<import('axios').AxiosResponse>} Response whose body is `{user, token}`.
     */
    signIn(request) {
        return this.#tokensEndpoint.create({email: request.email, password: request.password});
    }

    /**
     * Creates a new user account.
     *
     * @param {Object} resource - The sign-up resource.
     * @returns {Promise<import('axios').AxiosResponse>}
     */
    signUp(resource) {
        return this.#usersEndpoint.create(resource);
    }

    /**
     * Retrieves a user by identifier (full profile for the signed-in user, public profile for others).
     *
     * @param {number} id - The user identifier.
     * @returns {Promise<import('axios').AxiosResponse>}
     */
    getUserById(id) {
        return this.#usersEndpoint.getById(id);
    }

    /**
     * Partially updates the signed-in user (profile data, preferences or photo).
     *
     * @param {number} id - The user identifier.
     * @param {Object} changes - The fields to change.
     * @returns {Promise<import('axios').AxiosResponse>}
     */
    updateUser(id, changes) {
        return this.#usersEndpoint.patch(id, changes);
    }

    /**
     * Changes the password of the signed-in user.
     *
     * @param {number} id - The user identifier.
     * @param {import('./iam-resources.js').ChangePasswordRequest} request - The current and the new password.
     * @returns {Promise<import('axios').AxiosResponse>}
     */
    changePassword(id, request) {
        return this.http.put(`${usersEndpointPath}/${id}/password`, {
            currentPassword: request.currentPassword,
            newPassword: request.newPassword
        });
    }

    /**
     * Deletes the account of the signed-in user.
     *
     * @param {number} id - The user identifier.
     * @returns {Promise<import('axios').AxiosResponse>}
     */
    deleteUser(id) {
        return this.#usersEndpoint.delete(id);
    }
}
