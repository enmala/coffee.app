import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../src/App';

const seedHistory = (entries) => {
  localStorage.setItem('coffee_history_v1', JSON.stringify(entries));
};

const buildEntry = (id, index) => ({
  id,
  recipeId: 'aeropress-standard',
  recipeName: `Preparación ${index}`,
  method: 'Aeropress',
  date: new Date().toISOString(),
  coffee_g: 15,
  water_g: 220,
  grind_size: 'Fine'
});

describe('Diferenciación visual del tab de Historial', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.alert = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('active history tab uses an indigo accent distinct from the amber catalog tabs', () => {
    render(<App />);

    const historyTab = screen.getByTitle('Historial de preparaciones');
    fireEvent.click(historyTab);

    expect(historyTab.className).toMatch(/indigo/);
    expect(historyTab.className).not.toMatch(/amber/);

    // Las pestañas de catálogo mantienen el acento ámbar al activarse
    fireEvent.click(screen.getByRole('button', { name: /Recetas/ }));
    const recipesTab = screen.getByRole('button', { name: /Recetas/ });
    expect(recipesTab.className).toMatch(/amber/);
  });

  test('history tab shows a compact count badge when there are entries', () => {
    seedHistory([buildEntry('h1', 1), buildEntry('h2', 2), buildEntry('h3', 3)]);
    render(<App />);

    const historyTab = screen.getByTitle('Historial de preparaciones (3 registros)');
    expect(historyTab).toHaveTextContent('Historial');
    expect(historyTab).toHaveTextContent('3');

    // El badge no interfiere con la navegación
    fireEvent.click(historyTab);
    expect(screen.getByRole('heading', { name: 'Historial' })).toBeInTheDocument();
    expect(screen.getByText('Preparación 1')).toBeInTheDocument();
  });

  test('history tab hides the count badge when the history is empty', () => {
    render(<App />);

    const historyTab = screen.getByTitle('Historial de preparaciones');
    expect(historyTab).toHaveTextContent('Historial');
    expect(historyTab).not.toHaveTextContent(/\d/);

    fireEvent.click(historyTab);
    expect(screen.getByText(/No tienes preparaciones registradas aún/i)).toBeInTheDocument();
  });

  test('history tab caps the counter at 99+ for large histories', () => {
    seedHistory(Array.from({ length: 120 }, (_, i) => buildEntry(`h${i}`, i)));
    render(<App />);

    const historyTab = screen.getByTitle('Historial de preparaciones (120 registros)');
    expect(historyTab).toHaveTextContent('99+');
  });

  test('a visual separator isolates the history tab from the catalog tabs', () => {
    render(<App />);

    const historyTab = screen.getByTitle('Historial de preparaciones');
    const separator = historyTab.previousElementSibling;

    expect(separator).not.toBeNull();
    expect(separator).toHaveAttribute('aria-hidden', 'true');
    expect(separator.className).toMatch(/w-px/);
  });

  test('history entries render with rating and flavor descriptors', () => {
    localStorage.setItem('coffee_history_v1', JSON.stringify([
      {
        ...buildEntry('h-rich', 1),
        rating: 4,
        descriptors: ['Dulce', 'Afrutado'],
        notes: 'Muy balanceada'
      }
    ]));
    render(<App />);

    fireEvent.click(screen.getByTitle('Historial de preparaciones (1 registros)'));
    expect(screen.getByText('★★★★☆')).toBeInTheDocument();
    expect(screen.getByText('Dulce')).toBeInTheDocument();
    expect(screen.getByText('Afrutado')).toBeInTheDocument();
    expect(screen.getByText(/"Muy balanceada"/)).toBeInTheDocument();
  });
});