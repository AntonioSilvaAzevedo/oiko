export type TransactionType = 'entrada' | 'saida';

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  value: number; // em centavos
  description: string;
  date: string; // ISO format (YYYY-MM-DD)
  createdAt: string; // ISO timestamp
  cardId?: string; // ID do card customizado (opcional)
}

export interface Category {
  id: string;
  name: string;
  createdAt: string; // ISO timestamp
}

export interface CategoryWithTransactions extends Category {
  transactions: Transaction[];
  totalEntradas: number;
  totalSaidas: number;
  saldo: number;
}

