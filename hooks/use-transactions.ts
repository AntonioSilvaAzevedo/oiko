import { useState, useEffect, useCallback } from 'react';
import { Transaction } from '@/types/transaction';
import {
  getAllTransactions,
  createTransaction as createTransactionService,
  deleteTransaction as deleteTransactionService,
  updateTransaction as updateTransactionService,
} from '@/services/transactions';

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllTransactions();
      setTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar transações');
      console.error('Erro ao carregar transações:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const createTransaction = useCallback(async (
    type: Transaction['type'],
    category: string,
    value: number,
    description: string,
    date: string,
    cardId?: string
  ) => {
    try {
      const transaction = await createTransactionService(type, category, value, description, date, cardId);
      await loadTransactions();
      return transaction;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar transação';
      setError(errorMessage);
      throw err;
    }
  }, [loadTransactions]);

  const deleteTransaction = useCallback(async (id: string) => {
    try {
      await deleteTransactionService(id);
      await loadTransactions();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deletar transação';
      setError(errorMessage);
      throw err;
    }
  }, [loadTransactions]);

  const updateTransaction = useCallback(async (
    id: string,
    updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>
  ) => {
    try {
      const updated = await updateTransactionService(id, updates);
      await loadTransactions();
      return updated;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar transação';
      setError(errorMessage);
      throw err;
    }
  }, [loadTransactions]);

  return {
    transactions,
    loading,
    error,
    loadTransactions,
    createTransaction,
    deleteTransaction,
    updateTransaction,
  };
}

