import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SearchField } from '@/components/ui/SearchField';

describe('SearchField', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders with placeholder and hint', () => {
    render(<SearchField placeholder="Search..." hint="⌘K" />);

    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
    expect(screen.getByText('⌘K')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('calls onChange for controlled component', () => {
    const onChange = vi.fn();
    render(<SearchField value="initial" onChange={onChange} />);

    const input = screen.getByRole('searchbox');
    expect(input).toHaveValue('initial');

    fireEvent.change(input, { target: { value: 'changed' } });
    expect(onChange).toHaveBeenCalledWith('changed');
  });

  it('clears on Escape key', () => {
    const onSearch = vi.fn();
    const onChange = vi.fn();
    // Use controlled component with value
    render(<SearchField onSearch={onSearch} value="test" onChange={onChange} />);

    const input = screen.getByRole('searchbox');
    fireEvent.keyDown(input, { key: 'Escape' });

    // For controlled component, onChange should be called with empty string
    expect(onChange).toHaveBeenCalledWith('');
    expect(onSearch).toHaveBeenCalledWith('');
  });

  it('focuses on Ctrl+K / Meta+K', () => {
    render(<SearchField />);

    const input = screen.getByRole('searchbox');
    fireEvent.keyDown(input, { key: 'k', ctrlKey: true });
    expect(input).toHaveFocus();

    fireEvent.keyDown(input, { key: 'k', metaKey: true });
    expect(input).toHaveFocus();
  });

  it('shows clear button when value exists', () => {
    render(<SearchField value="test" onChange={vi.fn()} />);

    const clearButton = screen.getByRole('button', { name: /clear search/i });
    expect(clearButton).toBeInTheDocument();
  });

  it('calls onChange and onSearch when clear button clicked (controlled)', () => {
    const onSearch = vi.fn();
    const onChange = vi.fn();
    render(<SearchField value="test" onSearch={onSearch} onChange={onChange} />);

    const clearButton = screen.getByRole('button', { name: /clear search/i });
    fireEvent.click(clearButton);

    expect(onChange).toHaveBeenCalledWith('');
    expect(onSearch).toHaveBeenCalledWith('');
  });

  it('applies autoFocus', () => {
    render(<SearchField autoFocus />);
    expect(screen.getByRole('searchbox')).toHaveFocus();
  });

  it('disables input when disabled prop passed', () => {
    render(<SearchField disabled />);
    expect(screen.getByRole('searchbox')).toBeDisabled();
  });

  it('applies custom className', () => {
    render(<SearchField className="custom-search" />);
    expect(screen.getByRole('searchbox').closest('div')).toHaveClass('custom-search');
  });

  it('does not call onSearch immediately due to debounce', () => {
    const onSearch = vi.fn();
    render(<SearchField onSearch={onSearch} debounceMs={250} />);

    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: 'test' } });

    // Should not call immediately due to debounce
    expect(onSearch).not.toHaveBeenCalled();
  });
});