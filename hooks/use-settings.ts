import { useState, useEffect, useCallback } from 'react';
import { Settings, CustomCard } from '@/types/settings';
import {
  getSettings,
  updateSettings as updateSettingsService,
  createCustomCard as createCustomCardService,
  updateCustomCard as updateCustomCardService,
  deleteCustomCard as deleteCustomCardService,
} from '@/services/settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>({ budget: 0, creditLimit: 0, customCards: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSettings();
      setSettings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar configurações');
      console.error('Erro ao carregar configurações:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    try {
      const updated = await updateSettingsService(updates);
      setSettings(updated);
      return updated;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar configurações';
      setError(errorMessage);
      throw err;
    }
  }, []);

  const createCustomCard = useCallback(async (card: Omit<CustomCard, 'id' | 'createdAt'>) => {
    try {
      const newCard = await createCustomCardService(card);
      const updated = await getSettings();
      setSettings(updated);
      return newCard;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar card';
      setError(errorMessage);
      throw err;
    }
  }, []);

  const updateCustomCard = useCallback(async (cardId: string, updates: Partial<Omit<CustomCard, 'id' | 'createdAt'>>) => {
    try {
      const updatedCard = await updateCustomCardService(cardId, updates);
      const updated = await getSettings();
      setSettings(updated);
      return updatedCard;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar card';
      setError(errorMessage);
      throw err;
    }
  }, []);

  const deleteCustomCard = useCallback(async (cardId: string) => {
    try {
      await deleteCustomCardService(cardId);
      const updated = await getSettings();
      setSettings(updated);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deletar card';
      setError(errorMessage);
      throw err;
    }
  }, []);

  return {
    settings,
    loading,
    error,
    loadSettings,
    updateSettings,
    createCustomCard,
    updateCustomCard,
    deleteCustomCard,
  };
}

