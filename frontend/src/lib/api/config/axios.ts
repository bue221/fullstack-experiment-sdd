import axios, { AxiosInstance } from 'axios';

/**
 * API Service Configuration.
 * Centralized axios instance for backend communication.
 * 
 * This module creates and configures the base axios instance
 * that will be used by all API modules.
 */

/**
 * Get API base URL from environment or default to localhost.
 * In production, this should come from environment variables.
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001';

/**
 * Create axios instance with default configuration.
 * 
 * This instance is configured with:
 * - Base URL for all requests
 * - Default JSON content type
 * - Credentials handling for CORS
 * 
 * Interceptors are configured separately in interceptors.ts
 * to maintain separation of concerns.
 */
export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false, // CORS credentials not needed for JWT
});

