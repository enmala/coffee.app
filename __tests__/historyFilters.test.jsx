import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HistoryTab from '../src/components/tabs/HistoryTab';
import {
  getMonthKey,
  formatMonthLabel,
  extractHistoryFilterOptions,
  filterHistoryEntries,
  computeHistorySummary,
  groupHistoryByMonth,
  getRatingFilterLabel
} from '../src/utils/historyUtils';

const sampleHistory = [
  {
    id: 'h1',
    recipeId: 'r1',
    recipeName: 'V60 Mañana',
    method: 'V60',
    date: '2026-12-18T09:00:00.000Z',
    coffee_g: 15,
    water_g: 250,
    grind_size: 'Media',
    bean_name: 'Etiopía Yirgacheffe',
    rating: 5,
    descriptors: ['Floral', 'Dulce'],
    notes: 'Taza muy limpia'
  },
  {
    id: 'h2',
    recipeId: 'r2',
    recipeName: 'Aeropress Tarde',
    method: 'Aeropress',
    date: '2026-12-10T16:30:00.000Z',
    coffee_g: 14,
    water_g: 210,
    grind_size: 'Fina',
    bean_name: 'Colombia Huila',
    rating: 0,
    descriptors: [],
    notes: ''
  },
  {
    id: 'h3',
    recipeId: 'r1',
    recipeName: 'V60 Clásico',
    method: 'V60',
    date: '2026-11-22T08:15:00.000Z',
    coffee_g: 16,
    water_g: 260,
    grind_size: 'Media',
    bean_name: 'Etiopía Yirgacheffe',
    rating: 3,
    descriptors: ['Ácido'],
    notes: 'Faltó un poco de temperatura'
  },
  {
    id: 'h4',
    recipeId: 'r3',
    recipeName: 'Chemex Domingo',
    method: 'Chemex',
    date: '2026-10-05T10:00:00.000Z',
    coffee_g: 30,
    water_g: 500,
    grind_size: 'Media-gruesa',
    bean_name: 'Brasil Mogiana',
    rating: 2,
    descriptors: ['Amargo'],
    notes: 'Moler más grueso'
  }
];

const renderHistoryTab = (history = sampleHistory) => {
  const props = {
    history,
    autoLogEnabled: true,
    setAutoLogEnabled: vi.fn(),
    onClearHistory: vi.fn(),
    editingHistoryId: null,
    setEditingHistoryId: vi.fn(),
    editingHistoryNotes: '',
    setEditingHistoryNotes: vi.fn(),
    editingHistoryRating: 0,
    setEditingHistoryRating: vi.fn(),
    editingHistoryDescriptors: [],
    setEditingHistoryDescriptors: vi.fn(),
    onStartEditHistory: vi.fn(),
    onDeleteHistoryEntry: vi.fn(),
    onUpdateHistoryEntry: vi.fn(),
    safeBack: vi.fn()
  };
  render(<HistoryTab {...props} />);
  return props;
};

describe('historyUtils', () => {
  test('getMonthKey handles valid and invalid dates', () => {
    expect(getMonthKey('2026-12-18T09:00:00.000Z')).toBe('2026-12');
    expect(getMonthKey('2026-01-05T12:00:00.000Z')).toBe('2026-01');
    expect(getMonthKey('not-a-date')).toBe('unknown');
    expect(getMonthKey('')).toBe('unknown');
  });

  test('formatMonthLabel formats Spanish month labels and falls back safely', () => {
    expect(formatMonthLabel('2026-12')).toMatch(/Diciembre.*2026/i);
    expect(formatMonthLabel('unknown')).toBe('Sin fecha');
    expect(formatMonthLabel('invalid')).toBe('Sin fecha');
    expect(formatMonthLabel('2026-13')).toBe('Sin fecha');
  });

  test('extractHistoryFilterOptions returns sorted unique values', () => {
    const options = extractHistoryFilterOptions(sampleHistory);
    expect(options.beans).toEqual(['Brasil Mogiana', 'Colombia Huila', 'Etiopía Yirgacheffe']);
    expect(options.methods).toEqual(['Aeropress', 'Chemex', 'V60']);
    expect(options.descriptors).toEqual(['Ácido', 'Amargo', 'Dulce', 'Floral']);
  });

  test('filterHistoryEntries filters by query, bean, method, rating, and descriptor', () => {
    expect(filterHistoryEntries(sampleHistory, { query: 'limpia' }).map((e) => e.id)).toEqual(['h1']);
    expect(filterHistoryEntries(sampleHistory, { bean: 'Etiopía Yirgacheffe' }).map((e) => e.id)).toEqual(['h1', 'h3']);
    expect(filterHistoryEntries(sampleHistory, { method: 'Chemex' }).map((e) => e.id)).toEqual(['h4']);
    expect(filterHistoryEntries(sampleHistory, { rating: 'unrated' }).map((e) => e.id)).toEqual(['h2']);
    expect(filterHistoryEntries(sampleHistory, { rating: '4+' }).map((e) => e.id)).toEqual(['h1']);
    expect(filterHistoryEntries(sampleHistory, { rating: '3' }).map((e) => e.id)).toEqual(['h3']);
    expect(filterHistoryEntries(sampleHistory, { rating: '1-2' }).map((e) => e.id)).toEqual(['h4']);
    expect(filterHistoryEntries(sampleHistory, { descriptor: 'Floral' }).map((e) => e.id)).toEqual(['h1']);
    expect(filterHistoryEntries(sampleHistory, { descriptor: 'Inexistente' })).toEqual([]);
  });

  test('computeHistorySummary calculates totals, average rating, and top method', () => {
    const summary = computeHistorySummary(sampleHistory);
    expect(summary).toEqual({
      total: 4,
      ratedCount: 3,
      averageRating: 3.3,
      topMethod: 'V60'
    });

    expect(computeHistorySummary([sampleHistory[1]])).toEqual({
      total: 1,
      ratedCount: 0,
      averageRating: null,
      topMethod: 'Aeropress'
    });
  });

  test('groupHistoryByMonth groups descending and puts unknown dates last', () => {
    const groups = groupHistoryByMonth([
      ...sampleHistory,
      { id: 'h-bad', recipeName: 'Sin fecha', method: 'V60', date: 'invalid', coffee_g: 15, water_g: 250 }
    ]);
    expect(groups.map((g) => g.key)).toEqual(['2026-12', '2026-11', '2026-10', 'unknown']);
    expect(groups[0].entries.map((e) => e.id)).toEqual(['h1', 'h2']);
    expect(groups[0].count).toBe(2);
    expect(groups[0].averageRating).toBe(5);
  });

  test('getRatingFilterLabel maps known values and falls back to raw value', () => {
    expect(getRatingFilterLabel('unrated')).toBe('Sin catación');
    expect(getRatingFilterLabel('4+')).toBe('4–5 ★');
    expect(getRatingFilterLabel('custom')).toBe('custom');
  });
});

describe('HistoryTab grouping, filtering, and summary', () => {
  test('expands only the most recent month by default and toggles older months on click', () => {
    renderHistoryTab();

    // December (newest) is expanded
    expect(screen.getByText('V60 Mañana')).toBeInTheDocument();
    expect(screen.getByText('Aeropress Tarde')).toBeInTheDocument();
    // November and October are collapsed
    expect(screen.queryByText('V60 Clásico')).not.toBeInTheDocument();
    expect(screen.queryByText('Chemex Domingo')).not.toBeInTheDocument();

    const novButton = screen.getByRole('button', { name: /Noviembre.*2026/i });
    expect(novButton).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(novButton);
    expect(novButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('V60 Clásico')).toBeInTheDocument();
  });

  test('shows contextual summary for visible entries', () => {
    renderHistoryTab();

    const summary = screen.getByTestId('history-summary');
    expect(summary).toHaveTextContent('4 preparaciones');
    expect(summary).toHaveTextContent('★ 3.3 promedio');
    expect(summary).toHaveTextContent('Más usado: V60');
  });

  test('filters by search query and auto-expands matching older months', () => {
    renderHistoryTab();

    const searchInput = screen.getByLabelText('Buscar en el historial');
    fireEvent.change(searchInput, { target: { value: 'grueso' } });

    expect(screen.getByText('Chemex Domingo')).toBeInTheDocument();
    expect(screen.queryByText('V60 Mañana')).not.toBeInTheDocument();
    expect(screen.getByTestId('history-summary')).toHaveTextContent('1 preparación');

    fireEvent.click(screen.getByLabelText('Limpiar búsqueda'));
    expect(screen.getByText('V60 Mañana')).toBeInTheDocument();
  });

  test('filters via collapsible filter panel, shows active chips, and clears all', () => {
    renderHistoryTab();

    fireEvent.click(screen.getByRole('button', { name: /Filtros/i }));
    fireEvent.change(screen.getByLabelText('Filtrar por grano'), { target: { value: 'Etiopía Yirgacheffe' } });
    fireEvent.change(screen.getByLabelText('Filtrar por método'), { target: { value: 'V60' } });
    fireEvent.change(screen.getByLabelText('Filtrar por puntuación'), { target: { value: '4+' } });
    fireEvent.change(screen.getByLabelText('Filtrar por descriptor'), { target: { value: 'Floral' } });

    expect(screen.getByText('V60 Mañana')).toBeInTheDocument();
    expect(screen.queryByText('V60 Clásico')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Grano: Etiopía Yirgacheffe/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Método: V60/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Puntuación: 4–5 ★/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Descriptor: Floral/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getByTestId('history-summary')).toHaveTextContent('4 preparaciones');
  });

  test('shows empty filtered state when no entries match and allows resetting', () => {
    renderHistoryTab();

    fireEvent.change(screen.getByLabelText('Buscar en el historial'), { target: { value: 'geisha inexistente' } });
    expect(screen.getByText('No se encontraron preparaciones con los filtros actuales.')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Limpiar filtros' })[0]);
    expect(screen.getByText('V60 Mañana')).toBeInTheDocument();
  });
});
