import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PillButton, IconButton } from '@/components/ui/PillButton';

describe('PillButton', () => {
  it('renders with default props', () => {
    render(<PillButton>Click me</PillButton>);
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toBeInTheDocument();
    expect(button).not.toBeDisabled();
  });

  it('applies variant classes correctly', () => {
    const { rerender } = render(<PillButton variant="primary">Primary</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('pill-btn-primary');

    rerender(<PillButton variant="secondary">Secondary</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('pill-btn-secondary');

    rerender(<PillButton variant="ghost">Ghost</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('bg-transparent');

    rerender(<PillButton variant="danger">Danger</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('bg-accent-red-500');
  });

  it('applies size classes correctly', () => {
    const { rerender } = render(<PillButton size="sm">Small</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('px-3', 'py-1.5', 'text-xs');

    rerender(<PillButton size="md">Medium</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('px-4', 'py-2', 'text-sm');

    rerender(<PillButton size="lg">Large</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('px-6', 'py-3', 'text-base');

    rerender(<PillButton size="icon" icon="plus">Icon</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('pill-btn-icon');
  });

  it('handles disabled state', () => {
    render(<PillButton disabled>Disabled</PillButton>);
    const button = screen.getByRole('button', { name: /disabled/i });
    expect(button).toBeDisabled();
    expect(button).toHaveClass('opacity-50', 'cursor-not-allowed');
  });

  it('handles loading state', () => {
    render(<PillButton loading>Loading</PillButton>);
    const button = screen.getByRole('button', { name: /loading/i });
    expect(button).toBeDisabled();
    expect(button).toHaveClass('relative', 'pr-8');
    // Should show spinner
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('calls onClick handler', () => {
    const handleClick = vi.fn();
    render(<PillButton onClick={handleClick}>Click me</PillButton>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', () => {
    const handleClick = vi.fn();
    render(<PillButton disabled onClick={handleClick}>Disabled</PillButton>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('applies fullWidth class', () => {
    render(<PillButton fullWidth>Full Width</PillButton>);
    expect(screen.getByRole('button')).toHaveClass('w-full');
  });

  it('renders icon on left by default', () => {
    render(<PillButton icon="plus">With Icon</PillButton>);
    const button = screen.getByRole('button');
    expect(button).toContainHTML('svg');
  });

  it('renders icon on right when iconPosition="right"', () => {
    render(<PillButton icon="arrowRight" iconPosition="right">Right Icon</PillButton>);
    // Both children and icon should be present
    expect(screen.getByText('Right Icon')).toBeInTheDocument();
  });
});

describe('IconButton', () => {
  it('renders with aria-label', () => {
    render(<IconButton icon="bell" aria-label="Notifications" />);
    const button = screen.getByRole('button', { name: /notifications/i });
    expect(button).toBeInTheDocument();
  });

  it('has minimum touch target size', () => {
    render(<IconButton icon="bell" aria-label="Test" />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('min-h-[40px]', 'min-w-[40px]');
  });
});