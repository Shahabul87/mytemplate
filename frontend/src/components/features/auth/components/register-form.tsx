/**
 * Register Form Component - Presentation Layer
 *
 * This component handles user registration following clean architecture principles.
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
import { registerSchema, type RegisterFormData, getPasswordStrength } from '@/lib/utils/validation';
import { cn } from '@/lib/utils/cn';

interface RegisterFormProps {
  className?: string;
  onSuccess?: () => void;
  redirectTo?: string;
}

export function RegisterForm({ className, onSuccess, redirectTo = '/login' }: RegisterFormProps) {
  const router = useRouter();
  const { register: registerUser } = useAuthActions();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setError,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      name: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const watchedPassword = watch('password');
  const passwordStrength = watchedPassword ? getPasswordStrength(watchedPassword) : null;

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setServerError(null);

      await registerUser({
        email: data.email,
        name: data.name,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });

      setIsSuccess(true);

      // Success - redirect or call success handler after a brief delay
      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        } else {
          router.push(redirectTo);
        }
      }, 2000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';

      // Check if it's a validation error for specific fields
      if (errorMessage.includes('email')) {
        setError('email', { message: errorMessage });
      } else if (errorMessage.includes('password')) {
        setError('password', { message: errorMessage });
      } else if (errorMessage.includes('name')) {
        setError('name', { message: errorMessage });
      } else {
        setServerError(errorMessage);
      }
    }
  };

  if (isSuccess) {
    return (
      <div className={cn('space-y-6 text-center', className)}>
        <div className="space-y-2">
          <div className="mx-auto h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
            <svg
              className="h-6 w-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Account created!</h1>
          <p className="text-sm text-muted-foreground">
            Your account has been created successfully. Please check your email to verify your account.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
        <p className="text-sm text-muted-foreground">
          Enter your information below to create your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div className="rounded-md bg-destructive/15 p-3">
            <p className="text-sm text-destructive">{serverError}</p>
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium leading-none">
            Full Name
          </label>
          <Input
            id="name"
            type="text"
            placeholder="Enter your full name"
            error={errors.name?.message}
            {...register('name')}
          />
        </div>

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
            placeholder="Create a password"
            error={errors.password?.message}
            {...register('password')}
          />

          {/* Password strength indicator */}
          {passwordStrength && watchedPassword && (
            <div className="space-y-2">
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className={cn(
                      'h-1 flex-1 rounded',
                      level <= passwordStrength.score
                        ? passwordStrength.score <= 2
                          ? 'bg-red-500'
                          : passwordStrength.score <= 3
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                        : 'bg-gray-200'
                    )}
                  />
                ))}
              </div>
              {passwordStrength.feedback.length > 0 && (
                <ul className="text-xs text-muted-foreground space-y-1">
                  {passwordStrength.feedback.map((feedback, index) => (
                    <li key={index}>" {feedback}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium leading-none">
            Confirm Password
          </label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
        </div>

        <div className="flex items-start space-x-2">
          <input
            type="checkbox"
            id="acceptTerms"
            className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            {...register('acceptTerms')}
          />
          <label htmlFor="acceptTerms" className="text-sm leading-none">
            I agree to the{' '}
            <Button type="button" variant="link" className="h-auto p-0 text-sm">
              Terms of Service
            </Button>{' '}
            and{' '}
            <Button type="button" variant="link" className="h-auto p-0 text-sm">
              Privacy Policy
            </Button>
          </label>
        </div>
        {errors.acceptTerms && (
          <p className="text-sm text-destructive">{errors.acceptTerms.message}</p>
        )}

        <Button type="submit" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>

      <div className="text-center text-sm">
        <span className="text-muted-foreground">Already have an account? </span>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-sm"
          onClick={() => router.push('/login')}
        >
          Sign in
        </Button>
      </div>
    </div>
  );
}