/**
 * Login Page - Presentation Layer
 *
 * This page component renders the login form.
 * Following clean architecture, it's purely presentational and delegates logic to components.
 */

import type { Metadata } from 'next';
import { LoginForm } from '@/components/features/auth/components/login-form';

export const metadata: Metadata = {
  title: 'Sign In - TaxoMind AI',
  description: 'Sign in to your TaxoMind AI account to access intelligent conversations.',
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <LoginForm />
      </div>
    </div>
  );
}