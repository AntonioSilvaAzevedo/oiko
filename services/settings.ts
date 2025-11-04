import { Settings, CustomCard } from '@/types/settings';
import { getStoredSettings, saveStoredSettings } from './storage';

const DEFAULT_SETTINGS: Settings = {
  budget: 0,
  creditLimit: 0,
  customCards: [],
};

export async function getSettings(): Promise<Settings> {
  const settings = await getStoredSettings();
  return {
    budget: settings.budget || 0,
    creditLimit: settings.creditLimit || 0,
    customCards: settings.customCards || [],
  };
}

export async function updateSettings(updates: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const updated = { ...current, ...updates };
  await saveStoredSettings(updated);
  return updated;
}

export async function createCustomCard(card: Omit<CustomCard, 'id' | 'createdAt'>): Promise<CustomCard> {
  const current = await getSettings();
  const newCard: CustomCard = {
    ...card,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  const updated = {
    ...current,
    customCards: [...current.customCards, newCard],
  };
  await saveStoredSettings(updated);
  return newCard;
}

export async function updateCustomCard(cardId: string, updates: Partial<Omit<CustomCard, 'id' | 'createdAt'>>): Promise<CustomCard> {
  const current = await getSettings();
  const updatedCards = current.customCards.map((card) =>
    card.id === cardId ? { ...card, ...updates } : card
  );
  const updated = {
    ...current,
    customCards: updatedCards,
  };
  await saveStoredSettings(updated);
  const updatedCard = updatedCards.find((c) => c.id === cardId);
  if (!updatedCard) throw new Error('Card não encontrado');
  return updatedCard;
}

export async function deleteCustomCard(cardId: string): Promise<void> {
  const current = await getSettings();
  const updated = {
    ...current,
    customCards: current.customCards.filter((card) => card.id !== cardId),
  };
  await saveStoredSettings(updated);
}

