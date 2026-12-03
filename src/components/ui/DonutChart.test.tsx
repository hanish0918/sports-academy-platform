import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DonutChart } from '@/components/ui/DonutChart';

const mockSegments = [
  { label: 'Cricket', value: 7200000, color: '#2F6FDE' },
  { label: 'Football', value: 4800000, color: '#F59E0B' },
  { label: 'Swimming', value: 3600000, color: '#22C55E' },
  { label: 'Basketball', value: 2400000, color: '#38BDF8' },
];

describe('DonutChart', () => {
  it('renders chart container with role img', () => {
    render(<DonutChart segments={mockSegments} aria-label="Collection by sport" />);

    const container = screen.getByRole('img', { name: /collection by sport/i });
    expect(container).toBeInTheDocument();
  });

  it('renders SVG with segments', () => {
    render(<DonutChart segments={mockSegments} />);

    const svg = screen.getByRole('img').querySelector('svg');
    expect(svg).toBeInTheDocument();

    // Should have 4 path elements for segments
    const paths = svg?.querySelectorAll('path');
    expect(paths?.length).toBeGreaterThanOrEqual(4);
  });

  it('renders center content with total', () => {
    render(<DonutChart segments={mockSegments} />);

    // Should show total in center - the center content is inside the SVG container
    const container = screen.getByRole('img');
    const centerText = container.querySelector('.absolute.inset-0.flex.items-center.justify-center');
    expect(centerText).toBeInTheDocument();
    expect(centerText?.textContent).toMatch(/Total Collection/);
    expect(centerText?.textContent).toMatch(/₹/);
  });

  it('renders legend when legend=true', () => {
    render(<DonutChart segments={mockSegments} legend={true} />);

    expect(screen.getByRole('list', { name: /chart legend/i })).toBeInTheDocument();

    mockSegments.forEach(segment => {
      // Both legend and accessibility table have the label, so use getAllByText
      const labels = screen.getAllByText(segment.label);
      expect(labels.length).toBeGreaterThanOrEqual(1);

      // Check value appears in legend
      const valueText = new RegExp(segment.value.toLocaleString('en-IN'));
      const values = screen.getAllByText(valueText);
      expect(values.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('does not render legend when legend=false', () => {
    render(<DonutChart segments={mockSegments} legend={false} />);

    expect(screen.queryByRole('list', { name: /chart legend/i })).not.toBeInTheDocument();
  });

  it('includes visually hidden data table for accessibility', () => {
    render(<DonutChart segments={mockSegments} aria-label="Collection by sport" />);

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    // Should have headers
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
    expect(screen.getByText('Percentage')).toBeInTheDocument();

    // Should have data rows - both legend and table have labels, check table specifically
    mockSegments.forEach(segment => {
      const labels = screen.getAllByText(segment.label);
      expect(labels.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('applies custom className', () => {
    render(<DonutChart segments={mockSegments} className="custom-donut" />);
    expect(screen.getByRole('img')).toHaveClass('custom-donut');
  });

  it('handles custom center content', () => {
    render(
      <DonutChart
        segments={mockSegments}
        centerContent={<span data-testid="custom-center">Custom</span>}
      />
    );

    expect(screen.getByTestId('custom-center')).toBeInTheDocument();
  });

  it('handles single segment', () => {
    render(<DonutChart segments={[{ label: 'Only', value: 100, color: '#000' }]} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });
});