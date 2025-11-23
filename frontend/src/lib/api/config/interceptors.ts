import { AxiosError, AxiosInstance } from 'axios';
import { getErrorMessage } from '../utils/error-handler';

export const setupRequestInterceptor = (apiInstance: AxiosInstance): void => {
  apiInstance.interceptors.request.use(
    (config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
  );
};

export const setupResponseInterceptor = (apiInstance: AxiosInstance): void => {
  apiInstance.interceptors.response.use(
    (response) => {
      return response;
    },
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      if (error.response?.status === 403) {
        return Promise.reject(error);
      }

      if (error.response && error.response.status >= 400) {
        if (typeof window !== 'undefined') {
          const errorMessage = getErrorMessage(error);
          window.dispatchEvent(
            new CustomEvent('api-error', {
              detail: {
                message: errorMessage,
                status: error.response.status,
              },
            }),
          );
        }
      }

      return Promise.reject(error);
    },
  );
};

export const setupInterceptors = (apiInstance: AxiosInstance): void => {
  setupRequestInterceptor(apiInstance);
  setupResponseInterceptor(apiInstance);
};
