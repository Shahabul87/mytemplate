/**
 * Login Form Component - Presentation Layer
 *
 * This component handles user login following clean architecture principles.
 * It focuses purely on presentation logic and delegates business logic to the application layer.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthActions } from '@/components/providers/auth-provider';
import { loginSchema, type LoginFormData } from '@/lib/utils/validation';
import { cn } from '@/lib/utils/cn';

interface LoginFormProps {
  className?: string;
  onSuccess?: () => void;
  redirectTo?: string;
}

export function LoginForm({ className, onSuccess, redirectTo = '/dashboard' }: LoginFormProps) {
  const router = useRouter();
  const { login } = useAuthActions();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setServerError(null);

      await login({
        email: data.email,
        password: data.password,
      });

      // Success - redirect or call success handler
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(redirectTo);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';

      // Check if it's a validation error for specific fields
      if (errorMessage.includes('email')) {
        setError('email', { message: errorMessage });
      } else if (errorMessage.includes('password')) {
        setError('password', { message: errorMessage });
      } else {
        setServerError(errorMessage);
      }
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Enter your email and password to sign in to your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div className="rounded-md bg-destructive/15 p-3">
            <p className="text-sm text-destructive">{serverError}</p>
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium leading-none">
            Email
          </label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            error={errors.email?.message}
            {...register('email')}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium leading-none">
            Password
          </label>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="rememberMe"
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              {...register('rememberMe')}
            />
            <label htmlFor="rememberMe" className="text-sm font-medium leading-none">
              Remember me
            </label>
          </div>

          <Button type="button" variant="link" className="h-auto p-0 text-sm">
            Forgot password?
          </Button>
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
      </form>

      <div className="text-center text-sm">
        <span className="text-muted-foreground">Don&apos;t have an account? </span>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-sm"
          onClick={() => router.push('/register')}
        >
          Sign up
        </Button>
      </div>
    </div>
  );
}