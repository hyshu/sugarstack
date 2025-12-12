import { SugarEntry } from '../types';

const STORAGE_KEY = 'sugar_stack_entries';

export const getEntries = (): SugarEntry[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to load entries", error);
    return [];
  }
};

export const saveEntry = (entry: SugarEntry): SugarEntry[] => {
  const current = getEntries();
  const updated = [entry, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const deleteEntry = (id: string): SugarEntry[] => {
  const current = getEntries();
  const updated = current.filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const clearHistory = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
