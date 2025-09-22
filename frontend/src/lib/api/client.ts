/**
 * API Client Implementation - Infrastructure Layer
 *
 * This implements the ApiClientInterface defined in the domain layer.
 * It's responsible for all HTTP communication with the backend.
 */

import type {
  ApiClientInterface,
  ApiResponse,
  RequestConfig,
  HttpClientConfig
} from '../../types/api';

import type { ApiError } from '../../../../shared/types/api.types';

class ApiClient implements ApiClientInterface {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;
  private timeout: number;
  private retries: number;
  private retryDelay: number;

  constructor(config: HttpClientConfig) {
    this.baseURL = config.baseURL;
    this.defaultHeaders = { ...config.headers };
    this.timeout = config.timeout;
    this.retries = config.retries;
    this.retryDelay = config.retryDelay;
  }

  async get<T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('GET', url, undefined, config);
  }

  async post<T>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('POST', url, data, config);
  }

  async put<T>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', url, data, config);
  }

  async patch<T>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', url, data, config);
  }

  async delete<T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', url, undefined, config);
  }

  async upload<T>(url: string, file: File, config?: RequestConfig): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    const uploadConfig: RequestConfig = {
      ...config,
      headers: {
        ...this.defaultHeaders,
        ...config?.headers,
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
    };

    return this.request<T>('POST', url, formData, uploadConfig);
  }

  async download(url: string, config?: RequestConfig): Promise<Blob> {
    const response = await this.fetchWithRetry(url, {
      method: 'GET',
      headers: {
        ...this.defaultHeaders,
        ...config?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Download failed: ${response.status} ${response.statusText}`);
    }

    return response.blob();
  }

  setAuthToken(token: string): void {
    this.defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  clearAuthToken(): void {
    delete this.defaultHeaders['Authorization'];
  }

  setBaseURL(url: string): void {
    this.baseURL = url;
  }

  private async request<T>(
    method: string,
    url: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const fullUrl = this.buildUrl(url);
    const requestConfig = this.buildRequestConfig(method, data, config);

    try {
      const response = await this.fetchWithRetry(fullUrl, requestConfig);
      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  private buildUrl(url: string): string {
    if (url.startsWith('http')) {
      return url;
    }
    return `${this.baseURL}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  private buildRequestConfig(
    method: string,
    data?: unknown,
    config?: RequestConfig
  ): RequestInit {
    const headers = {
      ...this.defaultHeaders,
      ...config?.headers,
    };

    // Set Content-Type for JSON data
    if (data && !(data instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    return {
      method,
      headers,
      body: this.serializeData(data),
      credentials: config?.withCredentials ? 'include' : 'same-origin',
      signal: this.createAbortSignal(config?.timeout),
    };
  }

  private serializeData(data: unknown): string | FormData | undefined {
    if (!data) return undefined;
    if (data instanceof FormData) return data;
    return JSON.stringify(data);
  }

  private createAbortSignal(timeout?: number): AbortSignal | undefined {
    const timeoutMs = timeout || this.timeout;
    if (timeoutMs > 0) {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), timeoutMs);
      return controller.signal;
    }
    return undefined;
  }

  private async fetchWithRetry(url: string, config: RequestInit): Promise<Response> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.retries; attempt++) {
      try {
        const response = await fetch(url, config);

        // Don't retry on client errors (4xx), only on server errors (5xx) and network errors
        if (response.ok || (response.status >= 400 && response.status < 500)) {
          return response;
        }

        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      } catch (error) {
        lastError = error as Error;

        // Don't retry on the last attempt
        if (attempt === this.retries) {
          break;
        }

        // Wait before retrying
        await this.delay(this.retryDelay * Math.pow(2, attempt));
      }
    }

    throw lastError;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const contentType = response.headers.get('content-type');

    if (!response.ok) {
      const errorData = contentType?.includes('application/json')
        ? await response.json()
        : { message: response.statusText };

      return {
        success: false,
        error: {
          code: `HTTP_${response.status}`,
          message: errorData.message || response.statusText,
          details: errorData,
        },
      };
    }

    // Handle empty responses
    if (response.status === 204 || contentType === null) {
      return {
        success: true,
        data: undefined as T,
      };
    }

    try {
      const data = contentType?.includes('application/json')
        ? await response.json()
        : await response.text();

      return {
        success: true,
        data: data as T,
        metadata: {
          timestamp: new Date().toISOString(),
          requestId: response.headers.get('x-request-id') || '',
          version: response.headers.get('x-api-version') || '1.0',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'PARSE_ERROR',
          message: 'Failed to parse response',
          details: { originalError: (error as Error).message },
        },
      };
    }
  }

  private handleError(error: unknown): ApiResponse<never> {
    const err = error as Error;

    let apiError: ApiError;

    if (err.name === 'AbortError') {
      apiError = {
        code: 'TIMEOUT',
        message: 'Request timeout',
      };
    } else if (err.message.includes('Failed to fetch')) {
      apiError = {
        code: 'NETWORK_ERROR',
        message: 'Network error or server unreachable',
      };
    } else {
      apiError = {
        code: 'UNKNOWN_ERROR',
        message: err.message || 'An unknown error occurred',
      };
    }

    return {
      success: false,
      error: apiError,
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Factory function for creating API client instances
export function createApiClient(config: HttpClientConfig): ApiClientInterface {
  return new ApiClient(config);
}

// Default configuration
export const defaultConfig: HttpClientConfig = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
  retries: 3,
  retryDelay: 1000, // 1 second base delay
};

// Default API client instance
export const apiClient = createApiClient(defaultConfig);