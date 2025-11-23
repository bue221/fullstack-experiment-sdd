import { api } from './config/axios';
import { setupInterceptors } from './config/interceptors';
import { createAuthApi } from './modules/auth.api';
import { createProgramsApi } from './modules/programs.api';
import { createUsersApi } from './modules/users.api';
import { getErrorMessage } from './utils/error-handler';

setupInterceptors(api);

export const authApi = createAuthApi(api);
export const programsApi = createProgramsApi(api);
export const usersApi = createUsersApi(api);

export { api };

export { getErrorMessage };
export { normalizeProgramsResponse } from './utils/response-normalizer';

export type { AxiosError, AxiosInstance } from 'axios';
