import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  TRANSACTIONS: '@oiko:transactions',
  CATEGORIES: '@oiko:categories',
  SETTINGS: '@oiko:settings',
} as const;

export async function getStoredTransactions(): Promise<any[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erro ao carregar transações:', error);
    return [];
  }
}

export async function saveStoredTransactions(transactions: any[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch (error) {
    console.error('Erro ao salvar transações:', error);
    throw error;
  }
}

export async function getStoredCategories(): Promise<any[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erro ao carregar categorias:', error);
    return [];
  }
}

export async function saveStoredCategories(categories: any[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  } catch (error) {
    console.error('Erro ao salvar categorias:', error);
    throw error;
  }
}

export async function getStoredSettings(): Promise<any> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : { budget: 0, creditLimit: 0, customCards: [] };
  } catch (error) {
    console.error('Erro ao carregar configurações:', error);
    return { budget: 0, creditLimit: 0, customCards: [] };
  }
}

export async function saveStoredSettings(settings: any): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Erro ao salvar configurações:', error);
    throw error;
  }
}

export async function clearAllStorage(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([STORAGE_KEYS.TRANSACTIONS, STORAGE_KEYS.CATEGORIES, STORAGE_KEYS.SETTINGS]);
  } catch (error) {
    console.error('Erro ao limpar armazenamento:', error);
    throw error;
  }
}

