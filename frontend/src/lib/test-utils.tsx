/**
 * Test Utilities - Testing Infrastructure
 *
 * Utilities for testing React components with providers and clean architecture setup.
 * Provides consistent testing environment across all test files.
 */

import React, { type ReactElement } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { AuthProvider } from '@/components/providers/auth-provider';

// Mock user for testing
const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  username: 'testuser',
  full_name: 'Test User',
  is_active: true,
  is_verified: true,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

// Mock auth context values
const mockAuthContextValue = {
  user: mockUser,
  isAuthenticated: true,
  isLoading: false,
  error: null,
  login: jest.fn(),
  register: jest.fn(),
  logout: jest.fn(),
  refreshUser: jest.fn(),
  clearError: jest.fn(),
};

interface TestProvidersProps {
  children: React.ReactNode;
  authValue?: Partial<typeof mockAuthContextValue>;
}

// Test wrapper with all necessary providers
function TestProviders({ children, authValue }: TestProvidersProps) {
  const contextValue = { ...mockAuthContextValue, ...authValue };

  return (
    <AuthProvider value={contextValue}>
      {children}
    </AuthProvider>
  );
}

// Custom render function with providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  authValue?: Partial<typeof mockAuthContextValue>;
}

function customRender(
  ui: ReactElement,
  options: CustomRenderOptions = {}
): ReturnType<typeof render> {
  const { authValue, ...renderOptions } = options;

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <TestProviders authValue={authValue}>{children}</TestProviders>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

// Mock API client for testing
export const mockApiClient = {
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  fetchWithRetry: jest.fn(),
};

// Mock Zustand stores
export const createMockStore = <T extends Record<string, any>>(initialState: Partial<T>) => {
  const store = { ...initialState };

  const mockStore = {
    ...store,
    setState: jest.fn((updater) => {
      if (typeof updater === 'function') {
        Object.assign(store, updater(store));
      } else {
        Object.assign(store, updater);
      }
    }),
    getState: jest.fn(() => store),
    subscribe: jest.fn(),
    destroy: jest.fn(),
  };

  return mockStore;
};

// Test data factories
export const testDataFactories = {
  user: (overrides: Partial<typeof mockUser> = {}) => ({
    ...mockUser,
    ...overrides,
  }),

  conversation: (overrides: any = {}) => ({
    id: 'test-conversation-id',
    title: 'Test Conversation',
    status: 'active',
    model_provider: 'openai',
    model_name: 'gpt-3.5-turbo',
    created_at: new Date(),
    updated_at: new Date(),
    message_count: 0,
    ...overrides,
  }),

  message: (overrides: any = {}) => ({
    id: 'test-message-id',
    role: 'user',
    content: 'Test message',
    timestamp: new Date(),
    ...overrides,
  }),

  apiResponse: <T>(data: T, success = true) => ({
    success,
    data: success ? data : undefined,
    error: success ? undefined : {
      code: 'TEST_ERROR',
      message: 'Test error message',
    },
    metadata: {
      timestamp: new Date().toISOString(),
      requestId: 'test-request-id',
      version: '1.0.0',
    },
  }),
};

// Common test assertions
export const testAssertions = {
  expectElementToBeVisible: (element: HTMLElement | null) => {
    expect(element).toBeInTheDocument();
    expect(element).toBeVisible();
  },

  expectElementToHaveText: (element: HTMLElement | null, text: string) => {
    expect(element).toBeInTheDocument();
    expect(element).toHaveTextContent(text);
  },

  expectButtonToBeDisabled: (button: HTMLElement | null) => {
    expect(button).toBeInTheDocument();
    expect(button).toBeDisabled();
  },

  expectButtonToBeEnabled: (button: HTMLElement | null) => {
    expect(button).toBeInTheDocument();
    expect(button).toBeEnabled();
  },

  expectFormToBeValid: (form: HTMLFormElement) => {
    expect(form).toBeValid();
  },

  expectApiToBeCalled: (mockFn: jest.Mock, expectedArgs?: any[]) => {
    expect(mockFn).toHaveBeenCalled();
    if (expectedArgs) {
      expect(mockFn).toHaveBeenCalledWith(...expectedArgs);
    }
  },
};

// Async test helpers
export const testHelpers = {
  waitForElement: async (getElement: () => HTMLElement | null, timeout = 5000) => {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const element = getElement();
      if (element) {
        return element;
      }
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    throw new Error('Element not found within timeout');
  },

  waitForCondition: async (condition: () => boolean, timeout = 5000) => {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      if (condition()) {
        return true;
      }
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    throw new Error('Condition not met within timeout');
  },

  simulateDelay: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),
};

// Mock implementations for common hooks
export const mockHooks = {
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    pathname: '/',
    route: '/',
    query: {},
    asPath: '/',
  }),

  useSearchParams: () => ({
    get: jest.fn(),
    getAll: jest.fn(),
    has: jest.fn(),
    keys: jest.fn(),
    values: jest.fn(),
    entries: jest.fn(),
    forEach: jest.fn(),
    toString: jest.fn(),
  }),
};

// Re-export everything from testing-library
export * from '@testing-library/react';
export * from '@testing-library/jest-dom';

// Export our custom render as the default render
export { customRender as render };