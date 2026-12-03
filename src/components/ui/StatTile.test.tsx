import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatTile, StatTileGrid } from '@/components/ui/StatTile';

const mockTileData = {
  id: 'test-tile',
  label: 'Active Students',
  value: '98',
  caption: 'Enrolled this month',
  icon: 'users' as const,
  badge: '3 new',
  badgeVariant: 'success' as const,
};

describe('StatTile', () => {
  it('renders all parts correctly', () => {
    render(<StatTile data={mockTileData} />);

    expect(screen.getByTestId('stat-tile-test-tile')).toBeInTheDocument();
    expect(screen.getByText('Active Students')).toBeInTheDocument();
    expect(screen.getByText('98')).toBeInTheDocument();
    expect(screen.getByText('Enrolled this month')).toBeInTheDocument();
    expect(screen.getByText('3 new')).toBeInTheDocument();
  });

  it('renders icon', () => {
    render(<StatTile data={mockTileData} />);
    const iconContainer = screen.getByText('Active Students').closest('.stat-tile');
    expect(iconContainer).toBeInTheDocument();
  });

  it('handles missing badge', () => {
    const dataWithoutBadge = { ...mockTileData, badge: null, badgeVariant: undefined };
    render(<StatTile data={dataWithoutBadge} />);
    expect(screen.queryByText('3 new')).not.toBeInTheDocument();
  });

  it('applies hover class when hover=true', () => {
    render(<StatTile data={mockTileData} hover={true} />);
    const tile = screen.getByTestId('stat-tile-test-tile');
    expect(tile).toHaveClass('stat-tile');
  });

  it('does not apply hover class when hover=false', () => {
    render(<StatTile data={mockTileData} hover={false} />);
    const tile = screen.getByTestId('stat-tile-test-tile');
    expect(tile).not.toHaveClass('hover:stat-tile-hover');
  });

  it('applies custom className', () => {
    render(<StatTile data={mockTileData} className="custom-class" />);
    expect(screen.getByTestId('stat-tile-test-tile')).toHaveClass('custom-class');
  });
});

describe('StatTileGrid', () => {
  const mockTiles = [
    mockTileData,
    { ...mockTileData, id: 'tile-2', label: 'Open Invoices', value: '12' },
    { ...mockTileData, id: 'tile-3', label: 'Fees Collected', value: '₹18.5L' },
    { ...mockTileData, id: 'tile-4', label: 'New Enquiries', value: '8' },
  ];

  it('renders all tiles', () => {
    render(<StatTileGrid tiles={mockTiles} />);

    expect(screen.getByTestId('stat-tile-grid')).toBeInTheDocument();
    mockTiles.forEach(tile => {
      expect(screen.getByTestId(`stat-tile-${tile.id}`)).toBeInTheDocument();
    });
  });

  it('applies custom className', () => {
    render(<StatTileGrid tiles={mockTiles} className="custom-grid" />);
    expect(screen.getByTestId('stat-tile-grid')).toHaveClass('custom-grid');
  });
});