import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SegmentedControl, SegmentedControlWithSelect } from '@/components/ui/SegmentedControl';

const mockOptions = [
  { value: '3', label: '3 months', disabled: false },
  { value: '6', label: '6 months', disabled: false },
  { value: '12', label: '12 months', disabled: false },
];

describe('SegmentedControl', () => {
  it('renders all options', () => {
    render(<SegmentedControl options={mockOptions} value="6" onChange={vi.fn()} />);

    expect(screen.getByRole('radio', { name: /3 months/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /6 months/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /12 months/i })).toBeInTheDocument();
  });

  it('shows active state correctly', () => {
    render(<SegmentedControl options={mockOptions} value="6" onChange={vi.fn()} />);

    const activeOption = screen.getByRole('radio', { name: /6 months/i });
    expect(activeOption).toHaveAttribute('aria-checked', 'true');
    expect(activeOption).toHaveClass('active');

    const inactiveOption = screen.getByRole('radio', { name: /3 months/i });
    expect(inactiveOption).toHaveAttribute('aria-checked', 'false');
    expect(inactiveOption).not.toHaveClass('active');
  });

  it('calls onChange when option clicked', () => {
    const handleChange = vi.fn();
    render(<SegmentedControl options={mockOptions} value="3" onChange={handleChange} />);

    fireEvent.click(screen.getByRole('radio', { name: /12 months/i }));
    expect(handleChange).toHaveBeenCalledWith('12');
  });

  it('does not call onChange for disabled option', () => {
    const handleChange = vi.fn();
    const optionsWithDisabled = [
      { value: '3', label: '3 months', disabled: true },
      { value: '6', label: '6 months', disabled: false },
    ];
    render(<SegmentedControl options={optionsWithDisabled} value="6" onChange={handleChange} />);

    fireEvent.click(screen.getByRole('radio', { name: /3 months/i }));
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('handles keyboard navigation', () => {
    const handleChange = vi.fn();
    render(<SegmentedControl options={mockOptions} value="3" onChange={handleChange} />);

    const firstOption = screen.getByRole('radio', { name: /3 months/i });
    firstOption.focus();

    // Right arrow should move to next
    fireEvent.keyDown(firstOption, { key: 'ArrowRight' });
    expect(handleChange).toHaveBeenCalledWith('6');

    // Left arrow should move to previous
    const secondOption = screen.getByRole('radio', { name: /6 months/i });
    secondOption.focus();
    fireEvent.keyDown(secondOption, { key: 'ArrowLeft' });
    expect(handleChange).toHaveBeenCalledWith('3');
  });

  it('handles Home and End keys', () => {
    const handleChange = vi.fn();
    render(<SegmentedControl options={mockOptions} value="6" onChange={handleChange} />);

    const middleOption = screen.getByRole('radio', { name: /6 months/i });
    middleOption.focus();

    fireEvent.keyDown(middleOption, { key: 'Home' });
    expect(handleChange).toHaveBeenCalledWith('3');

    fireEvent.keyDown(middleOption, { key: 'End' });
    expect(handleChange).toHaveBeenCalledWith('12');
  });

  it('applies custom className', () => {
    render(<SegmentedControl options={mockOptions} value="6" onChange={vi.fn()} className="custom-class" />);
    expect(screen.getByRole('group')).toHaveClass('custom-class');
  });

  it('applies aria-label', () => {
    render(<SegmentedControl options={mockOptions} value="6" onChange={vi.fn()} ariaLabel="Select range" />);
    expect(screen.getByRole('group')).toHaveAttribute('aria-label', 'Select range');
  });
});

describe('SegmentedControlWithSelect', () => {
  const mockOptionsWithSelect = [
    { value: '3', label: '3 months', selectOptions: [{ value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }] },
    { value: '6', label: '6 months', selectOptions: [{ value: 'monthly', label: 'Monthly' }] },
    { value: '12', label: '12 months' },
  ];

  it('renders select when active option has selectOptions', () => {
    render(<SegmentedControlWithSelect options={mockOptionsWithSelect} value="3" onChange={vi.fn()} selectValue="weekly" onSelectChange={vi.fn()} />);

    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('does not render select when active option has no selectOptions', () => {
    render(<SegmentedControlWithSelect options={mockOptionsWithSelect} value="12" onChange={vi.fn()} />);

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });
});