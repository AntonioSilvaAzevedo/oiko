import { useState } from 'react';
import { StyleSheet, TouchableOpacity, View, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { CategoryWithTransactions } from '@/types/transaction';
import { formatCurrency } from '@/services/transactions';
import { TransactionItem } from './TransactionItem';

interface CategoryItemProps {
  category: CategoryWithTransactions;
  onDelete?: (categoryId: string) => void;
}

export function CategoryItem({ category, onDelete }: CategoryItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({ light: '#E5E5E5', dark: '#2A2A2A' }, 'background');
  const cardBackground = useThemeColor({ light: '#F8F8F8', dark: '#1E1E1E' }, 'background');

  const hasTransactions = category.transactions.length > 0;
  const saldoColor = category.saldo >= 0 ? '#4CAF50' : '#F44336';

  function handleDelete() {
    if (!onDelete) return;

    const transactionCount = category.transactions.length;
    const message = transactionCount > 0
      ? `Tem certeza que deseja excluir a categoria "${category.name}"?\n\nEsta categoria possui ${transactionCount} lançamento${transactionCount !== 1 ? 's' : ''} vinculado${transactionCount !== 1 ? 's' : ''}. A categoria será removida, mas os lançamentos permanecerão.`
      : `Tem certeza que deseja excluir a categoria "${category.name}"?`;

    Alert.alert(
      'Confirmar exclusão',
      message,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => onDelete(category.id),
        },
      ]
    );
  }

  return (
    <ThemedView style={[styles.container, { borderColor }]}>
      <View style={[styles.header, { backgroundColor: cardBackground }]}>
        <TouchableOpacity
          style={styles.headerClickable}
          onPress={() => setIsExpanded(!isExpanded)}
          activeOpacity={0.7}
        >
          <View style={styles.headerContent}>
            <View style={styles.categoryInfo}>
              <View style={styles.categoryTitleRow}>
                <IconSymbol name="tag.fill" size={20} color={tintColor} />
                <ThemedText style={styles.categoryName}>{category.name}</ThemedText>
              </View>
              <View style={styles.categoryStats}>
                <ThemedText style={styles.statsText}>
                  {category.transactions.length} lançamento{category.transactions.length !== 1 ? 's' : ''}
                </ThemedText>
                {hasTransactions && (
                  <ThemedText style={[styles.saldo, { color: saldoColor }]}>
                    Saldo: {formatCurrency(Math.abs(category.saldo))}
                  </ThemedText>
                )}
              </View>
            </View>
            <View style={styles.headerRight}>
              {hasTransactions && (
                <View style={styles.totals}>
                  <ThemedText style={[styles.totalValue, { color: '#4CAF50' }]}>
                    +{formatCurrency(category.totalEntradas)}
                  </ThemedText>
                  <ThemedText style={[styles.totalValue, { color: '#F44336' }]}>
                    -{formatCurrency(category.totalSaidas)}
                  </ThemedText>
                </View>
              )}
              <View style={styles.headerActions}>
                <IconSymbol
                  name="chevron.right"
                  size={20}
                  color={textColor}
                  style={[
                    styles.chevron,
                    { transform: [{ rotate: isExpanded ? '90deg' : '0deg' }] }
                  ]}
                />
              </View>
            </View>
          </View>
        </TouchableOpacity>
        {onDelete && (
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.deleteButtonContainer}
            activeOpacity={0.7}
          >
            <IconSymbol name="trash.fill" size={18} color="#F44336" />
          </TouchableOpacity>
        )}
      </View>

      {isExpanded && (
        <View style={styles.transactionsContainer}>
          {hasTransactions ? (
            category.transactions.map((transaction) => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))
          ) : (
            <ThemedView style={styles.emptyContainer}>
              <ThemedText style={styles.emptyText}>
                Nenhum lançamento nesta categoria
              </ThemedText>
            </ThemedView>
          )}
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    padding: 16,
    flexDirection: 'row',
    position: 'relative',
  },
  headerClickable: {
    flex: 1,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  categoryInfo: {
    flex: 1,
    marginRight: 12,
  },
  categoryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  categoryStats: {
    gap: 4,
  },
  statsText: {
    fontSize: 12,
    opacity: 0.7,
  },
  saldo: {
    fontSize: 14,
    fontWeight: '600',
  },
  headerRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    minHeight: 40,
  },
  totals: {
    alignItems: 'flex-end',
    gap: 4,
    marginBottom: 8,
  },
  totalValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  headerActions: {
    marginTop: 'auto',
  },
  deleteButtonContainer: {
    position: 'absolute',
    right: 16,
    top: 16,
    padding: 8,
    zIndex: 10,
  },
  chevron: {
    // marginTop removed
  },
  transactionsContainer: {
    padding: 12,
    paddingTop: 0,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    opacity: 0.6,
    textAlign: 'center',
  },
});

