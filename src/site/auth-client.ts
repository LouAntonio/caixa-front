import { createAuthClient } from 'better-auth/react';

/**
 * Talks to the API of the same origin (`/api/auth/*`): the site and the app are served by the same
 * server (see docs/SERVIDOR.md), so cookies are first-party and the browser's own policy
 * (`connect-src 'self'`) is what allows the requests.
 */
import { API_BASE } from '../lib/api';

export const authClient = createAuthClient({
	baseURL: `${API_BASE}/api/auth`,
});
