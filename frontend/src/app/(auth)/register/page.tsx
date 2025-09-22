/**
 * Register Page - Presentation Layer
 *
 * This page component renders the registration form.
 * Following clean architecture, it's purely presentational and delegates logic to components.
 */

import type { Metadata } from 'next';
import { RegisterForm } from '@/components/features/auth/components/register-form';

export const metadata: Metadata = {
  title: 'Create Account - TaxoMind AI',
  description: 'Create your TaxoMind AI account to start intelligent conversations.',
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <RegisterForm />
      </div>
    </div>
  );
}