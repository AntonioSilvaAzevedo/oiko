import { useMemo } from 'react';
import { StyleSheet, FlatList, View, RefreshControl } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Category, CategoryWithTransactions, Transaction } from '@/types/transaction';
import { CategoryItem } from './CategoryItem';
import { useThemeColor } from '@/hooks/use-theme-color';
import { formatCurrency } from '@/services/transactions';

interface CategoryListProps {
  categories: Category[];
  transactions: Transaction[];
  ListHeaderComponent?: React.ComponentType<any> | React.ReactElement | null;
  refreshControl?: React.ReactElement<RefreshControl>;
  onDeleteCategory?: (categoryId: string) => void;
}

export function CategoryList({ categories, transactions, ListHeaderComponent, refreshControl, onDeleteCategory }: CategoryListProps) {
  const textColor = useThemeColor({}, 'text');

  const categoriesWithTransactions = useMemo(() => {
    const categoryMap = new Map<string, CategoryWithTransactions>();

    // Inicializar todas as categorias
    categories.forEach((category) => {
      categoryMap.set(category.name, {
        ...category,
        transactions: [],
        totalEntradas: 0,
        totalSaidas: 0,
        saldo: 0,
      });
    });

    // Agrupar transações por categoria
    transactions.forEach((transaction) => {
      const category = categoryMap.get(transaction.category);
      if (category) {
        category.transactions.push(transaction);
        if (transaction.type === 'entrada') {
          category.totalEntradas += transaction.value;
          category.saldo += transaction.value;
        } else {
          category.totalSaidas += transaction.value;
          category.saldo -= transaction.value;
        }
      } else {
        // Se a categoria não existe mais, criar uma categoria temporária
        const tempCategory: CategoryWithTransactions = {
          id: `temp-${transaction.category}`,
          name: transaction.category,
          createdAt: transaction.createdAt,
          transactions: [transaction],
          totalEntradas: transaction.type === 'entrada' ? transaction.value : 0,
          totalSaidas: transaction.type === 'saida' ? transaction.value : 0,
          saldo: transaction.type === 'entrada' ? transaction.value : -transaction.value,
        };
        categoryMap.set(transaction.category, tempCategory);
      }
    });

    // Ordenar: categorias com transações primeiro, depois por nome
    return Array.from(categoryMap.values()).sort((a, b) => {
      if (a.transactions.length > 0 && b.transactions.length === 0) return -1;
      if (a.transactions.length === 0 && b.transactions.length > 0) return 1;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
  }, [categories, transactions]);

  const totalGeral = useMemo(() => {
    const entradas = transactions
      .filter(t => t.type === 'entrada')
      .reduce((sum, t) => sum + t.value, 0);
    const saidas = transactions
      .filter(t => t.type === 'saida')
      .reduce((sum, t) => sum + t.value, 0);
    return entradas - saidas;
  }, [transactions]);

  const renderCategory = ({ item }: { item: CategoryWithTransactions }) => (
    <CategoryItem category={item} onDelete={onDeleteCategory} />
  );

  const summaryComponent = (
    <ThemedView style={styles.summary}>
      <ThemedText style={styles.summaryTitle}>Resumo Geral</ThemedText>
      <ThemedText
        style={[
          styles.summaryValue,
          { color: totalGeral >= 0 ? '#4CAF50' : '#F44336' }
        ]}
      >
        {totalGeral >= 0 ? '+' : ''}{formatCurrency(Math.abs(totalGeral))}
      </ThemedText>
    </ThemedView>
  );

  const listHeader = (
    <>
      {ListHeaderComponent}
      {summaryComponent}
    </>
  );

  if (categoriesWithTransactions.length === 0) {
    return (
      <View style={styles.container}>
        {ListHeaderComponent}
        <ThemedView style={styles.emptyContainer}>
          <ThemedText style={styles.emptyText}>
            Nenhuma categoria cadastrada
          </ThemedText>
        </ThemedView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={categoriesWithTransactions}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={listHeader}
        refreshControl={refreshControl}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summary: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  summaryTitle: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
  },
});

