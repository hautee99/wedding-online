import { DEFAULT_WISHES } from './defaultData';
import { RsvpEntry } from './types';

const RSVP_KEY = 'thiepcuoi_rsvp_list';

export function getClientRsvpList(): RsvpEntry[] {
  if (typeof window === 'undefined') {
    return DEFAULT_WISHES;
  }

  try {
    const raw = localStorage.getItem(RSVP_KEY);
    if (!raw) {
      localStorage.setItem(RSVP_KEY, JSON.stringify(DEFAULT_WISHES));
      return DEFAULT_WISHES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_WISHES;
    return parsed.map((item) => ({
      ...item,
      name: item.name && item.name.trim() ? item.name.trim() : 'Khách Quý',
    }));
  } catch (err) {
    console.error('Error reading RSVP list from localStorage:', err);
    return DEFAULT_WISHES;
  }
}

export function saveClientRsvpList(list: RsvpEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(RSVP_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Error saving RSVP list to localStorage:', err);
  }
}

export function addClientRsvp(entry: Omit<RsvpEntry, 'id' | 'createdAt'>): RsvpEntry {
  const list = getClientRsvpList();
  const newEntry: RsvpEntry = {
    ...entry,
    id: Date.now(),
    createdAt: new Date().toISOString()
  };
  const updated = [newEntry, ...list];
  saveClientRsvpList(updated);
  return newEntry;
}
