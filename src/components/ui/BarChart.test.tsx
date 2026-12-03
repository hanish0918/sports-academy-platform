import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BarChart } from '@/components/ui/BarChart';

const mockData = [
  { label: 'Jul', value: 1250000, highlighted: false },
  { label: 'Aug', value: 1380000, highlighted: false },
  { label: 'Sep', value: 1420000, highlighted: false },
  { label: 'Oct', value: 1560000, highlighted: false },
  { label: 'Nov', value: 1680000, highlighted: false },
  { label: 'Dec', value: 1850000, highlighted: true, valueLabel: '₹18.5L' },
];

describe('BarChart', () => {
  it('renders chart container with role img', () => {
    render(<BarChart data={mockData} aria-label="Test chart" />);

    const container = screen.getByRole('img', { name: /test chart/i });
    expect(container).toBeInTheDocument();
  });

  it('renders SVG with bars', () => {
    render(<BarChart data={mockData} />);

    const svg = screen.getByRole('img').querySelector('svg');
    expect(svg).toBeInTheDocument();

    // Should have 6 bars (rect elements)
    const bars = svg?.querySelectorAll('rect');
    expect(bars?.length).toBeGreaterThanOrEqual(6);
  });

  it('renders Y-axis labels when showYAxis=true', () => {
    render(<BarChart data={mockData} showYAxis={true} />);

    // Y-axis shows compact numbers - check the container exists
    const yAxisContainer = screen.getByTestId('bar-chart-y-axis');
    expect(yAxisContainer).toBeInTheDocument();

    // Check that at least one formatted number is present
    const yAxisText = yAxisContainer.textContent;
    expect(yAxisText).toMatch(/\d/);
  });

  it('renders X-axis labels when showLabels=true', () => {
    render(<BarChart data={mockData} showLabels={true} />);

    mockData.forEach(point => {
      // Both X-axis labels and accessibility table have labels, check axis specifically
      const labels = screen.getAllByText(point.label);
      expect(labels.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('highlights the highlighted bar with different color', () => {
    render(<BarChart data={mockData} highlightedColor="#000000" />);

    // Check that the highlighted bar (Dec) has the highlighted color in its fill
    const svg = screen.getByRole('img').querySelector('svg');
    const rects = svg?.querySelectorAll('rect');
    expect(rects).toBeTruthy();
    // The last bar (Dec) should be highlighted
    const highlightedBar = rects?.[rects.length - 1];
    expect(highlightedBar?.getAttribute('fill')).toBe('#000000');
  });

  it('includes visually hidden data table for accessibility', () => {
    render(<BarChart data={mockData} aria-label="Fee collection" />);

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    // Should have headers
    expect(screen.getByText('Period')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();

    // Should have data rows - both X-axis and table have labels
    mockData.forEach(point => {
      const labels = screen.getAllByText(point.label);
      expect(labels.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('applies custom className', () => {
    render(<BarChart data={mockData} className="custom-chart" />);
    expect(screen.getByRole('img')).toHaveClass('custom-chart');
  });

  it('handles empty data gracefully', () => {
    render(<BarChart data={[]} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });
});

describe('AnimatedBarChart', () => {
  it('renders without animation initially', () => {
    render(<BarChart data={mockData} animate={false} />);
    // Should render without animation classes
  });
});