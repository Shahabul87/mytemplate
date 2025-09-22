/**
 * Home Page - Presentation Layer
 *
 * Landing page for TaxoMind AI application.
 * Redirects authenticated users to dashboard, shows welcome for unauthenticated users.
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useIsAuthenticated } from '@/components/providers/auth-provider';

export default function HomePage() {
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold">TaxoMind AI</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.push('/login')}>
              Sign In
            </Button>
            <Button onClick={() => router.push('/register')}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
          <div className="max-w-3xl space-y-8">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Intelligent Conversations with{' '}
              <span className="text-primary">Multi-Provider AI</span>
            </h1>
            <p className="text-xl text-muted-foreground sm:text-2xl">
              Experience the power of AI through our clean architecture platform.
              Seamlessly switch between OpenAI, Anthropic, and HuggingFace models
              for the perfect conversation experience.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" onClick={() => router.push('/register')}>
                Start Chatting
              </Button>
              <Button size="lg" variant="outline" onClick={() => router.push('/login')}>
                Sign In
              </Button>
            </div>
          </div>

          {/* Features */}
          <div className="mt-16 grid gap-8 sm:grid-cols-3 max-w-4xl">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Multi-Provider AI</h3>
              <p className="text-muted-foreground">
                Access GPT-4, Claude, and open-source models from a single interface.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Clean Architecture</h3>
              <p className="text-muted-foreground">
                Built with domain-driven design and separation of concerns for reliability.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Type-Safe</h3>
              <p className="text-muted-foreground">
                End-to-end TypeScript coverage ensures robust and maintainable code.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t">
        <div className="container flex h-16 items-center justify-center px-4">
          <p className="text-sm text-muted-foreground">
            &copy; 2024 TaxoMind AI. Built with Next.js and clean architecture principles.
          </p>
        </div>
      </footer>
    </div>
  );
}