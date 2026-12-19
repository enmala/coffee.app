import { useState, useMemo } from 'react';
import { getMethodIcon, COFFEE_DESCRIPTORS } from '../../utils/coffeeUtils';
import {
  RATING_FILTER_OPTIONS,
  extractHistoryFilterOptions,
  filterHistoryEntries,
  groupHistoryByMonth,
  computeHistorySummary,
  getRatingFilterLabel
} from '../../utils/historyUtils';
import {
  PencilIcon,
  TrashIcon,
  CoffeeBeanIcon,
  FunnelIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon
} from '../icons/SvgIcons';

export default function HistoryTab({
  history,
  autoLogEnabled,
  setAutoLogEnabled,
  onClearHistory,
  editingHistoryId,
  setEditingHistoryId,
  editingHistoryNotes,
  setEditingHistoryNotes,
  editingHistoryRating,
  setEditingHistoryRating,
  editingHistoryDescriptors,
  setEditingHistoryDescriptors,
  onStartEditHistory,
  onDeleteHistoryEntry,
  onUpdateHistoryEntry,
  safeBack
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [beanFilter, setBeanFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [descriptorFilter, setDescriptorFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedMonths, setExpandedMonths] = useState({});

  const filterOptions = useMemo(() => extractHistoryFilterOptions(history), [history]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (beanFilter !== 'all') count += 1;
    if (methodFilter !== 'all') count += 1;
    if (ratingFilter !== 'all') count += 1;
    if (descriptorFilter !== 'all') count += 1;
    return count;
  }, [beanFilter, methodFilter, ratingFilter, descriptorFilter]);

  const hasActiveCriteria = activeFilterCount > 0 || searchQuery.trim() !== '';

  const filteredHistory = useMemo(
    () =>
      filterHistoryEntries(history, {
        query: searchQuery,
        bean: beanFilter,
        method: methodFilter,
        rating: ratingFilter,
        descriptor: descriptorFilter
      }),
    [history, searchQuery, beanFilter, methodFilter, ratingFilter, descriptorFilter]
  );

  const summary = useMemo(() => computeHistorySummary(filteredHistory), [filteredHistory]);
  const monthGroups = useMemo(() => groupHistoryByMonth(filteredHistory), [filteredHistory]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setBeanFilter('all');
    setMethodFilter('all');
    setRatingFilter('all');
    setDescriptorFilter('all');
  };

  const toggleMonth = (monthKey, currentlyExpanded) => {
    setExpandedMonths((prev) => ({
      ...prev,
      [monthKey]: !currentlyExpanded
    }));
  };

  const renderEntryCard = (entry) => {
    const isEditingNote = editingHistoryId === entry.id;
    const dateFormatted = new Date(entry.date).toLocaleString([], {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return (
      <div key={entry.id} className="p-3 bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 relative group">
        <div className="flex justify-between items-start">
          <div className="text-left">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-semibold">{dateFormatted}</span>
            <span className="font-bold text-slate-950 dark:text-slate-100 text-sm flex items-center gap-1.5">
              <span className="w-5 h-5 flex items-center justify-center select-none">{getMethodIcon(entry.method)}</span>
              {entry.recipeName}
            </span>

            {/* Display Star Rating */}
            {entry.rating > 0 && (
              <div className="flex items-center gap-0.5 text-amber-500 text-xs mt-0.5" title={`Puntuación: ${entry.rating}/5`}>
                {'★'.repeat(entry.rating)}{'☆'.repeat(5 - entry.rating)}
              </div>
            )}

            <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-1">
              {entry.coffee_g}g • {entry.grind_size || 'Molienda N/D'} • {entry.water_g}g agua
            </p>

            {entry.bean_name && (
              <p className="text-[11px] text-amber-800 dark:text-amber-400 font-bold mt-0.5 flex items-center gap-1 select-none">
                <CoffeeBeanIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{entry.bean_name}</span>
              </p>
            )}

            {/* Display Flavor Tags */}
            {entry.descriptors && entry.descriptors.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {entry.descriptors.map((desc) => (
                  <span key={desc} className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 border border-amber-100 dark:border-amber-900/20 rounded-full text-[9px] font-bold font-sans">
                    {desc}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition">
            <button
              onClick={() => onStartEditHistory(entry)}
              className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-500 dark:text-slate-300 cursor-pointer"
              title="Editar observaciones"
            >
              <PencilIcon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDeleteHistoryEntry(entry)}
              className="p-1 hover:bg-red-50 dark:hover:bg-red-950/20 rounded text-red-500 dark:text-red-400 cursor-pointer"
              title="Eliminar registro"
            >
              <TrashIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {isEditingNote ? (
          <div className="space-y-3 pt-1 text-left">
            {/* Edit Rating */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Puntuación:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setEditingHistoryRating(star)}
                    className="text-lg focus:outline-none cursor-pointer transition transform active:scale-125"
                    title={`Puntuar ${star} estrella${star > 1 ? 's' : ''}`}
                  >
                    <span className={star <= editingHistoryRating ? 'text-amber-500' : 'text-slate-300 dark:text-slate-700'}>
                      ★
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Edit Flavor Tags */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Descriptores de sabor:</span>
              <div className="flex flex-wrap gap-1">
                {COFFEE_DESCRIPTORS.map((desc) => {
                  const isSelected = editingHistoryDescriptors.includes(desc);
                  return (
                    <button
                      key={desc}
                      type="button"
                      onClick={() => {
                        setEditingHistoryDescriptors(prev =>
                          prev.includes(desc) ? prev.filter(d => d !== desc) : [...prev, desc]
                        );
                      }}
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold border transition cursor-pointer ${
                        isSelected
                          ? 'bg-amber-100 dark:bg-amber-950/40 border-amber-300 dark:border-amber-900/60 text-amber-900 dark:text-amber-300'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {desc}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Edit Notes */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Observaciones:</span>
              <textarea
                value={editingHistoryNotes}
                onChange={(e) => setEditingHistoryNotes(e.target.value)}
                placeholder="Ej: Salió un poco dulce, moler más fino la próxima vez..."
                className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                rows="2"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setEditingHistoryId(null);
                  safeBack('edit-history');
                }}
                className="px-2 py-1 text-[10px] border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onUpdateHistoryEntry(entry.id, editingHistoryNotes, editingHistoryRating, editingHistoryDescriptors);
                  setEditingHistoryId(null);
                  safeBack('edit-history');
                }}
                className="px-2 py-1 text-[10px] bg-emerald-700 hover:bg-emerald-800 text-white rounded font-semibold cursor-pointer"
              >
                Guardar
              </button>
            </div>
          </div>
        ) : entry.notes || entry.rating || (entry.descriptors && entry.descriptors.length > 0) ? (
          <div className="space-y-1 bg-amber-500/5 dark:bg-amber-500/10 border-l-2 border-amber-600/50 p-2 rounded-r text-left">
            {entry.notes && (
              <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                "{entry.notes}"
              </p>
            )}
          </div>
        ) : (
          <button
            onClick={() => {
              setEditingHistoryId(entry.id);
              setEditingHistoryNotes('');
              setEditingHistoryRating(entry.rating || 0);
              setEditingHistoryDescriptors(entry.descriptors || []);
            }}
            className="text-[10px] text-slate-400 dark:text-slate-500 hover:text-amber-800 dark:hover:text-amber-500 italic block pl-1 hover:underline cursor-pointer text-left"
          >
            + Registrar catación (puntuación y descriptores)
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Historial</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-500 dark:text-slate-400 select-none font-medium">
            <input
              type="checkbox"
              checked={autoLogEnabled}
              onChange={(e) => setAutoLogEnabled(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-amber-800 focus:ring-amber-500 w-3.5 h-3.5"
            />
            Reg. Auto.
          </label>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-xs text-red-500 hover:text-red-700 dark:hover:text-red-400 underline cursor-pointer"
            >
              Limpiar todo
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-300 text-center py-8">
          No tienes preparaciones registradas aún. ¡Completa tu primer timer para inaugurar tu historial!
        </p>
      ) : (
        <>
          {/* Search & Filters toolbar */}
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <input
                type="text"
                placeholder="Buscar recetas, granos o notas..."
                aria-label="Buscar en el historial"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 pl-9 pr-8 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-slate-500 dark:text-slate-300 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              aria-controls="history-filters-panel"
              className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                showFilters || activeFilterCount > 0
                  ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FunnelIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Filtros</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold leading-none">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Collapsible filters panel */}
          {showFilters && (
            <div
              id="history-filters-panel"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800"
            >
              {filterOptions.beans.length > 0 && (
                <label className="block text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 block mb-1">
                    Grano
                  </span>
                  <select
                    aria-label="Filtrar por grano"
                    value={beanFilter}
                    onChange={(e) => setBeanFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="all">Todos</option>
                    {filterOptions.beans.map((bean) => (
                      <option key={bean} value={bean}>{bean}</option>
                    ))}
                  </select>
                </label>
              )}

              {filterOptions.methods.length > 0 && (
                <label className="block text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 block mb-1">
                    Método
                  </span>
                  <select
                    aria-label="Filtrar por método"
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="all">Todos</option>
                    {filterOptions.methods.map((method) => (
                      <option key={method} value={method}>{method}</option>
                    ))}
                  </select>
                </label>
              )}

              <label className="block text-left">
                <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 block mb-1">
                  Puntuación
                </span>
                <select
                  aria-label="Filtrar por puntuación"
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {RATING_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </label>

              {filterOptions.descriptors.length > 0 && (
                <label className="block text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 block mb-1">
                    Descriptor
                  </span>
                  <select
                    aria-label="Filtrar por descriptor"
                    value={descriptorFilter}
                    onChange={(e) => setDescriptorFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="all">Todos</option>
                    {filterOptions.descriptors.map((desc) => (
                      <option key={desc} value={desc}>{desc}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}

          {/* Active filter chips */}
          {hasActiveCriteria && (
            <div className="flex flex-wrap items-center gap-1.5">
              {beanFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setBeanFilter('all')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 cursor-pointer"
                >
                  Grano: {beanFilter}
                  <CloseIcon className="w-3 h-3" />
                </button>
              )}
              {methodFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setMethodFilter('all')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 cursor-pointer"
                >
                  Método: {methodFilter}
                  <CloseIcon className="w-3 h-3" />
                </button>
              )}
              {ratingFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setRatingFilter('all')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 cursor-pointer"
                >
                  Puntuación: {getRatingFilterLabel(ratingFilter)}
                  <CloseIcon className="w-3 h-3" />
                </button>
              )}
              {descriptorFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setDescriptorFilter('all')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 cursor-pointer"
                >
                  Descriptor: {descriptorFilter}
                  <CloseIcon className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline cursor-pointer ml-1"
              >
                Limpiar filtros
              </button>
            </div>
          )}

          {/* Quick contextual summary */}
          {filteredHistory.length > 0 && (
            <div
              data-testid="history-summary"
              className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-xs text-slate-700 dark:text-slate-300 font-medium"
            >
              <span className="font-bold text-indigo-900 dark:text-indigo-200">
                {summary.total} {summary.total === 1 ? 'preparación' : 'preparaciones'}
              </span>
              {summary.averageRating !== null && (
                <>
                  <span aria-hidden="true" className="text-slate-400">•</span>
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                    ★ {summary.averageRating.toFixed(1)} promedio
                  </span>
                </>
              )}
              {summary.topMethod && (
                <>
                  <span aria-hidden="true" className="text-slate-400">•</span>
                  <span>Más usado: {summary.topMethod}</span>
                </>
              )}
            </div>
          )}

          {/* Empty filtered state or collapsible month groups */}
          {filteredHistory.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <p className="text-sm text-slate-500 dark:text-slate-300">
                No se encontraron preparaciones con los filtros actuales.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {monthGroups.map((group, index) => {
                const defaultExpanded = hasActiveCriteria ? true : index === 0;
                const isExpanded = Object.prototype.hasOwnProperty.call(expandedMonths, group.key)
                  ? expandedMonths[group.key]
                  : defaultExpanded;
                const panelId = `history-month-${group.key}`;

                return (
                  <section key={group.key} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => toggleMonth(group.key, isExpanded)}
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 transition cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-1.5 font-bold text-xs text-slate-800 dark:text-slate-100">
                        {isExpanded ? (
                          <ChevronDownIcon className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRightIcon className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                        )}
                        <span>{group.label}</span>
                      </span>
                      <span className="flex items-center gap-2 text-[11px] font-semibold">
                        {group.averageRating !== null && (
                          <span className="text-amber-600 dark:text-amber-400">
                            ★ {group.averageRating.toFixed(1)}
                          </span>
                        )}
                        <span className="px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold leading-none">
                          {group.count}
                        </span>
                      </span>
                    </button>

                    {isExpanded && (
                      <div
                        id={panelId}
                        className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3"
                      >
                        {group.entries.map(renderEntryCard)}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
