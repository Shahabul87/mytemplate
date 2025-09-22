/**
 * Dashboard Page - Presentation Layer
 *
 * Main dashboard page with chat interface for authenticated users.
 * Follows clean architecture with proper separation of concerns.
 */

import type { Metadata } from 'next';
import { ChatInterface } from '@/components/features/chat/components/chat-interface';

export const metadata: Metadata = {
  title: 'Dashboard - TaxoMind AI',
  description: 'AI-powered conversations with multiple model providers.',
};

export default function DashboardPage() {
  return (
    <div className="h-screen">
      <ChatInterface />
    </div>
  );
}