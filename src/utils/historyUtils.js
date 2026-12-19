export const RATING_FILTER_OPTIONS = [
  { value: 'all', label: 'Todas' },
  { value: 'unrated', label: 'Sin catación' },
  { value: '4+', label: '4–5 ★' },
  { value: '3', label: '3 ★' },
  { value: '1-2', label: '1–2 ★' }
];

export function getMonthKey(isoDate) {
  if (!isoDate) return 'unknown';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'unknown';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || monthKey === 'unknown') return 'Sin fecha';
  const parts = monthKey.split('-');
  if (parts.length !== 2) return 'Sin fecha';
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return 'Sin fecha';
  }
  const date = new Date(year, month - 1, 1);
  const raw = date.toLocaleDateString('es', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function extractHistoryFilterOptions(history) {
  const beanSet = new Set();
  const methodSet = new Set();
  const descriptorSet = new Set();

  for (const entry of history) {
    if (entry.bean_name) beanSet.add(entry.bean_name);
    if (entry.method) methodSet.add(entry.method);
    if (Array.isArray(entry.descriptors)) {
      for (const desc of entry.descriptors) {
        if (desc) descriptorSet.add(desc);
      }
    }
  }

  const sortEs = (a, b) => a.localeCompare(b, 'es');
  return {
    beans: Array.from(beanSet).sort(sortEs),
    methods: Array.from(methodSet).sort(sortEs),
    descriptors: Array.from(descriptorSet).sort(sortEs)
  };
}

export function filterHistoryEntries(history, filters) {
  const query = (filters.query || '').toLowerCase().trim();
  const bean = filters.bean || 'all';
  const method = filters.method || 'all';
  const rating = filters.rating || 'all';
  const descriptor = filters.descriptor || 'all';

  return history.filter((entry) => {
    if (bean !== 'all' && entry.bean_name !== bean) return false;
    if (method !== 'all' && entry.method !== method) return false;

    const entryRating = Number(entry.rating) || 0;
    if (rating === 'unrated' && entryRating > 0) return false;
    if (rating === '4+' && entryRating < 4) return false;
    if (rating === '3' && entryRating !== 3) return false;
    if (rating === '1-2' && (entryRating < 1 || entryRating > 2)) return false;

    if (descriptor !== 'all') {
      if (!Array.isArray(entry.descriptors) || !entry.descriptors.includes(descriptor)) {
        return false;
      }
    }

    if (query) {
      const searchable = [
        entry.recipeName,
        entry.bean_name,
        entry.method,
        entry.notes
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });
}

export function computeHistorySummary(entries) {
  let ratedCount = 0;
  let ratingSum = 0;
  const methodCounts = new Map();

  for (const entry of entries) {
    const entryRating = Number(entry.rating) || 0;
    if (entryRating > 0) {
      ratedCount += 1;
      ratingSum += entryRating;
    }
    if (entry.method) {
      methodCounts.set(entry.method, (methodCounts.get(entry.method) || 0) + 1);
    }
  }

  let topMethod = null;
  let topMethodCount = 0;
  for (const [method, count] of methodCounts.entries()) {
    if (count > topMethodCount) {
      topMethod = method;
      topMethodCount = count;
    }
  }

  return {
    total: entries.length,
    ratedCount,
    averageRating: ratedCount > 0 ? Math.round((ratingSum / ratedCount) * 10) / 10 : null,
    topMethod
  };
}

export function groupHistoryByMonth(entries) {
  const groupsMap = new Map();

  for (const entry of entries) {
    const key = getMonthKey(entry.date);
    if (!groupsMap.has(key)) {
      groupsMap.set(key, []);
    }
    groupsMap.get(key).push(entry);
  }

  const keys = Array.from(groupsMap.keys()).sort((a, b) => {
    if (a === 'unknown') return 1;
    if (b === 'unknown') return -1;
    return b.localeCompare(a);
  });

  return keys.map((key) => {
    const groupEntries = groupsMap.get(key).slice().sort((a, b) => {
      const timeA = a.date ? new Date(a.date).getTime() : 0;
      const timeB = b.date ? new Date(b.date).getTime() : 0;
      return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
    });
    const summary = computeHistorySummary(groupEntries);

    return {
      key,
      label: formatMonthLabel(key),
      entries: groupEntries,
      count: groupEntries.length,
      averageRating: summary.averageRating
    };
  });
}

export function getRatingFilterLabel(ratingValue) {
  const match = RATING_FILTER_OPTIONS.find((opt) => opt.value === ratingValue);
  return match ? match.label : ratingValue;
}
