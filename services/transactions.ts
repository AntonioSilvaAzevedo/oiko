import { Transaction } from '@/types/transaction';
import { getStoredTransactions, saveStoredTransactions } from './storage';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export async function getAllTransactions(): Promise<Transaction[]> {
  const transactions = await getStoredTransactions();
  return transactions.sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    if (dateA !== dateB) {
      return dateB - dateA; // Mais recentes primeiro
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export async function getTransactionsByCategory(categoryName: string): Promise<Transaction[]> {
  const transactions = await getAllTransactions();
  return transactions.filter(t => t.category === categoryName);
}

export async function createTransaction(
  type: Transaction['type'],
  category: string,
  value: number,
  description: string,
  date: string,
  cardId?: string
): Promise<Transaction> {
  const transaction: Transaction = {
    id: generateId(),
    type,
    category,
    value, // Já em centavos
    description,
    date,
    createdAt: new Date().toISOString(),
    cardId,
  };

  const transactions = await getStoredTransactions();
  transactions.push(transaction);
  await saveStoredTransactions(transactions);

  return transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
  const transactions = await getStoredTransactions();
  const filtered = transactions.filter(t => t.id !== id);
  await saveStoredTransactions(filtered);
}

export async function updateTransaction(
  id: string,
  updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>
): Promise<Transaction> {
  const transactions = await getStoredTransactions();
  const index = transactions.findIndex(t => t.id === id);
  
  if (index === -1) {
    throw new Error('Transação não encontrada');
  }

  const updated = { ...transactions[index], ...updates };
  transactions[index] = updated;
  await saveStoredTransactions(transactions);

  return updated;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value / 100);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
}

