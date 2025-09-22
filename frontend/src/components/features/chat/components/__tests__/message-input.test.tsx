/**
 * Message Input Component Tests
 *
 * Comprehensive test suite for the MessageInput component following clean architecture.
 * Tests user interactions, form handling, and accessibility.
 */

import { render, screen, fireEvent, waitFor } from '@/lib/test-utils';
import { MessageInput } from '../message-input';

describe('MessageInput Component', () => {
  const mockOnSendMessage = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Basic rendering tests
  describe('Rendering', () => {
    it('renders message input with default props', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      expect(textarea).toBeInTheDocument();
      expect(sendButton).toBeInTheDocument();
    });

    it('renders with custom placeholder', () => {
      const placeholder = 'Enter your message here';
      render(
        <MessageInput
          onSendMessage={mockOnSendMessage}
          placeholder={placeholder}
        />
      );

      expect(screen.getByPlaceholderText(placeholder)).toBeInTheDocument();
    });

    it('shows helpful hint for new users', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      expect(screen.getByText('Press Enter to send, Shift+Enter for new line')).toBeInTheDocument();
    });
  });

  // User input tests
  describe('User Input', () => {
    it('updates textarea value when user types', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      fireEvent.change(textarea, { target: { value: 'Hello world' } });

      expect(textarea).toHaveValue('Hello world');
    });

    it('auto-resizes textarea as content grows', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const longMessage = 'This is a very long message that should cause the textarea to expand beyond its initial height because it contains multiple lines of text.';

      fireEvent.change(textarea, { target: { value: longMessage } });

      // The textarea should have its height adjusted
      expect(textarea.style.height).toBeTruthy();
    });

    it('shows character count for long messages', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const longMessage = 'a'.repeat(1500); // Over 1000 characters

      fireEvent.change(textarea, { target: { value: longMessage } });

      expect(screen.getByText('1500/4000')).toBeInTheDocument();
    });

    it('does not show character count for short messages', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      fireEvent.change(textarea, { target: { value: 'Short message' } });

      expect(screen.queryByText(/\/4000/)).not.toBeInTheDocument();
    });
  });

  // Send button state tests
  describe('Send Button State', () => {
    it('disables send button when message is empty', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const sendButton = screen.getByRole('button', { name: /send/i });
      expect(sendButton).toBeDisabled();
    });

    it('disables send button when message is only whitespace', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: '   \n  \t  ' } });
      expect(sendButton).toBeDisabled();
    });

    it('enables send button when message has content', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: 'Hello' } });
      expect(sendButton).toBeEnabled();
    });

    it('disables send button when component is disabled', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} disabled />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: 'Hello' } });
      expect(sendButton).toBeDisabled();
      expect(textarea).toBeDisabled();
    });
  });

  // Message sending tests
  describe('Message Sending', () => {
    it('sends message when send button is clicked', async () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      expect(mockOnSendMessage).toHaveBeenCalledWith('Test message');
    });

    it('sends message when Enter key is pressed', async () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');

      fireEvent.change(textarea, { target: { value: 'Test message' } });
      fireEvent.keyDown(textarea, { key: 'Enter' });

      expect(mockOnSendMessage).toHaveBeenCalledWith('Test message');
    });

    it('does not send message when Shift+Enter is pressed', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');

      fireEvent.change(textarea, { target: { value: 'Test message' } });
      fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });

      expect(mockOnSendMessage).not.toHaveBeenCalled();
    });

    it('trims whitespace from message before sending', async () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: '  Test message  \n' } });
      fireEvent.click(sendButton);

      expect(mockOnSendMessage).toHaveBeenCalledWith('Test message');
    });

    it('clears input after successful send', async () => {
      mockOnSendMessage.mockResolvedValue(undefined);

      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(textarea).toHaveValue('');
      });
    });

    it('resets textarea height after clearing', async () => {
      mockOnSendMessage.mockResolvedValue(undefined);

      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');

      // Set a long message to expand textarea
      const longMessage = 'Line 1\nLine 2\nLine 3\nLine 4';
      fireEvent.change(textarea, { target: { value: longMessage } });

      // Send the message
      fireEvent.keyDown(textarea, { key: 'Enter' });

      await waitFor(() => {
        expect(textarea.style.height).toBe('auto');
      });
    });
  });

  // Loading state tests
  describe('Loading State', () => {
    it('shows loading state while submitting', async () => {
      let resolvePromise: () => void;
      const pendingPromise = new Promise<void>(resolve => {
        resolvePromise = resolve;
      });
      mockOnSendMessage.mockReturnValue(pendingPromise);

      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      // Should show loading state
      expect(screen.getByText('Sending')).toBeInTheDocument();
      expect(sendButton).toBeDisabled();

      // Complete the promise
      resolvePromise();
      await pendingPromise;

      await waitFor(() => {
        expect(screen.getByText('Send')).toBeInTheDocument();
        expect(sendButton).toBeDisabled(); // Still disabled because input is empty
      });
    });

    it('prevents multiple submissions while loading', async () => {
      let resolvePromise: () => void;
      const pendingPromise = new Promise<void>(resolve => {
        resolvePromise = resolve;
      });
      mockOnSendMessage.mockReturnValue(pendingPromise);

      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);
      fireEvent.click(sendButton); // Second click should be ignored

      expect(mockOnSendMessage).toHaveBeenCalledTimes(1);

      resolvePromise();
      await pendingPromise;
    });
  });

  // Error handling tests
  describe('Error Handling', () => {
    it('handles send message errors gracefully', async () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
      mockOnSendMessage.mockRejectedValue(new Error('Send failed'));

      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(textarea, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(consoleError).toHaveBeenCalledWith('Failed to send message:', expect.any(Error));
      });

      // Input should not be cleared on error
      expect(textarea).toHaveValue('Test message');

      consoleError.mockRestore();
    });
  });

  // Accessibility tests
  describe('Accessibility', () => {
    it('focuses textarea on component mount', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      expect(textarea).toHaveFocus();
    });

    it('does not focus textarea when disabled', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} disabled />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      expect(textarea).not.toHaveFocus();
    });

    it('has proper ARIA labels and roles', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const form = screen.getByRole('form');
      const textarea = screen.getByRole('textbox');
      const button = screen.getByRole('button');

      expect(form).toBeInTheDocument();
      expect(textarea).toBeInTheDocument();
      expect(button).toBeInTheDocument();
    });

    it('maintains keyboard navigation', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const sendButton = screen.getByRole('button', { name: /send/i });

      // Tab navigation should work
      textarea.focus();
      expect(textarea).toHaveFocus();

      fireEvent.keyDown(textarea, { key: 'Tab' });
      expect(sendButton).toHaveFocus();
    });
  });

  // Form behavior tests
  describe('Form Behavior', () => {
    it('prevents default form submission', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const form = screen.getByRole('form');
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });

      jest.spyOn(submitEvent, 'preventDefault');

      fireEvent(form, submitEvent);

      expect(submitEvent.preventDefault).toHaveBeenCalled();
    });

    it('handles form submission correctly', () => {
      render(<MessageInput onSendMessage={mockOnSendMessage} />);

      const textarea = screen.getByPlaceholderText('Type your message...');
      const form = screen.getByRole('form');

      fireEvent.change(textarea, { target: { value: 'Form submit test' } });
      fireEvent.submit(form);

      expect(mockOnSendMessage).toHaveBeenCalledWith('Form submit test');
    });
  });
});