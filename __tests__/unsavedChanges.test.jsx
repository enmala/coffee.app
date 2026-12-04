import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from '../src/App';

describe('Indicador de cambios sin guardar', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.alert = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('recipe form hides the badge when untouched and shows it after editing', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();

    const nameInput = screen.getByPlaceholderText('Ej: Mi V60 Balanceado');
    fireEvent.change(nameInput, { target: { value: 'V60 de prueba' } });
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument();

    // Al revertir el cambio, el indicador desaparece
    fireEvent.change(nameInput, { target: { value: '' } });
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();
  });

  test('clean recipe form cancels directly without confirmation', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(screen.queryByText('Nueva Receta')).not.toBeInTheDocument();
  });

  test('dirty recipe form requires confirmation before discarding', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.change(screen.getByPlaceholderText('Ej: Mi V60 Balanceado'), { target: { value: 'Receta sucia' } });

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();
    expect(screen.getByText(/perderás las modificaciones realizadas/i)).toBeInTheDocument();

    // "Seguir editando" mantiene el formulario abierto
    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(screen.getByText('Nueva Receta')).toBeInTheDocument();

    // Confirmar el descarte cierra el formulario
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
    expect(screen.queryByText('Nueva Receta')).not.toBeInTheDocument();
  });

  test('editing an existing recipe flags unsaved changes only after a modification', () => {
    render(<App />);

    const recipeCard = screen.getByText('Método 4:6 (Tetsu Kasuya)').closest('.group');
    fireEvent.click(recipeCard.querySelector('button[title="Más opciones"]'));
    fireEvent.click(screen.getByText(/^Editar$/));

    expect(screen.getByText('Editar Receta')).toBeInTheDocument();
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Ej: Mi V60 Balanceado'), { target: { value: 'Renombrada' } });
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument();
  });

  test('a duplicated recipe starts clean because the copy is the new baseline', () => {
    render(<App />);

    const recipeCard = screen.getByText('Aeropress Tradicional').closest('.group');
    fireEvent.click(recipeCard.querySelector('button[title="Más opciones"]'));
    fireEvent.click(screen.getByText('Duplicar'));

    expect(screen.getByPlaceholderText('Ej: Mi V60 Balanceado')).toHaveValue('Aeropress Tradicional (Copia)');
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
  });

  test('adding a step marks the recipe form as dirty', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.click(screen.getByText('+ Agregar Paso'));
    fireEvent.change(screen.getByPlaceholderText('Título del paso'), { target: { value: 'Preinfusión' } });
    fireEvent.click(screen.getByText('+ Agregar Paso a la lista'));

    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument();
  });

  test('browser back gesture is blocked while the recipe form is dirty', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.change(screen.getByPlaceholderText('Ej: Mi V60 Balanceado'), { target: { value: 'No perder esto' } });

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'main' } }));
    });

    // El formulario sigue abierto y se pide confirmación
    expect(screen.getByText('Nueva Receta')).toBeInTheDocument();
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(screen.getByText('Nueva Receta')).toBeInTheDocument();

    // Un segundo gesto de retroceso vuelve a bloquearse
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'main' } }));
    });
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();

    // Al confirmar, el formulario se cierra definitivamente
    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
    expect(screen.queryByText('Nueva Receta')).not.toBeInTheDocument();
  });

  test('browser back gesture is not blocked when the recipe form is clean', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'main' } }));
    });

    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(screen.queryByText('Nueva Receta')).not.toBeInTheDocument();
  });

  test('bean form shows the dirty badge and confirms discard via close button and Cancelar', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Granos/ }));
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Nombre del Grano*'), { target: { value: 'Grano sin guardar' } });
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument();

    // El botón de cierre (×) también pide confirmación
    fireEvent.click(screen.getByTitle('Cerrar'));
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(screen.getByText('Nuevo Grano de Café')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
    expect(screen.queryByText('Nuevo Grano de Café')).not.toBeInTheDocument();
  });

  test('browser back gesture is blocked while the bean form is dirty', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Granos/ }));
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    fireEvent.change(screen.getByLabelText('Nombre del Grano*'), { target: { value: 'Grano protegido' } });

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'main' } }));
    });

    expect(screen.getByText('Nuevo Grano de Café')).toBeInTheDocument();
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
    expect(screen.queryByText('Nuevo Grano de Café')).not.toBeInTheDocument();
  });

  test('saving a bean form closes it without discard confirmation', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Granos/ }));
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    fireEvent.change(screen.getByLabelText('Nombre del Grano*'), { target: { value: 'Grano guardado' } });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Grano' }));
    fireEvent.click(screen.getByRole('button', { name: /aceptar/i }));

    expect(screen.queryByText('Nuevo Grano de Café')).not.toBeInTheDocument();
    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('coffee_beans_v1'))[0].name).toBe('Grano guardado');
  });
});

describe('Borradores pendientes en el editor de pasos y notas de cata', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.alert = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('a pending step draft marks the recipe form as dirty', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.click(screen.getByText('+ Agregar Paso'));

    // Sin tocar el borrador no hay cambios
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Título del paso'), { target: { value: 'Borrador pendiente' } });
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument();
  });

  test('cancelling the step editor with a pending draft requires confirmation', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.click(screen.getByText('+ Agregar Paso'));
    fireEvent.change(screen.getByPlaceholderText('Título del paso'), { target: { value: 'Borrador pendiente' } });

    fireEvent.click(screen.getByText('Cancelar edición'));
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();
    expect(screen.getByText(/perderás las modificaciones realizadas/i)).toBeInTheDocument();

    // Seguir editando conserva el borrador y el modal de paso
    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(screen.getByText('Cancelar edición')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Título del paso')).toHaveValue('Borrador pendiente');

    // Al confirmar, el modal de paso se cierra y el formulario de receta sigue abierto
    fireEvent.click(screen.getByText('Cancelar edición'));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
    expect(screen.queryByText('Cancelar edición')).not.toBeInTheDocument();
    expect(screen.getByText('Nueva Receta')).toBeInTheDocument();
  });

  test('cancelling the step editor with a clean draft closes it directly', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.click(screen.getByText('+ Agregar Paso'));

    fireEvent.click(screen.getByText('Cancelar edición'));
    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(screen.queryByText('Cancelar edición')).not.toBeInTheDocument();
    expect(screen.getByText('Nueva Receta')).toBeInTheDocument();
  });

  test('browser back from the step editor is blocked while a draft is pending', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.click(screen.getByText('+ Agregar Paso'));
    fireEvent.change(screen.getByPlaceholderText('Título del paso'), { target: { value: 'Borrador protegido' } });

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'edit-recipe' } }));
    });

    // El modal de paso sigue abierto y se pide confirmación
    expect(screen.getByText('Cancelar edición')).toBeInTheDocument();
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();

    // "Seguir editando" mantiene el borrador intacto
    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.getByPlaceholderText('Título del paso')).toHaveValue('Borrador protegido');

    // Al confirmar, el modal de paso se cierra y el formulario de receta permanece
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'edit-recipe' } }));
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
    expect(screen.queryByText('Cancelar edición')).not.toBeInTheDocument();
    expect(screen.getByText('Nueva Receta')).toBeInTheDocument();
  });

  test('browser back from the step editor with a clean draft closes the modal and keeps the recipe form', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.click(screen.getByText('+ Agregar Paso'));

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'edit-recipe' } }));
    });

    // Sin borrador pendiente la navegación continúa: el modal de paso se cierra
    // y el formulario de receta sigue abierto (sin modal huérfano)
    expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();
    expect(screen.queryByText('Cancelar edición')).not.toBeInTheDocument();
    expect(screen.getByText('Nueva Receta')).toBeInTheDocument();

    // Un retroceso adicional cierra también el formulario limpio
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'main' } }));
    });
    expect(screen.queryByText('Nueva Receta')).not.toBeInTheDocument();
  });

  test('step editor modal does not stay orphaned when leaving to main via history', () => {
    render(<App />);

    fireEvent.click(screen.getByText('+ Nueva Receta'));
    fireEvent.click(screen.getByText('+ Agregar Paso'));

    // Salto directo del editor de pasos a la vista principal
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'main' } }));
    });

    expect(screen.queryByText('Cancelar edición')).not.toBeInTheDocument();
    expect(screen.queryByText('Nueva Receta')).not.toBeInTheDocument();
  });

  const withRealHistoryStack = (runTest) => {
    const stack = [{ view: 'main' }];
    let currentIndex = 0;

    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;
    const originalBack = window.history.back;
    const stateDescriptor = Object.getOwnPropertyDescriptor(window.history, 'state');

    Object.defineProperty(window.history, 'state', {
      configurable: true,
      get: () => stack[currentIndex]
    });

    window.history.pushState = vi.fn((state) => {
      stack.splice(currentIndex + 1, stack.length - currentIndex - 1, state);
      currentIndex = stack.length - 1;
    });

    window.history.replaceState = vi.fn((state) => {
      stack[currentIndex] = state;
    });

    const backSpy = vi.fn(() => {
      if (currentIndex > 0) {
        currentIndex -= 1;
        window.dispatchEvent(new PopStateEvent('popstate', { state: stack[currentIndex] }));
      }
    });
    window.history.back = backSpy;

    try {
      runTest({
        backSpy,
        jumpToMain: () => {
          currentIndex = 0;
          window.dispatchEvent(new PopStateEvent('popstate', { state: stack[0] }));
        }
      });
    } finally {
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
      window.history.back = originalBack;
      if (stateDescriptor) {
        Object.defineProperty(window.history, 'state', stateDescriptor);
      } else {
        delete window.history.state;
      }
    }
  };

  test('dirty step editor blocks jumping directly to main via history and only discards the step', () => {
    withRealHistoryStack(({ backSpy, jumpToMain }) => {
      render(<App />);

      fireEvent.click(screen.getByText('+ Nueva Receta'));
      fireEvent.click(screen.getByText('+ Agregar Paso'));
      fireEvent.change(screen.getByPlaceholderText('Título del paso'), { target: { value: 'Borrador protegido' } });

      // Simular salto directo en el historial desde step-editor hasta main
      act(() => {
        jumpToMain();
      });

      expect(screen.getByText('Descartar cambios')).toBeInTheDocument();
      expect(screen.getByText(/en este paso/i)).toBeInTheDocument();
      expect(screen.getByText('Cancelar edición')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
      expect(backSpy).not.toHaveBeenCalled();
      expect(window.history.state).toEqual(expect.objectContaining({ view: 'edit-recipe' }));
      expect(screen.queryByText('Cancelar edición')).not.toBeInTheDocument();
      expect(screen.getByText('Nueva Receta')).toBeInTheDocument();

      // Un retroceso real desde edit-recipe ahora vuelve a main y cierra el formulario limpio
      act(() => {
        window.history.back();
      });
      expect(screen.queryByText('Nueva Receta')).not.toBeInTheDocument();
    });
  });

  test('saving step after continuing from blocked popstate to main replaces history with edit-recipe', () => {
    withRealHistoryStack(({ backSpy, jumpToMain }) => {
      render(<App />);

      fireEvent.click(screen.getByText('+ Nueva Receta'));
      fireEvent.click(screen.getByText('+ Agregar Paso'));
      fireEvent.change(screen.getByPlaceholderText('Título del paso'), { target: { value: 'Paso recuperado' } });

      act(() => {
        jumpToMain();
      });

      expect(screen.getByText('Descartar cambios')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
      expect(screen.queryByText('Descartar cambios')).not.toBeInTheDocument();

      // Guardar el paso debe cerrar el editor reemplazando step-editor por edit-recipe sin llamar a back()
      fireEvent.click(screen.getByText('+ Agregar Paso a la lista'));
      expect(backSpy).not.toHaveBeenCalled();
      expect(window.history.state).toEqual(expect.objectContaining({ view: 'edit-recipe' }));
      expect(screen.queryByText('Cancelar edición')).not.toBeInTheDocument();
      expect(screen.getByText('Nueva Receta')).toBeInTheDocument();
      expect(screen.getByText(/Paso recuperado/)).toBeInTheDocument();
    });
  });

  test('a typed but unsubmitted tasting note marks the bean form as dirty', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Granos/ }));
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Agregar nota personalizada...'), { target: { value: 'Vainilla' } });
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument();

    // Un texto solo con espacios no cuenta como cambio
    fireEvent.change(screen.getByPlaceholderText('Agregar nota personalizada...'), { target: { value: '   ' } });
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();
  });

  test('cancelling the bean form with a pending tasting note requires confirmation', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Granos/ }));
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    fireEvent.change(screen.getByPlaceholderText('Agregar nota personalizada...'), { target: { value: 'Vainilla' } });

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
    expect(screen.queryByText('Nuevo Grano de Café')).not.toBeInTheDocument();
  });

  test('browser back is blocked by a pending tasting note in the bean form', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Granos/ }));
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    fireEvent.change(screen.getByPlaceholderText('Agregar nota personalizada...'), { target: { value: 'Vainilla' } });

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { view: 'main' } }));
    });

    expect(screen.getByText('Nuevo Grano de Café')).toBeInTheDocument();
    expect(screen.getByText('Descartar cambios')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));
    expect(screen.queryByText('Nuevo Grano de Café')).not.toBeInTheDocument();
  });

  test('a discarded pending tasting note does not contaminate the next bean form', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Granos/ }));
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    fireEvent.change(screen.getByPlaceholderText('Agregar nota personalizada...'), { target: { value: 'Vainilla' } });

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, descartar' }));

    // Reabrir el formulario: sin texto pendiente ni estado sucio heredado
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    expect(screen.getByPlaceholderText('Agregar nota personalizada...')).toHaveValue('');
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();
  });

  test('saving a bean form consumes the pending tasting note and leaves a clean next form', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Granos/ }));
    fireEvent.click(screen.getByText('+ Agregar Grano'));
    fireEvent.change(screen.getByLabelText('Nombre del Grano*'), { target: { value: 'Grano con nota' } });
    fireEvent.change(screen.getByPlaceholderText('Agregar nota personalizada...'), { target: { value: 'Vainilla' } });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Grano' }));
    fireEvent.click(screen.getByRole('button', { name: /aceptar/i }));

    // La nota pendiente se incorpora al grano guardado
    const savedBeans = JSON.parse(localStorage.getItem('coffee_beans_v1'));
    expect(savedBeans[0].tasting_notes).toContain('Vainilla');

    // Reabrir en edición: sin badge ni texto pendiente residual
    fireEvent.click(screen.getAllByTitle('Más opciones')[0]);
    fireEvent.click(screen.getByTitle('Editar grano'));
    expect(screen.getByPlaceholderText('Agregar nota personalizada...')).toHaveValue('');
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument();
  });
});