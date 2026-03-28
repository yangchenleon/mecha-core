const API_BASE_URL = (typeof window === 'undefined' && process.env.INTERNAL_API_URL)
  ? process.env.INTERNAL_API_URL
  : '/api'; // Use relative path for client-side requests (proxy via Next.js)

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, data: unknown, message?: string) {
    super(message || 'API Error');
    this.status = status;
    this.data = data;
    this.name = 'ApiError';
  }
}

type RequestConfig = Omit<RequestInit, 'body'> & { body?: any };

async function fetcher<T = unknown>(
  endpoint: string,
  { method = 'GET', body, headers = {}, ...customConfig }: RequestConfig = {}
): Promise<T> {
  const config: RequestConfig = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...customConfig,
  };

  if (body) {
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      config.body = body;
      // Let the browser set the Content-Type with boundary
      if (config.headers && 'Content-Type' in config.headers) {
        // @ts-ignore
        delete config.headers['Content-Type'];
      }
    } else {
      config.body = JSON.stringify(body);
    }
  }

  // Handle leading slash in endpoint
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, config);
    
    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new ApiError(response.status, data, data.message || response.statusText);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    // Network errors or other issues
    throw new ApiError(500, { message: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export const apiClient = {
  get: <T>(endpoint: string, config?: RequestConfig) => 
    fetcher<T>(endpoint, { ...config, method: 'GET' }),
  
  post: <T>(endpoint: string, body: any, config?: RequestConfig) => 
    fetcher<T>(endpoint, { ...config, method: 'POST', body }),
  
  put: <T>(endpoint: string, body: any, config?: RequestConfig) => 
    fetcher<T>(endpoint, { ...config, method: 'PUT', body }),
  
  patch: <T>(endpoint: string, body: any, config?: RequestConfig) => 
    fetcher<T>(endpoint, { ...config, method: 'PATCH', body }),
  
  delete: <T>(endpoint: string, config?: RequestConfig) => 
    fetcher<T>(endpoint, { ...config, method: 'DELETE' }),
};
