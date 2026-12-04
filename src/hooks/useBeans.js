import { useState, useEffect, useCallback, useMemo } from 'react';
import { safeGetItem, safeSetItem } from '../utils/storageUtils';
import { DEFAULT_BEANS } from '../constants/defaultData';
import { normalizeBean, normalizeBeanRating } from '../utils/beanRating';
import { cloneFormData, isDeepEqual } from '../utils/formUtils';

const EMPTY_BEAN = {
  name: '',
  roaster: '',
  origin: '',
  region: '',
  farm: '',
  producer: '',
  harvest_year: '',
  process: 'Lavado',
  variety: '',
  roast_level: 'Medio',
  roast_date: '',
  sca_score: '',
  altitude: '',
  tasting_notes: [],
  notes: '',
  rating: 0
};

export function useBeans() {
  const [beans, setBeans] = useState(() => {
    return safeGetItem('coffee_beans_v1', DEFAULT_BEANS, Array.isArray).map(normalizeBean);
  });

  const [isEditingBean, setIsEditingBean] = useState(false);
  const [editingBeanId, setEditingBeanId] = useState(null);
  const [newBean, setNewBean] = useState(EMPTY_BEAN);
  const [beanFormSnapshot, setBeanFormSnapshot] = useState(null);
  const [customTastingNote, setCustomTastingNote] = useState('');
  const [beanSearchQuery, setBeanSearchQuery] = useState('');

  const isBeanFormDirty = useMemo(
    () =>
      beanFormSnapshot !== null &&
      (!isDeepEqual(newBean, beanFormSnapshot) || customTastingNote.trim() !== ''),
    [newBean, beanFormSnapshot, customTastingNote]
  );
  const [beanToDelete, setBeanToDelete] = useState(null);
  const [beanToShare, setBeanToShare] = useState(null);
  const [beanToImport, setBeanToImport] = useState(null);

  useEffect(() => {
    safeSetItem('coffee_beans_v1', beans);
  }, [beans]);

  const syncWithHistory = useCallback((state) => {
    if (state.view === 'edit-bean') {
      setIsEditingBean(true);
      setEditingBeanId(state.beanId || null);
    } else {
      setIsEditingBean(false);
      setEditingBeanId(null);
      setNewBean(EMPTY_BEAN);
      setCustomTastingNote('');
      setBeanFormSnapshot(null);
    }

    if (state.view === 'share-bean' && state.beanId) {
      setBeanToShare((prev) => (prev && prev.id === state.beanId ? prev : beans.find((b) => b.id === state.beanId) || prev || null));
    } else {
      setBeanToShare(null);
    }

    if (state.view === 'delete-bean' && state.beanId) {
      setBeanToDelete((prev) => (prev && prev.id === state.beanId ? prev : beans.find((b) => b.id === state.beanId) || prev || null));
    } else {
      setBeanToDelete(null);
    }

    if (state.view !== 'import-bean') {
      setBeanToImport(null);
    }
  }, [beans]);

  const closeShareBean = useCallback((safeBack) => {
    setBeanToShare(null);
    safeBack('share-bean');
  }, []);

  const closeImportBean = useCallback((safeBack) => {
    setBeanToImport(null);
    safeBack('import-bean');
  }, []);

  const closeDeleteBean = useCallback((safeBack) => {
    setBeanToDelete(null);
    safeBack('delete-bean');
  }, []);

  const handleCancelBean = useCallback((safeBack) => {
    setIsEditingBean(false);
    setEditingBeanId(null);
    setNewBean(EMPTY_BEAN);
    setCustomTastingNote('');
    setBeanFormSnapshot(null);
    if (safeBack) safeBack('edit-bean');
  }, []);

  const handleAddTastingNote = useCallback((note) => {
    const trimmed = note.trim();
    if (!trimmed) return;
    if (!newBean.tasting_notes.includes(trimmed)) {
      setNewBean(prev => ({
        ...prev,
        tasting_notes: [...prev.tasting_notes, trimmed]
      }));
    }
    setCustomTastingNote('');
  }, [newBean.tasting_notes]);

  const handleRemoveTastingNote = useCallback((note) => {
    setNewBean(prev => ({
      ...prev,
      tasting_notes: prev.tasting_notes.filter(t => t !== note)
    }));
  }, []);

  const handleSaveBean = useCallback((e, { showAlert, safeBack }) => {
    e.preventDefault();
    if (!newBean.name.trim()) {
      showAlert("El nombre del grano es obligatorio.", "error");
      return;
    }

    // Incorporar la nota personalizada pendiente al guardar antes de limpiarla
    let beanToSave = newBean;
    const pendingTastingNote = customTastingNote.trim();
    if (pendingTastingNote && !beanToSave.tasting_notes.includes(pendingTastingNote)) {
      beanToSave = {
        ...beanToSave,
        tasting_notes: [...beanToSave.tasting_notes, pendingTastingNote]
      };
    }

    const beanData = {
      ...beanToSave,
      name: beanToSave.name.trim(),
      roaster: beanToSave.roaster.trim(),
      origin: beanToSave.origin.trim(),
      region: beanToSave.region.trim(),
      farm: beanToSave.farm.trim(),
      producer: beanToSave.producer.trim(),
      harvest_year: beanToSave.harvest_year.trim(),
      variety: beanToSave.variety.trim(),
      sca_score: beanToSave.sca_score ? parseFloat(beanToSave.sca_score) : null,
      altitude: beanToSave.altitude.trim(),
      notes: beanToSave.notes.trim(),
      rating: normalizeBeanRating(beanToSave.rating)
    };

    if (editingBeanId) {
      setBeans(prev => prev.map(b => b.id === editingBeanId ? { ...beanData, id: editingBeanId } : b));
      showAlert("Grano de café actualizado correctamente.", "success");
    } else {
      const addedBean = {
        ...beanData,
        id: `bean-${crypto.randomUUID()}`
      };
      setBeans(prev => [addedBean, ...prev]);
      showAlert("Grano de café guardado correctamente.", "success");
    }

    handleCancelBean(safeBack);
  }, [newBean, customTastingNote, editingBeanId, handleCancelBean]);

  const handleStartEditBean = useCallback((bean, navigateTo) => {
    const formData = {
      name: bean.name,
      roaster: bean.roaster || '',
      origin: bean.origin || '',
      region: bean.region || '',
      farm: bean.farm || '',
      producer: bean.producer || '',
      harvest_year: bean.harvest_year || '',
      process: bean.process || 'Lavado',
      variety: bean.variety || '',
      roast_level: bean.roast_level || 'Medio',
      roast_date: bean.roast_date || '',
      sca_score: bean.sca_score || '',
      altitude: bean.altitude || '',
      tasting_notes: bean.tasting_notes || [],
      notes: bean.notes || '',
      rating: normalizeBeanRating(bean.rating)
    };
    setNewBean(formData);
    setBeanFormSnapshot(cloneFormData(formData));
    setCustomTastingNote('');
    setEditingBeanId(bean.id);
    setIsEditingBean(true);
    navigateTo('edit-bean', { beanId: bean.id });
  }, []);

  const handleStartNewBean = useCallback((navigateTo) => {
    setNewBean(EMPTY_BEAN);
    setBeanFormSnapshot(cloneFormData(EMPTY_BEAN));
    setCustomTastingNote('');
    setEditingBeanId(null);
    setIsEditingBean(true);
    navigateTo('edit-bean');
  }, []);

  const handleDeleteBeanClick = useCallback((bean, navigateTo) => {
    setBeanToDelete(bean);
    navigateTo('delete-bean', { beanId: bean.id });
  }, []);

  const handleConfirmDeleteBean = useCallback(({ setRecipes, showAlert, safeBack }) => {
    if (!beanToDelete) return;
    setRecipes(prev => prev.map(r => r.bean_id === beanToDelete.id ? { ...r, bean_id: null } : r));
    setBeans(prev => prev.filter(b => b.id !== beanToDelete.id));
    closeDeleteBean(safeBack);
    showAlert("Grano de café eliminado correctamente.", "success");
  }, [beanToDelete, closeDeleteBean]);

  const confirmImportBean = useCallback(({ showAlert, syncStateWithHistory, setActiveTab }) => {
    if (!beanToImport) return;

    const uniqueId = `imported-${crypto.randomUUID()}`;
    let beanName = beanToImport.name.trim();

    const nameExists = beans.some((b) => b.name.toLowerCase() === beanName.toLowerCase());
    if (nameExists) {
      let counter = 1;
      while (beans.some((b) => b.name.toLowerCase() === `${beanName} (${counter})`.toLowerCase())) {
        counter++;
      }
      beanName = `${beanName} (${counter})`;
    }

    const updated = normalizeBean({
      ...beanToImport,
      id: uniqueId,
      name: beanName
    });

    setBeans((prev) => [updated, ...prev]);
    showAlert(`Grano de café importado correctamente como "${beanName}".`, "success");
    
    setBeanToImport(null);
    window.history.replaceState({ view: 'main' }, '');
    if (syncStateWithHistory) syncStateWithHistory({ view: 'main' });
    if (setActiveTab) setActiveTab('beans');
  }, [beanToImport, beans]);

  const handleShareBean = useCallback((beanId, navigateTo) => {
    navigateTo('share-bean', { beanId });
  }, []);

  const handleUpdateBeanRating = useCallback((beanId, rating) => {
    const normalizedRating = normalizeBeanRating(rating);
    setBeans((prev) => prev.map((bean) => (
      bean.id === beanId ? { ...bean, rating: normalizedRating } : bean
    )));
  }, []);

  return {
    beans,
    setBeans,
    isEditingBean,
    setIsEditingBean,
    editingBeanId,
    setEditingBeanId,
    newBean,
    setNewBean,
    isBeanFormDirty,
    customTastingNote,
    setCustomTastingNote,
    beanSearchQuery,
    setBeanSearchQuery,
    beanToDelete,
    setBeanToDelete,
    beanToShare,
    setBeanToShare,
    beanToImport,
    setBeanToImport,
    syncWithHistory,
    closeShareBean,
    closeImportBean,
    closeDeleteBean,
    handleCancelBean,
    handleAddTastingNote,
    handleRemoveTastingNote,
    handleSaveBean,
    handleStartEditBean,
    handleStartNewBean,
    handleDeleteBeanClick,
    handleConfirmDeleteBean,
    confirmImportBean,
    handleShareBean,
    handleUpdateBeanRating
  };
}
